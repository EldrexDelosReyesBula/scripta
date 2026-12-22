export function clampOffset(value, min, max) {
  const number = Number.isFinite(Number(value)) ? Math.floor(Number(value)) : min;
  return Math.min(Math.max(number, min), max);
}

export function getLineIndexAtOffset(content, offset) {
  const value = String(content ?? "");
  const limit = clampOffset(offset, 0, value.length);
  let line = 1;
  for (let index = 0; index < limit; index += 1) {
    if (value.charCodeAt(index) === 10) line += 1;
  }
  return line;
}

export function getOffsetAtLine(content, line) {
  const value = String(content ?? "");
  if (line <= 1) return 0;
  let currentLine = 1;
  for (let index = 0; index < value.length; index += 1) {
    if (value.charCodeAt(index) === 10) {
      currentLine += 1;
      if (currentLine === line) return index + 1;
    }
  }
  return value.length;
}

// Wrap the selection (or a placeholder) with Markdown markers.
export function applyWrap(content, start, end, before, after, placeholder = "text") {
  const value = String(content ?? "");
  const from = clampOffset(start, 0, value.length);
  const to = clampOffset(end, from, value.length);
  const selected = value.slice(from, to);
  const inner = selected || placeholder;
  const inserted = `${before}${inner}${after}`;
  const next = `${value.slice(0, from)}${inserted}${value.slice(to)}`;
  return {
    content: next,
    selectionStart: from + before.length,
    selectionEnd: from + before.length + inner.length,
  };
}

export function applyLink(content, start, end, urlPlaceholder = "https://") {
  const value = String(content ?? "");
  const from = clampOffset(start, 0, value.length);
  const to = clampOffset(end, from, value.length);
  const selected = value.slice(from, to).trim();
  const label = selected || "link text";
  const inserted = `[${label}](${urlPlaceholder})`;
  const next = `${value.slice(0, from)}${inserted}${value.slice(to)}`;
  const urlStart = from + label.length + 3;
  return {
    content: next,
    selectionStart: urlStart,
    selectionEnd: urlStart + urlPlaceholder.length,
  };
}

function linePrefixInfo(prefix) {
  if (/^>[ \t]?$/.test(prefix)) {
    return {
      kind: "quote",
      pattern: /^(\s*)>[ \t]?/,
      exact: prefix,
    };
  }
  if (/^[-*+][ \t]$/.test(prefix)) {
    return {
      kind: "bullet",
      pattern: /^(\s*)[-*+][ \t]+/,
      exact: prefix,
    };
  }
  if (/^\d+[.)][ \t]$/.test(prefix)) {
    return {
      kind: "number",
      pattern: /^(\s*)\d+[.)][ \t]+/,
      exact: prefix,
    };
  }
  if (/^#{1,6}[ \t]$/.test(prefix)) {
    return {
      kind: "heading",
      pattern: /^(\s*)#{1,6}[ \t]+/,
      exact: prefix,
    };
  }
  return { kind: "custom", pattern: null, exact: prefix };
}

const LIST_PREFIX_PATTERN = /^\s*(?:[-*+][ \t]+|\d+[.)][ \t]+)/;

function lineStartsWithExact(line, prefix) {
  const indent = line.match(/^\s*/)?.[0] || "";
  return line.slice(indent.length).startsWith(prefix);
}

function lineHasPrefix(line, info) {
  if (info.pattern) return info.pattern.test(line);
  return lineStartsWithExact(line, info.exact);
}

function stripLinePrefix(line, info) {
  if (info.pattern) {
    const match = line.match(info.pattern);
    if (!match) return line;
    return `${match[1]}${line.slice(match[0].length)}`;
  }
  if (!line.startsWith(info.exact)) return line;
  return line.slice(info.exact.length);
}

function addLinePrefix(line, prefix) {
  const indent = line.match(/^\s*/)?.[0] || "";
  return `${indent}${prefix}${line.slice(indent.length)}`;
}

function removeListMarker(line) {
  return line.replace(LIST_PREFIX_PATTERN, (match) => match.match(/^\s*/)?.[0] || "");
}

