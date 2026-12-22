import { defaultSchema } from "rehype-sanitize";
import { defaultUrlTransform } from "react-markdown";

const EXTRA_TAGS = [
  "figure",
  "figcaption",
  "mark",
  "u",
  "small",
  "abbr",
  "time",
  "caption",
  "colgroup",
  "col",
  "wbr",
];

const starAttributes = defaultSchema.attributes["*"] || [];

function extendAttributes(base = [], extra = []) {
  return Array.from(new Set([...base, ...extra]));
}

// Sanitize schema for Scripta's limited HTML support.
export const scriptaSanitizeSchema = {
  ...defaultSchema,
  tagNames: Array.from(new Set([...defaultSchema.tagNames, ...EXTRA_TAGS])),
  attributes: {
    ...defaultSchema.attributes,
    "*": extendAttributes(starAttributes, ["style"]),
    // Keep math classes so KaTeX can run.
    code: [["className", /^language-./, "math-inline", "math-display"]],
    a: extendAttributes(defaultSchema.attributes.a, ["target", "rel", "title"]),
    img: extendAttributes(defaultSchema.attributes.img, [
      "alt",
      "title",
      "width",
      "height",
      "align",
      "style",
      "loading",
      "decoding",
    ]),
    div: extendAttributes(defaultSchema.attributes.div, ["align", "style"]),
    p: extendAttributes(defaultSchema.attributes.p, ["align", "style"]),
    span: extendAttributes(defaultSchema.attributes.span, ["align", "style"]),
    table: extendAttributes(defaultSchema.attributes.table, [
      "align",
      "style",
      "width",
      "border",
      "cellPadding",
      "cellSpacing",
    ]),
    th: extendAttributes(defaultSchema.attributes.th, [
      "colSpan",
      "rowSpan",
      "align",
      "style",
      "scope",
      "width",
      "height",
      "vAlign",
    ]),
    td: extendAttributes(defaultSchema.attributes.td, [
      "colSpan",
      "rowSpan",
      "align",
      "style",
      "width",
      "height",
      "vAlign",
    ]),
    details: extendAttributes(defaultSchema.attributes.details, ["open"]),
    summary: extendAttributes(defaultSchema.attributes.summary, ["title"]),
    figure: ["style", "align"],
    figcaption: ["style", "align"],
    caption: ["style", "align"],
    col: ["span", "width", "style"],
    colgroup: ["span", "style"],
  },
  protocols: {
    ...defaultSchema.protocols,
    src: Array.from(new Set([...(defaultSchema.protocols?.src || []), "data"])),
  },
};

const ALLOWED_CSS_PROPERTIES = new Set([
  "color",
  "background",
  "background-color",
  "text-align",
  "width",
  "min-width",
  "max-width",
  "height",
  "min-height",
  "max-height",
  "margin",
  "margin-top",
  "margin-right",
  "margin-bottom",
  "margin-left",
  "padding",
  "padding-top",
  "padding-right",
  "padding-bottom",
  "padding-left",
  "border",
  "border-top",
  "border-right",
  "border-bottom",
  "border-left",
  "border-width",
  "border-style",
  "border-color",
  "border-radius",
  "border-collapse",
  "font-size",
  "font-weight",
  "font-style",
  "font-family",
  "line-height",
  "letter-spacing",
  "text-decoration",
  "text-transform",
  "display",
  "float",
  "clear",
  "vertical-align",
  "list-style",
  "list-style-type",
  "opacity",
  "white-space",
  "word-break",
  "overflow-wrap",
  "gap",
]);

const UNSAFE_CSS_VALUE =
  /url\s*\(|expression\s*\(|javascript\s*:|vbscript\s*:|@import|behavior\s*:|binding\s*:|-moz-binding|var\s*\(/i;
const SAFE_CSS_VALUE_CHARS = /^[#(),.%\-\w\s"']+$/;

const ALLOWED_DISPLAY_VALUES = new Set([
  "block",
  "inline",
  "inline-block",
  "flex",
  "inline-flex",
  "grid",
  "table",
  "table-row",
  "table-cell",
  "contents",
]);

const ALLOWED_FLOAT_VALUES = new Set(["left", "right", "none", "inline-start", "inline-end"]);

// Keep only safe layout CSS declarations.
export function sanitizeInlineStyle(style) {
  const source = String(style ?? "").replace(/!important/gi, "");
  if (!source.trim() || source.length > 2000) return "";
  if (/[<>{}]|\/\*|\*\/|\\/.test(source)) return "";

  const safe = [];
  for (const declaration of source.split(";")) {
    const separator = declaration.indexOf(":");
    if (separator <= 0) continue;
    const property = declaration.slice(0, separator).trim().toLowerCase();
    let value = declaration.slice(separator + 1).trim();
    if (!property || !value) continue;
    if (!ALLOWED_CSS_PROPERTIES.has(property)) continue;
    if (UNSAFE_CSS_VALUE.test(value) || !SAFE_CSS_VALUE_CHARS.test(value)) continue;
    const normalizedValue = value.replace(/\s+/g, " ").trim();
    if (property === "display" && !ALLOWED_DISPLAY_VALUES.has(normalizedValue.toLowerCase())) {
      continue;
    }
    if (property === "float" && !ALLOWED_FLOAT_VALUES.has(normalizedValue.toLowerCase())) {
      continue;
    }
    value = normalizedValue;
    safe.push(`${property}: ${value}`);
    if (safe.length >= 24) break;
  }
  return safe.join("; ");
}

const SAFE_DATA_IMAGE = /^data:image\/(?:png|jpe?g|gif|webp|avif|bmp|svg\+xml|x-icon|vnd\.microsoft\.icon)[;,]/i;

export function isAllowedImageDataUrl(url) {
  return SAFE_DATA_IMAGE.test(String(url ?? ""));
}

export function isAllowedImageUrl(url) {
  const value = String(url ?? "").trim();
  if (!value) return false;
  if (isAllowedImageDataUrl(value)) return true;
  if (/^https?:\/\//i.test(value)) return true;
  if (/^blob:/i.test(value)) return true;
  if (/^(\/|\.\/|\.\.\/|#)/.test(value)) return true;
  if (/^[a-z0-9._~\-/%]+(?:[?#].*)?$/i.test(value) && !/^[a-z][a-z0-9+.-]*:/i.test(value)) {
    return true;
  }
  return false;
}

// Allow local data:image URLs; filter everything else normally.
export function scriptaUrlTransform(url) {
  const value = String(url ?? "");
  if (isAllowedImageDataUrl(value)) return value;
  if (/^data:/i.test(value)) return "";
  return defaultUrlTransform(value);
}
