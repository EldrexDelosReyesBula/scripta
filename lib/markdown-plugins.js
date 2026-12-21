import { sanitizeInlineStyle } from "./markdown-html.js";

const TEXT_IMAGE_SIZE_PATTERN =
  /!\[((?:\\.|[^\]\\])*)\]\(\s*(<[^>\n]*>|[^\s)]+)\s+=\s*(?:(\d+)(?:x(\d*))?|x(\d+))\s*\)/g;

function unescapeMarkdownText(value) {
  return String(value ?? "").replace(/\\([\\!\[\]()*_`~])/g, "$1");
}

function makeSizedImageNode(alt, rawSource, width, height) {
  const url = rawSource.replace(/^</, "").replace(/>$/, "");
  const properties = {};
  if (width) properties.width = String(width);
  if (height) properties.height = String(height);
  const node = {
    type: "image",
    url,
    title: null,
    alt: unescapeMarkdownText(alt),
  };
  if (Object.keys(properties).length) {
    node.data = { hProperties: properties };
  }
  return node;
}

function replaceSizedImagesInText(node) {
  const value = node.value;
  TEXT_IMAGE_SIZE_PATTERN.lastIndex = 0;
  if (!TEXT_IMAGE_SIZE_PATTERN.test(value)) return [node];
  TEXT_IMAGE_SIZE_PATTERN.lastIndex = 0;

  const parts = [];
  let lastIndex = 0;
  let match;
  while ((match = TEXT_IMAGE_SIZE_PATTERN.exec(value))) {
    if (match.index > lastIndex) {
      parts.push({ type: "text", value: value.slice(lastIndex, match.index) });
    }
    const width = match[3] || undefined;
    const height = match[4] || match[5] || undefined;
    parts.push(makeSizedImageNode(match[1], match[2], width, height));
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < value.length) {
    parts.push({ type: "text", value: value.slice(lastIndex) });
  }
  return parts;
}

function walk(node) {
  if (!node || typeof node !== "object") return;
  if (node.type === "code" || node.type === "inlineCode") return;
  if (!Array.isArray(node.children)) return;

  const nextChildren = [];
  for (const child of node.children) {
    if (child?.type === "text") {
      nextChildren.push(...replaceSizedImagesInText(child));
    } else {
      walk(child);
      nextChildren.push(child);
    }
  }
  node.children = nextChildren;
}

// Parse `![alt](photo.png =320x200)` into an img element.
export function remarkImageSize() {
  return (tree) => {
    walk(tree);
  };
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