// Toggle a prefix on every selected line (or prefix the current blank line).
export function applyLinePrefix(content, start, end, prefix) {
  const value = String(content ?? "");
  const marker = String(prefix ?? "");
  const from = clampOffset(start, 0, value.length);
  const to = clampOffset(end, from, value.length);
  const lineStart = value.lastIndexOf("\n", Math.max(0, from - 1)) + 1;
  const selectionEndsAtLineStart =
    to > from && to > 0 && value.charCodeAt(to - 1) === 10;
  const nextNewline = value.indexOf("\n", to);
  const lineEnd = selectionEndsAtLineStart
    ? to - 1
    : nextNewline === -1
      ? value.length
      : nextNewline;
  const block = value.slice(lineStart, lineEnd);
  const lines = block.split("\n");
  const nonEmpty = lines.filter((line) => line.trim());
  const info = linePrefixInfo(marker);

  if (!nonEmpty.length) {
    const firstLine = lines[0] || "";
    const indent = firstLine.match(/^\s*/)?.[0] || "";
    const prefixed = `${indent}${marker}${firstLine.slice(indent.length)}`;
    const replacement = [prefixed, ...lines.slice(1)].join("\n");
    const next = `${value.slice(0, lineStart)}${replacement}${value.slice(lineEnd)}`;
    const cursor = lineStart + prefixed.length;
    return {
      content: next,
      selectionStart: cursor,
      selectionEnd: cursor,
    };
  }

  const allPrefixed = nonEmpty.every((line) => lineHasPrefix(line, info));
  let number = 0;
  const updated = lines.map((line) => {
    if (!line.trim()) return line;
    number += 1;
    if (allPrefixed) return stripLinePrefix(line, info);

    if (info.kind === "bullet") {
      const base = removeListMarker(line);
      return addLinePrefix(base, marker);
    }
    if (info.kind === "number") {
      const base = removeListMarker(line);
      return addLinePrefix(base, `${number}. `);
    }
    if (info.kind === "heading") {
      const base = info.pattern ? line.replace(info.pattern, "$1") : line;
      return addLinePrefix(base, marker);
    }
    if (info.kind === "quote") {
      return lineHasPrefix(line, info) ? line : addLinePrefix(line, marker);
    }
    return lineHasPrefix(line, info) ? line : addLinePrefix(line, marker);
  });
  const replacement = updated.join("\n");
  const next = `${value.slice(0, lineStart)}${replacement}${value.slice(lineEnd)}`;
  const deltaFirst = updated[0].length - (lines[0]?.length || 0);
  const deltaTotal = replacement.length - block.length;
  const selectionStart = clampOffset(from + deltaFirst, 0, next.length);
  const selectionEnd = clampOffset(
    from === to ? selectionStart : to + deltaTotal,
    selectionStart,
    next.length,
  );
  return {
    content: next,
    selectionStart,
    selectionEnd,
  };
}

// Insert a block snippet with blank lines around it.
export function insertBlock(content, start, end, block) {
  const value = String(content ?? "");
  const from = clampOffset(start, 0, value.length);
  const to = clampOffset(end, from, value.length);
  const before = value.slice(0, from);
  const after = value.slice(to);
  const snippet = String(block ?? "").trim();
  const leading = !before
    ? ""
    : before.endsWith("\n\n")
      ? ""
      : before.endsWith("\n")
        ? "\n"
        : "\n\n";
  const trailing = !after
    ? "\n"
    : after.startsWith("\n\n")
      ? ""
      : after.startsWith("\n")
        ? "\n"
        : "\n\n";
  const inserted = `${leading}${snippet}${trailing}`;
  const next = `${before}${inserted}${after}`;
  const cursor = from + leading.length + snippet.length + (trailing ? 1 : 0);
  return {
    content: next,
    selectionStart: cursor,
    selectionEnd: cursor,
  };
}

export function insertAtSelection(content, start, end, fragment) {
  const value = String(content ?? "");
  const from = clampOffset(start, 0, value.length);
  const to = clampOffset(end, from, value.length);
  const next = `${value.slice(0, from)}${fragment}${value.slice(to)}`;
  return {
    content: next,
    selectionStart: from + fragment.length,
    selectionEnd: from + fragment.length,
  };
}

