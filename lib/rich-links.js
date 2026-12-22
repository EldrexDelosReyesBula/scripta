// Local-only link enrichment: classify URLs and style links without fetching
// remote metadata, favicons, or link previews.

function stripWww(hostname) {
  return String(hostname ?? "").replace(/^www\./i, "");
}

// Describe how a link should be presented. All work happens offline.
export function classifyLink(href) {
  const raw = String(href ?? "").trim();
  if (!raw) {
    return { href: raw, kind: "empty", isExternal: false, domain: "", path: "", displayUrl: "", initial: "" };
  }
  if (/^(?:javascript|vbscript|data)\s*:/i.test(raw)) {
    return { href: raw, kind: "unsafe", isExternal: false, domain: "", path: "", displayUrl: "", initial: "!" };
  }
  if (raw.startsWith("#")) {
    return { href: raw, kind: "anchor", isExternal: false, domain: "", path: raw.slice(1), displayUrl: raw, initial: "#" };
  }
  if (/^mailto:/i.test(raw)) {
    const address = raw.slice(raw.indexOf(":") + 1).split("?")[0];
    return {
      href: raw,
      kind: "email",
      isExternal: false,
      domain: address,
      path: "",
      displayUrl: address,
      initial: "@",
    };
  }
  if (/^https?:\/\//i.test(raw)) {
    let domain = "";
    let path = "";
    try {
      const url = new URL(raw);
      domain = stripWww(url.hostname).toLowerCase();
      path = decodeURIComponent(url.pathname || "")
        .replace(/^\/+/, "")
        .replace(/\/+$/, "");
    } catch {
      const match = raw.match(/^https?:\/\/([^/?#]+)([^?#]*)/i);
      domain = stripWww(match?.[1] || "").toLowerCase();
      path = String(match?.[2] || "").replace(/^\/+|\/+$/g, "");
    }
    if (path.length > 64) path = `${path.slice(0, 61)}…`;
    const displayUrl = path ? `${domain}/${path}` : domain;
    return {
      href: raw,
      kind: "external",
      isExternal: true,
      domain,
      path,
      displayUrl,
      initial: (domain.match(/[a-z0-9]/i)?.[0] || "↗").toUpperCase(),
    };
  }
  if (/^[a-z][a-z0-9+.-]*:/i.test(raw)) {
    return { href: raw, kind: "other", isExternal: false, domain: "", path: "", displayUrl: raw, initial: "↗" };
  }
  return {
    href: raw,
    kind: "local",
    isExternal: false,
    domain: "",
    path: raw,
    displayUrl: raw,
    initial: "↗",
  };
}

function hastText(node) {
  if (!node) return "";
  if (node.type === "text") return node.value || "";
  if (Array.isArray(node.children)) return node.children.map(hastText).join("");
  return "";
}

function containsElement(node, tagName) {
  if (!node || typeof node !== "object") return false;
  if (node.type === "element" && node.tagName === tagName) return true;
  if (!Array.isArray(node.children)) return false;
  return node.children.some((child) => containsElement(child, tagName));
}

function classNameList(value) {
  if (Array.isArray(value)) return value.filter(Boolean);
  if (typeof value === "string" && value.trim()) return value.trim().split(/\s+/);
  return [];
}

function hrefValue(value) {
  if (Array.isArray(value)) return String(value[0] ?? "");
  return String(value ?? "");
}

function decorateLink(anchor) {
  const properties = anchor.properties || (anchor.properties = {});
  const href = hrefValue(properties.href);
  const info = classifyLink(href);
  const classes = new Set(classNameList(properties.className));
  classes.add("scripta-link");
  classes.add(`scripta-link-${info.kind}`);
  if (info.isExternal) {
    classes.add("scripta-link-external");
    properties.target = "_blank";
    properties.rel = ["noopener", "noreferrer"];
    properties.dataLinkDomain = info.domain;
    if (!properties.title) properties.title = info.href;
  } else if (info.kind === "email") {
    classes.add("scripta-link-email");
  } else if (info.kind === "anchor") {
    classes.add("scripta-link-anchor");
  }
  properties.className = Array.from(classes);
}

function makeElement(tagName, className, children, extraProperties = {}) {
  return {
    type: "element",
    tagName,
    properties: { className: [className], ...extraProperties },
    children,
  };
}

function paragraphToCard(paragraph) {
  const meaningful = (paragraph.children || []).filter(
    (child) => !(child.type === "text" && !String(child.value || "").trim()),
  );
  if (meaningful.length !== 1) return null;
  const link = meaningful[0];
  if (!link || link.type !== "element" || link.tagName !== "a") return null;
  const properties = link.properties || {};
  const classes = classNameList(properties.className);
  if (!classes.includes("scripta-link-external")) return null;
  if (containsElement(link, "img")) return null;
  const href = hrefValue(properties.href);
  if (!href) return null;
  const label = hastText(link).trim();
  if (!label) return null;
  const info = classifyLink(href);
  if (!info.isExternal) return null;

  const bareLabel =
    label === href ||
    label === info.href ||
    label === info.displayUrl ||
    label.replace(/^https?:\/\//i, "").replace(/\/$/, "") === info.displayUrl;
  const titleChildren = bareLabel
    ? [{ type: "text", value: info.domain }]
    : link.children || [{ type: "text", value: label }];

  const copy = makeElement("span", "scripta-link-card-copy", [
    makeElement("span", "scripta-link-card-title", titleChildren),
    makeElement("span", "scripta-link-card-meta", [
      { type: "text", value: info.displayUrl },
    ]),
  ]);

  const badge = makeElement(
    "span",
    "scripta-link-card-badge",
    [{ type: "text", value: info.initial }],
    { ariaHidden: "true" },
  );

  const arrow = makeElement(
    "span",
    "scripta-link-card-arrow",
    [{ type: "text", value: "↗" }],
    { ariaHidden: "true" },
  );

  const anchor = {
    type: "element",
    tagName: "a",
    properties: {
      ...properties,
      className: [...classes, "scripta-link-card-anchor"],
    },
    children: [badge, copy, arrow],
  };

  return {
    type: "element",
    tagName: "div",
    properties: {
      className: ["scripta-link-card"],
      dataLinkDomain: info.domain,
      dataLinkKind: "external",
    },
    children: [anchor],
  };
}

// Add safe external-link attributes and turn standalone external links into
// link cards while keeping their original label and destination.
export function rehypeScriptaRichLinks() {
  return (tree) => {
    const decorate = (node) => {
      if (!node || typeof node !== "object") return;
      if (node.type === "element" && node.tagName === "a") decorateLink(node);
      if (Array.isArray(node.children)) node.children.forEach(decorate);
    };
    decorate(tree);

    const transform = (node) => {
      if (!node || typeof node !== "object" || !Array.isArray(node.children)) return;
      for (let index = 0; index < node.children.length; index += 1) {
        const child = node.children[index];
        if (child?.type === "element" && child.tagName === "p") {
          const card = paragraphToCard(child);
          if (card) {
            node.children[index] = card;
            continue;
          }
        }
        transform(child);
      }
    };
    transform(tree);
  };
}
