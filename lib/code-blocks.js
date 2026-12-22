export const DEFAULT_CODE_LINE_LIMIT = 10;
export const DEFAULT_CODE_CHARS_PER_LINE = 78;

export function normalizeCodeText(value) {
  return String(value ?? "")
    .replace(/\r\n?/g, "\n")
    .replace(/\n$/, "");
}

// Estimate how many wrapped rows a code block needs so long single-line payloads
// collapse alongside traditional multi-line snippets.
export function analyzeCodeBlock(
  value,
  { maxLines = DEFAULT_CODE_LINE_LIMIT, charsPerLine = DEFAULT_CODE_CHARS_PER_LINE } = {},
) {
  const text = normalizeCodeText(value);
  const lines = text ? text.split("\n") : [""];
  const lineLimit = Math.max(1, Number(maxLines) || DEFAULT_CODE_LINE_LIMIT);
  const width = Math.max(20, Number(charsPerLine) || DEFAULT_CODE_CHARS_PER_LINE);
  const longestLine = lines.reduce((longest, line) => Math.max(longest, line.length), 0);
  const visualLineCount = lines.reduce(
    (total, line) => total + Math.max(1, Math.ceil(line.length / width)),
    0,
  );
  const collapsible = visualLineCount > lineLimit;
  return {
    text,
    lineCount: lines.length,
    visualLineCount,
    longestLine,
    maxLines: lineLimit,
    collapsible,
  };
}

export function codeBlockToggleLabel(meta, expanded = false) {
  if (!meta?.collapsible) return "";
  if (expanded) return "Show less";
  if (meta.lineCount === 1) {
    return `Show all ${meta.visualLineCount} wrapped lines`;
  }
  return `Show all ${meta.lineCount} lines`;
}