function escapeHtmlAttribute(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function decodeHtmlAttribute(value) {
  return String(value ?? "")
    .replace(/&quot;/g, '"')
    .replace(/&#0*39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

function escapeMarkdownAlt(value) {
  return String(value ?? "").replace(/\\(?=[\\!\[\]])/g, "").replace(/([\\\[\]])/g, "\\$1");
}

function unescapeMarkdownAlt(value) {
  return String(value ?? "").replace(/\\([\\!\[\]])/g, "$1");
}

function formatMarkdownDestination(src) {
  const value = String(src ?? "");
  if (/[\s()<>]/.test(value)) return `<${value.replace(/[<>]/g, encodeURIComponent)}>`;
  return value;
}

function normalizeSize(value) {
  if (value === null || value === undefined || value === "") return null;
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0) return null;
  return Math.round(number);
}

// Build image Markdown, using HTML when size or alignment is set.
export function makeImageMarkdown({ alt = "image", src, width, height, align } = {}) {
  const safeAlt = escapeMarkdownAlt(alt || "image");
  const safeSrc = String(src ?? "");
  const w = normalizeSize(width);
  const h = normalizeSize(height);
  const alignment = ["left", "center", "right"].includes(align) ? align : null;

  if (!w && !h && !alignment) {
    return `![${safeAlt}](${formatMarkdownDestination(safeSrc)})`;
  }

  const styles = [];
  if (w) styles.push(`width: ${w}px`);
  if (h) styles.push(`height: ${h}px`);
  if (alignment) {
    styles.push("display: block");
    if (alignment === "center") {
      styles.push("margin-left: auto", "margin-right: auto");
    } else if (alignment === "right") {
      styles.push("margin-left: auto", "margin-right: 0");
    } else {
      styles.push("margin-left: 0", "margin-right: auto");
    }
  }

  const attributes = [
    `src="${escapeHtmlAttribute(safeSrc)}"`,
    `alt="${escapeHtmlAttribute(alt || "image")}"`,
  ];
  if (w) attributes.push(`width="${w}"`);
  if (h) attributes.push(`height="${h}"`);
  if (alignment) attributes.push(`align="${alignment}"`);
  if (styles.length) attributes.push(`style="${styles.join("; ")}"`);
  return `<img ${attributes.join(" ")} />`;
}

function parseHtmlAttributes(tag) {
  const attributes = {};
  const attributePattern = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g;
  let match;
  while ((match = attributePattern.exec(tag))) {
    attributes[match[1].toLowerCase()] = decodeHtmlAttribute(match[2] ?? match[3] ?? match[4] ?? "");
  }
  return attributes;
}

function existingWidthFromAttributes(attributes) {
  const width = normalizeSize(attributes.width);
  if (width) return width;
  const styleMatch = String(attributes.style || "").match(/(?:^|;)\s*width\s*:\s*(\d+(?:\.\d+)?)px/i);
  return styleMatch ? normalizeSize(styleMatch[1]) : null;
}

function existingHeightFromAttributes(attributes) {
  const height = normalizeSize(attributes.height);
  if (height) return height;
  const styleMatch = String(attributes.style || "").match(/(?:^|;)\s*height\s*:\s*(\d+(?:\.\d+)?)px/i);
  return styleMatch ? normalizeSize(styleMatch[1]) : null;
}

const MARKDOWN_IMAGE_PATTERN =
  /!\[((?:\\.|[^\]\\])*)\]\(\s*(<[^>\n]*>|[^\s)]+)(?:\s+=\s*(?:(\d+)(?:x(\d*))?|x(\d+)))?\s*\)/g;

function scaledDimension(value, optionValue, otherExisting) {
  const next = normalizeSize(value);
  const previous = normalizeSize(optionValue);
  const other = normalizeSize(otherExisting);
  if (!next || !previous || !other || next === previous) return other;
  return Math.max(1, Math.round((other * next) / previous));
}

function findImageMatches(value) {
  const matches = [];

  MARKDOWN_IMAGE_PATTERN.lastIndex = 0;
  let markdownMatch;
  while ((markdownMatch = MARKDOWN_IMAGE_PATTERN.exec(value))) {
    matches.push({
      kind: "markdown",
      index: markdownMatch.index,
      length: markdownMatch[0].length,
      src: markdownMatch[2].replace(/^</, "").replace(/>$/, ""),
      match: markdownMatch,
    });
  }

  const htmlImagePattern = /<img\b[^>]*>/gi;
  let tagMatch;
  while ((tagMatch = htmlImagePattern.exec(value))) {
    const attributes = parseHtmlAttributes(tagMatch[0]);
    matches.push({
      kind: "html",
      index: tagMatch.index,
      length: tagMatch[0].length,
      src: attributes.src || "",
      attributes,
    });
  }

  return matches
    .sort((a, b) => a.index - b.index)
    .filter((candidate, index, list) => {
      const previous = list[index - 1];
      return !previous || candidate.index >= previous.index + previous.length;
    });
}

