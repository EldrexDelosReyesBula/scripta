import { clampOffset } from "./markdown-editing.js";

const CALLOUT_TYPES = ["NOTE", "TIP", "IMPORTANT", "WARNING", "CAUTION"];

const MERMAID_STARTERS =
  /^(?:(?:graph|flowchart)\b|sequenceDiagram\b|classDiagram(?:-v2)?\b|stateDiagram(?:-v2)?\b|erDiagram\b|journey\b|gantt\b|pie\b|quadrantChart\b|requirementDiagram\b|gitGraph\b|C4(?:Context|Container|Component|Dynamic|Deployment)\b|mindmap\b|timeline\b|zenuml\b|sankey-beta\b|xychart-beta\b|block-beta\b|packet-beta\b|kanban\b|architecture-beta\b|radar-beta\b|treemap-beta\b)/;

const DELIMITER_ROW_PATTERN =
  /^\s*\|?\s*:?-{3,}:?\s*(?:\|\s*:?-{3,}:?\s*)+\|?\s*$/;

function getLines(text) {
  const lines = [];
  let start = 0;
  let number = 1;
  while (start <= text.length) {
    const newline = text.indexOf("\n", start);
    const rawEnd = newline === -1 ? text.length : newline;
    const end = rawEnd > start && text[rawEnd - 1] === "\r" ? rawEnd - 1 : rawEnd;
    lines.push({
      number,
      start,
      end,
      text: text.slice(start, end),
    });
    if (newline === -1) break;
    start = newline + 1;
    number += 1;
  }
  return lines;
}

function rangeFromLines(start, end) {
  return { start, end: Math.max(start + 1, end) };
}

function maskRange(characters, start, end) {
  for (let index = start; index < end; index += 1) {
    characters[index] = " ";
  }
}

// Mask inline code spans and HTML tags without changing string length so
// reported offsets continue to point into the original Markdown.
function maskInlineLine(line, lineStart, diagnostics) {
  const masked = line.split("");
  let index = 0;
  while (index < line.length) {
    const character = line[index];
    if (character === "\\") {
      index += 2;
      continue;
    }
    if (character === "`") {
      let runLength = 1;
      while (line[index + runLength] === "`") runLength += 1;
      const needle = "`".repeat(runLength);
      let searchFrom = index + runLength;
      let closing = -1;
      while (searchFrom <= line.length - runLength) {
        const found = line.indexOf(needle, searchFrom);
        if (found === -1) break;
        if (
          line[found - 1] !== "`" &&
          line[found + runLength] !== "`"
        ) {
          closing = found;
          break;
        }
        searchFrom = found + 1;
      }
      if (closing === -1) {
        const start = lineStart + index;
        diagnostics.push({
          code: "unclosed-inline-code",
          severity: "warning",
          message: "This inline code span is missing its closing backtick.",
          ...rangeFromLines(start, lineStart + line.length),
          lineStart: index,
          fix: {
            label: `Add closing ${needle}`,
            start: lineStart + line.length,
            end: lineStart + line.length,
            replacement: needle,
          },
        });
        maskRange(masked, index, line.length);
        break;
      }
      maskRange(masked, index, closing + runLength);
      index = closing + runLength;
      continue;
    }
    if (character === "<") {
      const comment = line.slice(index).match(/^<!--[\s\S]*?(?:-->|$)/);
      if (comment) {
        maskRange(masked, index, index + comment[0].length);
        index += comment[0].length;
        continue;
      }
      const tag = line.slice(index).match(/^<\/?[a-zA-Z][^>]*>/);
      if (tag) {
        maskRange(masked, index, index + tag[0].length);
        index += tag[0].length;
        continue;
      }
      const unclosedTag = line
        .slice(index)
        .match(/^<\/?[a-zA-Z][a-zA-Z0-9-]*(?:\s[^>]*)?$/);
      if (unclosedTag && !/^<https?:/i.test(line.slice(index))) {
        maskRange(masked, index, line.length);
        break;
      }
    }
    index += 1;
  }
  return masked.join("");
}

