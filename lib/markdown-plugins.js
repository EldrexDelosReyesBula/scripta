import { sanitizeInlineStyle } from "./markdown-html.js";

const TEXT_IMAGE_SIZE_PATTERN =
  /!\[((?:\\.|[^\]\\])*)\]\(\s*(<[^>\n]*>|[^\s)]+)\s+=\s*(?:(\d+)(?:x(\d*))?|x(\d+))\s*\)/g;

function unescapeMarkdownText(value) {
  return String(value ?? "").replace(/\\([\\!\[\]()*_`~])/g, "$1");
}

function escapeHtmlAttribute(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function replaceSizedImagesInText(text) {
  return text.replace(
    TEXT_IMAGE_SIZE_PATTERN,
    (match, alt, rawSource, width, heightWithX, heightOnly) => {
      const height = heightWithX || heightOnly || "";
      const url = String(rawSource ?? "").replace(/^</, "").replace(/>$/, "");
      const attributes = [
        `src="${escapeHtmlAttribute(url)}"`,
        `alt="${escapeHtmlAttribute(unescapeMarkdownText(alt))}"`,
      ];
      if (width) attributes.push(`width="${width}"`);
      if (height) attributes.push(`height="${height}"`);
      return `<img ${attributes.join(" ")} />`;
    },
  );
}

/**
 * Preprocess Markdown by replacing `![alt](url =WxH)` sized-image syntax with
 * an equivalent `<img>` tag. This runs on the raw source because remark splits
 * URLs such as `https://… =WxH` into text and link nodes before plugins see it.
 * Fenced code blocks and inline code are left untouched.
 */
export function preprocessSizedImages(markdown) {
  let fenceChar = null;
  let fenceLength = 0;
  return String(markdown ?? "")
    .split("\n")
    .map((line) => {
      const fenceMatch = line.match(/^\s{0,3}(`{3,}|~{3,})/);
      if (fenceMatch) {
        const marker = fenceMatch[1];
        if (!fenceChar) {
          fenceChar = marker[0];
          fenceLength = marker.length;
        } else if (
          marker[0] === fenceChar &&
          marker.length >= fenceLength &&
          line.trim().replace(/[`~]+$/, "").trim() === ""
        ) {
          fenceChar = null;
          fenceLength = 0;
        }
        return line;
      }
      if (fenceChar) return line;

      return line
        .split(/(`+[^`]*`+)/g)
        .map((part) =>
          /^`+[^`]*`+$/.test(part) ? part : replaceSizedImagesInText(part),
        )
        .join("");
    })
    .join("\n");
}

function cleanStyleProperty(node) {
  if (!node || node.type !== "element" || !node.properties) return;
  if (Object.prototype.hasOwnProperty.call(node.properties, "style")) {
    const raw = Array.isArray(node.properties.style)
      ? node.properties.style.join("; ")
      : node.properties.style;
    const cleaned = sanitizeInlineStyle(raw);
    if (cleaned) node.properties.style = cleaned;
    else delete node.properties.style;
  }
}

// Clean inline styles after sanitizing.
export function rehypeStyleSanitizer() {
  return (tree) => {
    const visit = (node) => {
      if (!node || typeof node !== "object") return;
      if (node.type === "element") cleanStyleProperty(node);
      if (Array.isArray(node.children)) node.children.forEach(visit);
    };
    visit(tree);
  };
}

// Tag top-level blocks with their change annotation index.
export function rehypeScriptaBlocks(options = {}) {
  const annotations = Array.isArray(options) ? options : options.annotations || [];
  return (tree) => {
    if (!annotations.length || !Array.isArray(tree.children)) return;
    const byLine = new Map();
    for (const annotation of annotations) {
      for (let line = annotation.startLine; line <= annotation.endLine; line += 1) {
        if (!byLine.has(line)) byLine.set(line, annotation);
      }
    }
    for (const child of tree.children) {
      if (!child || child.type !== "element") continue;
      const line = child.position?.start?.line;
      const annotation = line ? byLine.get(line) : null;
      if (!annotation) continue;
      child.properties = child.properties || {};
      child.properties.dataScriptaChange = String(annotation.index);
      child.properties.dataScriptaStatus = annotation.status;
    }
  };
}