// An HTML image on its own line becomes an HTML block that runs until the next
// blank line. Without one, the Markdown on the following line renders literally.
function separateHtmlImageBlock(before, replacement, after) {
  if (!/^\s*<img\b/i.test(replacement)) return `${before}${replacement}${after}`;
  const lineStart = before.lastIndexOf("\n") + 1;
  const beforeOnLine = before.slice(lineStart);
  const standaloneBefore = /^[ \t]*$/.test(beforeOnLine);
  const lineTail = after.match(/^[ \t]*(\r?\n|$)/);
  if (!standaloneBefore || !lineTail) return `${before}${replacement}${after}`;
  if (lineTail[1] === "") return `${before}${replacement}${after}`;

  const rest = after.slice(lineTail[0].length);
  const nextLine = rest.split(/\r?\n/, 1)[0];
  if (!nextLine.trim()) return `${before}${replacement}${after}`;
  return `${before}${replacement}${lineTail[1]}${after}`;
}

function replaceImageMatch(value, candidate, replacement) {
  const before = value.slice(0, candidate.index);
  const after = value.slice(candidate.index + candidate.length);
  return separateHtmlImageBlock(before, replacement, after);
}

// Update an existing image's size/alignment in Markdown or HTML.
// Pass `occurrence` to target a specific repeated image with the same source.
export function updateImageInMarkdown(content, currentSrc, options = {}) {
  const value = String(content ?? "");
  const target = String(currentSrc ?? "");
  const requestedOccurrence = Math.max(
    0,
    Number.isInteger(options.occurrence) ? options.occurrence : 0,
  );

  const matching = findImageMatches(value).filter((candidate) => candidate.src === target);
  const candidate = matching[requestedOccurrence] || matching[0];
  if (!candidate) return value;

  if (candidate.kind === "markdown") {
    const match = candidate.match;
    const rawSource = match[2];
    const src = rawSource.replace(/^</, "").replace(/>$/, "");
    const markdownWidth = match[3] || undefined;
    const markdownHeight = match[4] || match[5] || undefined;
    let finalWidth = options.width !== undefined ? options.width : markdownWidth;
    let finalHeight = options.height !== undefined ? options.height : markdownHeight;
    if (options.width !== undefined && options.height === undefined) {
      finalHeight = scaledDimension(finalWidth, markdownWidth, markdownHeight);
    } else if (options.height !== undefined && options.width === undefined) {
      finalWidth = scaledDimension(finalHeight, markdownHeight, markdownWidth);
    }
    const replacement = makeImageMarkdown({
      alt: options.alt !== undefined ? options.alt : unescapeMarkdownAlt(match[1]),
      src: options.src !== undefined ? options.src : src,
      width: finalWidth,
      height: finalHeight,
      align: options.align !== undefined ? options.align : undefined,
    });
    return replaceImageMatch(value, candidate, replacement);
  }

  const attributes = candidate.attributes;
  const existingWidth = existingWidthFromAttributes(attributes);
  const existingHeight = existingHeightFromAttributes(attributes);
  let nextWidth = options.width !== undefined ? options.width : existingWidth;
  let nextHeight = options.height !== undefined ? options.height : existingHeight;
  if (options.width !== undefined && options.height === undefined) {
    nextHeight = scaledDimension(nextWidth, existingWidth, existingHeight);
  } else if (options.height !== undefined && options.width === undefined) {
    nextWidth = scaledDimension(nextHeight, existingHeight, existingWidth);
  }
  const replacement = makeImageMarkdown({
    alt: options.alt !== undefined ? options.alt : attributes.alt || "image",
    src: options.src !== undefined ? options.src : target,
    width: nextWidth,
    height: nextHeight,
    align: options.align !== undefined ? options.align : attributes.align,
  });
  return replaceImageMatch(value, candidate, replacement);
}

export function extractFirstImageSourceFromHtml(html) {
  const source = String(html ?? "");
  const tagPattern = /<img\b[^>]*>/gi;
  let tagMatch;
  // Only inspect the first few image tags so huge copied HTML stays fast.
  for (let checked = 0; checked < 25 && (tagMatch = tagPattern.exec(source)); checked += 1) {
    const srcMatch = tagMatch[0].match(
      /\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i,
    );
    if (srcMatch) {
      return decodeHtmlAttribute(srcMatch[1] ?? srcMatch[2] ?? srcMatch[3] ?? "");
    }
  }
  return "";
}

export function isAllowedImageSource(value) {
  return /^(https?:\/\/|data:image\/|\/|\.\/|\.\.\/)/i.test(String(value ?? "").trim());
}

export function looksLikeImageUrl(value) {
  const candidate = String(value ?? "").trim();
  if (!candidate) return false;
  if (/^data:image\//i.test(candidate)) return true;
  if (!/^https?:\/\//i.test(candidate)) return false;
  return /\.(?:png|jpe?g|gif|webp|avif|svg|bmp|ico)(?:[?#].*)?$/i.test(candidate);
}