function addMarkerBalanceDiagnostics(line, masked, lineStart, diagnostics) {
  const pending = { bold: null, highlight: null };
  const pattern = /\\?(\*{2,}|={2,})/g;
  let match;
  while ((match = pattern.exec(masked))) {
    if (match[0].startsWith("\\")) continue;
    const run = match[1];
    if (run.startsWith("*")) {
      const pairs = Math.floor(run.length / 2);
      if (pairs % 2 === 0) continue;
      const markerStart = lineStart + match.index;
      if (pending.bold === null) {
        pending.bold = { start: markerStart, marker: "**" };
      } else {
        pending.bold = null;
      }
    } else {
      const pairs = Math.floor(run.length / 2);
      if (pairs % 2 === 0) continue;
      const markerStart = lineStart + match.index;
      if (pending.highlight === null) {
        pending.highlight = { start: markerStart, marker: "==" };
      } else {
        pending.highlight = null;
      }
    }
  }
  const finish = (entry, code, label, message) => {
    if (!entry) return;
    const end = lineStart + line.length;
    diagnostics.push({
      code,
      severity: "warning",
      message,
      ...rangeFromLines(entry.start, Math.max(end, entry.start + entry.marker.length)),
      lineStart: entry.start - lineStart,
      fix: {
        label,
        start: end,
        end,
        replacement: entry.marker,
      },
    });
  };
  finish(
    pending.bold,
    "unclosed-bold",
    "Add closing **",
    "This bold text is missing its closing ** marker.",
  );
  finish(
    pending.highlight,
    "unclosed-highlight",
    "Add closing ==",
    "This highlight is missing its closing == marker.",
  );
}

function splitTableCells(row) {
  let value = row.trim();
  if (value.startsWith("|")) value = value.slice(1);
  if (value.endsWith("|")) value = value.slice(0, -1);
  const cells = [];
  let current = "";
  for (let index = 0; index < value.length; index += 1) {
    const character = value[index];
    if (character === "\\" && value[index + 1] === "|") {
      current += "|";
      index += 1;
    } else if (character === "|") {
      cells.push(current.trim());
      current = "";
    } else {
      current += character;
    }
  }
  cells.push(current.trim());
  return cells;
}

function analyzeLinksAndImages(line, masked, lineStart, diagnostics) {
  const occupied = masked.split("");
  const linkPattern = /(!?)\[([^\]\n]*)\]\(((?:[^()\n]|\([^()\n]*\))*)\)/g;
  let match;
  while ((match = linkPattern.exec(masked))) {
    const [whole, bang, label, rawTarget] = match;
    const target = rawTarget.trim();
    const start = lineStart + match.index;
    const end = start + whole.length;
    const isImage = bang === "!";
    maskRange(occupied, match.index, match.index + whole.length);

    if (isImage && !label.trim()) {
      const labelStart = start + 2;
      diagnostics.push({
        code: "empty-image-alt",
        severity: "warning",
        message: "Add a short description so this image has meaningful alt text.",
        ...rangeFromLines(start, end),
        lineStart: match.index,
        fix: {
          label: "Add alt text",
          start: labelStart,
          end: labelStart,
          replacement: "image",
        },
      });
    }

    if (!target) {
      diagnostics.push({
        code: isImage ? "empty-image-target" : "empty-link-target",
        severity: isImage ? "error" : "warning",
        message: isImage
          ? "This image has no source address."
          : "This link has no address. Add a URL or remove the link markup.",
        ...rangeFromLines(start, end),
        lineStart: match.index,
        fix: isImage
          ? {
              label: "Remove empty image",
              start,
              end,
              replacement: "",
            }
          : {
              label: "Keep link text only",
              start,
              end,
              replacement: label,
            },
      });
      continue;
    }

    if (/^(?:javascript|vbscript|data\s*:\s*text\/html)\s*:/i.test(target)) {
      diagnostics.push({
        code: "unsafe-link-target",
        severity: "error",
        message: isImage
          ? "Scripta blocks unsafe image addresses in preview and export."
          : "Scripta blocks unsafe link addresses such as javascript: in preview and export.",
        ...rangeFromLines(start, end),
        lineStart: match.index,
        fix: {
          label: isImage ? "Remove unsafe image" : "Remove link",
          start,
          end,
          replacement: isImage ? label.trim() || "image" : label,
        },
      });
    }
  }

  // Unclosed links or images left over after masking complete ones.
  const remaining = occupied.join("");
  const unclosedPattern = /(!?)\[([^\]\n]*)\]\(([^)\n]*)$/;
  const unclosed = remaining.match(unclosedPattern);
  if (unclosed) {
    const isImage = unclosed[1] === "!";
    const start = lineStart + unclosed.index;
    diagnostics.push({
      code: isImage ? "unclosed-image" : "unclosed-link",
      severity: "error",
      message: isImage
        ? "This image is missing its closing parenthesis."
        : "This link is missing its closing parenthesis.",
      ...rangeFromLines(start, lineStart + line.length),
      lineStart: unclosed.index,
      fix: {
        label: "Add )",
        start: lineStart + line.length,
        end: lineStart + line.length,
        replacement: ")",
      },
    });
  }
}

