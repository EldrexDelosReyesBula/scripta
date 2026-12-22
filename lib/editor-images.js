const MARKDOWN_IMAGE_PATTERN = /!\[((?:\\.|[^\]\\])*)\]\(\s*(?:<[^>\n]*>|[^\s)]*)/g;
const HTML_IMAGE_PATTERN = /<img\b[^>]*\bsrc\s*=/i;
export const UNWRAP_LINE_THRESHOLD = 360;

export function getLineStartOffset(content, lineNumber) {
  const lines = String(content ?? "").replace(/\r\n?/g, "\n").split("\n");
  const target = Math.min(Math.max(1, lineNumber), lines.length);
  let offset = 0;
  for (let index = 0; index < target - 1; index += 1) {
    offset += lines[index].length + 1;
  }
  return offset;
}

export function findEditorImageLines(content) {
  const source = String(content ?? "").replace(/\r\n?/g, "\n");
  const lines = source.split("\n");
  const images = [];
  let offset = 0;

  lines.forEach((line, index) => {
    let best = null;
    MARKDOWN_IMAGE_PATTERN.lastIndex = 0;
    let match = MARKDOWN_IMAGE_PATTERN.exec(line);
    while (match) {
      if (!best || match.index < best.column) {
        best = {
          line: index + 1,
          column: match.index,
          alt: match[1] || "",
          start: offset + match.index,
          embedded: /data:image\//i.test(match[0]) || /data:image\//i.test(line),
        };
      }
      match = MARKDOWN_IMAGE_PATTERN.exec(line);
    }

    if (HTML_IMAGE_PATTERN.test(line)) {
      const column = line.search(/<img\b/i);
      if (!best || column < best.column) {
        best = {
          line: index + 1,
          column: Math.max(0, column),
          alt: "",
          start: offset + Math.max(0, column),
          embedded: /data:image\//i.test(line),
        };
      }
    }

    if (best) images.push(best);
    offset += line.length + 1;
  });

  return images;
}

export function hasLongSourceLine(content, threshold = UNWRAP_LINE_THRESHOLD) {
  const limit = Math.max(80, Number(threshold) || UNWRAP_LINE_THRESHOLD);
  return String(content ?? "")
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .some((line) => line.length > limit);
}