function calloutSuggestion(type) {
  const upper = type.toUpperCase();
  if (upper.startsWith("WARN")) return "WARNING";
  if (upper.startsWith("IMPORT")) return "IMPORTANT";
  if (upper.startsWith("CAUT")) return "CAUTION";
  if (upper.startsWith("TIP")) return "TIP";
  return "NOTE";
}

// Analyze Markdown source for common syntax mistakes and corrections. The
// function is pure so the editor, tests, and other surfaces can share it.
export function analyzeMarkdown(content) {
  const text = String(content ?? "");
  const lines = getLines(text);
  const diagnostics = [];
  let fence = null;
  let mermaidContent = [];

  const evaluateMermaid = () => {
    if (!fence || fence.language !== "mermaid") return;
    const nonEmpty = mermaidContent.filter((entry) => entry.text.trim());
    const opener = fence.line;
    if (!nonEmpty.length) {
      diagnostics.push({
        code: "empty-mermaid",
        severity: "error",
        message: "This Mermaid diagram is empty. Add diagram code or remove the block.",
        ...rangeFromLines(opener.start, opener.end),
        lineStart: 0,
        fix: {
          label: "Add starter diagram",
          start: opener.end,
          end: opener.end,
          replacement: "\ngraph TD\n  A[Start] --> B[End]",
        },
      });
      return;
    }
    const meaningful = nonEmpty.find(
      (entry) =>
        !entry.text.trim().startsWith("%%") &&
        !/^\s*---\s*$/.test(entry.text),
    );
    if (meaningful && !MERMAID_STARTERS.test(meaningful.text.trim())) {
      diagnostics.push({
        code: "mermaid-diagram-type",
        severity: "warning",
        message:
          "Mermaid diagrams usually start with a diagram type such as graph TD or sequenceDiagram.",
        ...rangeFromLines(meaningful.start, meaningful.end),
        lineStart: 0,
        fix: {
          label: "Prefix with graph TD",
          start: meaningful.start,
          end: meaningful.start,
          replacement: "graph TD\n  ",
        },
      });
    }
  };

  for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
    const line = lines[lineIndex];
    const fenceMatch = line.text.match(/^(\s{0,3})(`{3,}|~{3,})(.*)$/);

    if (fence) {
      if (
        fenceMatch &&
        fenceMatch[2][0] === fence.char &&
        fenceMatch[2].length >= fence.length &&
        fenceMatch[3].trim() === ""
      ) {
        evaluateMermaid();
        fence = null;
        mermaidContent = [];
        continue;
      }
      if (fence.language === "mermaid") mermaidContent.push(line);
      continue;
    }

    if (fenceMatch) {
      const char = fenceMatch[2][0];
      const info = fenceMatch[3].trim();
      // A backtick fence's info string cannot contain backticks.
      if (!(char === "`" && info.includes("`"))) {
        fence = {
          char,
          length: fenceMatch[2].length,
          line,
          language: (info.split(/\s+/)[0] || "").toLowerCase(),
        };
        mermaidContent = [];
        continue;
      }
    }

    const masked = maskInlineLine(line.text, line.start, diagnostics);

    const heading = line.text.match(/^(\s{0,3})(#{1,6})([^#\s].*)$/);
    if (heading) {
      const hashStart = line.start + heading[1].length;
      const hashes = heading[2];
      const firstWord = (heading[3].match(/^\S+/) || [""])[0];
      const end = Math.min(
        line.end,
        hashStart + hashes.length + firstWord.length,
      );
      diagnostics.push({
        code: "heading-space",
        severity: "warning",
        message: `Add a space after ${hashes} so Markdown treats this line as a heading.`,
        ...rangeFromLines(hashStart, end),
        lineStart: hashStart - line.start,
        fix: {
          label: "Add space",
          start: hashStart + hashes.length,
          end: hashStart + hashes.length,
          replacement: " ",
        },
      });
    }

    const callout = line.text.match(/^(\s*>\s*)\[!([A-Za-z]+)\]/);
    if (callout) {
      const type = callout[2];
      if (!CALLOUT_TYPES.includes(type.toUpperCase())) {
        const suggestion = calloutSuggestion(type);
        const typeStart = line.start + callout[1].length + 2;
        diagnostics.push({
          code: "unknown-callout",
          severity: "warning",
          message: `Unknown callout type. Use ${CALLOUT_TYPES.join(", ")}.`,
          ...rangeFromLines(typeStart, typeStart + type.length),
          lineStart: typeStart - line.start,
          fix: {
            label: `Use ${suggestion}`,
            start: typeStart,
            end: typeStart + type.length,
            replacement: suggestion,
          },
        });
      }
    }

    analyzeLinksAndImages(line.text, masked, line.start, diagnostics);

    const markerMasked = masked;
    addMarkerBalanceDiagnostics(
      line.text,
      markerMasked,
      line.start,
      diagnostics,
    );

    // Table header and divider column mismatch.
    if (
      DELIMITER_ROW_PATTERN.test(line.text) &&
      lineIndex > 0 &&
      lines[lineIndex - 1].text.includes("|") &&
      !DELIMITER_ROW_PATTERN.test(lines[lineIndex - 1].text)
    ) {
      const headerLine = lines[lineIndex - 1];
      const headerColumns = splitTableCells(headerLine.text).length;
      const dividerColumns = splitTableCells(line.text).length;
      if (headerColumns > 0 && headerColumns !== dividerColumns) {
        const replacement = `| ${Array.from({ length: headerColumns }, () => "---").join(" | ")} |`;
        diagnostics.push({
          code: "table-columns",
          severity: "warning",
          message: `The table header has ${headerColumns} columns but the divider row has ${dividerColumns}.`,
          ...rangeFromLines(line.start, line.end),
          lineStart: 0,
          fix: {
            label: "Match header columns",
            start: line.start,
            end: line.end,
            replacement,
          },
        });
      }
    }
  }

  if (fence) {
    evaluateMermaid();
    const marker = fence.char.repeat(fence.length);
    const trailingNewline = text.endsWith("\n") ? "" : "\n";
    diagnostics.push({
      code: "unclosed-fence",
      severity: "error",
      message: "This code fence is never closed. Add a closing fence line.",
      ...rangeFromLines(fence.line.start, fence.line.end),
      lineStart: 0,
      fix: {
        label: "Close code fence",
        start: text.length,
        end: text.length,
        replacement: `${trailingNewline}${marker}\n`,
      },
    });
  }

  // Unclosed HTML comments can span lines.
  let commentSearchFrom = 0;
  while (commentSearchFrom < text.length) {
    const open = text.indexOf("<!--", commentSearchFrom);
    if (open === -1) break;
    const close = text.indexOf("-->", open + 4);
    if (close === -1) {
      const lineIndex = text.slice(0, open).split("\n").length - 1;
      const line = lines[Math.min(lineIndex, lines.length - 1)];
      const trailingNewline = text.endsWith("\n") ? "" : "\n";
      diagnostics.push({
        code: "unclosed-comment",
        severity: "warning",
        message: "This HTML comment is never closed with -->.",
        ...rangeFromLines(open, line ? line.end : text.length),
        lineStart: 0,
        fix: {
          label: "Close comment",
          start: text.length,
          end: text.length,
          replacement: `${trailingNewline}-->`,
        },
      });
      break;
    }
    commentSearchFrom = close + 3;
  }

  const seen = new Set();
  return diagnostics
    .filter((diagnostic) => {
      const key = `${diagnostic.code}:${diagnostic.start}:${diagnostic.end}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => a.start - b.start || b.end - a.end)
    .map((diagnostic, index) => ({
      ...diagnostic,
      id: `diagnostic-${index}-${diagnostic.code}`,
      line: text.slice(0, diagnostic.start).split("\n").length,
    }));
}

export function applyDiagnosticFix(content, diagnostic) {
  const value = String(content ?? "");
  const fix = diagnostic?.fix;
  if (!fix) return null;
  const start = clampOffset(fix.start, 0, value.length);
  const end = clampOffset(fix.end, start, value.length);
  const replacement = String(fix.replacement ?? "");
  const next = `${value.slice(0, start)}${replacement}${value.slice(end)}`;
  const cursor = start + replacement.length;
  return {
    content: next,
    selectionStart: cursor,
    selectionEnd: cursor,
  };
}
