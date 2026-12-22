import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const REPO_URL = "https://github.com/EldrexDelosReyesBula/scripta";

const DOC_ROUTES = {
  "CONTRIBUTING.md": "/docs/contributing",
  "CODE_OF_CONDUCT.md": "/docs/code-of-conduct",
  "SECURITY.md": "/docs/security",
  "SUPPORT.md": "/docs/support",
  "CHANGELOG.md": "/changelog",
  "LICENSE": "/docs/license",
  "docs/ARCHITECTURE.md": "/docs/architecture",
  "docs/DEVELOPMENT.md": "/docs/development",
  "docs/STANDARDS.md": "/docs/standards",
  "docs/TESTING.md": "/docs/testing",
  "docs/AI-TRANSPARENCY.md": "/docs/ai-transparency",
  "docs/ROADMAP.md": "/docs/roadmap",
  "docs/USER-GUIDE.md": "/guide",
  "docs/guide/getting-started.md": "/guide/getting-started",
  "docs/guide/writing-and-formatting.md": "/guide/writing-and-formatting",
  "docs/guide/images-and-diagrams.md": "/guide/images-and-diagrams",
  "docs/guide/shortcuts-and-workflows.md": "/guide/shortcuts-and-workflows",
  "docs/guide/history-and-recovery.md": "/guide/history-and-recovery",
  "docs/guide/exports-and-offline.md": "/guide/exports-and-offline",
  "docs/README.md": "/docs",
};

export function stripLeadingHeading(markdown) {
  return String(markdown ?? "")
    .replace(/^\uFEFF?#\s+[^\n]*\n+/, "")
    .trim();
}

function normalizePath(path) {
  const parts = [];
  for (const part of path.split("/")) {
    if (!part || part === ".") continue;
    if (part === "..") parts.pop();
    else parts.push(part);
  }
  return parts.join("/");
}

function resolveHref(href = "") {
  if (!href) return href;
  if (/^(https?:)?\/\//i.test(href) || href.startsWith("#") || href.startsWith("mailto:")) {
    return href;
  }
  if (href.startsWith("/")) return href;

  const [rawPath, hash = ""] = href.split("#");
  const cleanPath = normalizePath(rawPath);
  const mapped = DOC_ROUTES[cleanPath] || DOC_ROUTES[`docs/${cleanPath}`];
  if (mapped) return hash ? `${mapped}#${hash}` : mapped;

  if (cleanPath.endsWith(".md") || cleanPath === "LICENSE") {
    return `${REPO_URL}/blob/main/${cleanPath}${hash ? `#${hash}` : ""}`;
  }
  return href;
}

function DocLink({ href, children, ...props }) {
  const resolved = resolveHref(href);
  const external = /^https?:\/\//i.test(resolved || "");
  return (
    <a
      href={resolved}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
      {...props}
    >
      {children}
    </a>
  );
}

function textFromChildren(children) {
  if (typeof children === "string" || typeof children === "number") {
    return String(children);
  }
  if (Array.isArray(children)) return children.map(textFromChildren).join("");
  if (children && typeof children === "object" && children.props) {
    return textFromChildren(children.props.children);
  }
  return "";
}

export function slugifyHeading(value) {
  return String(value ?? "")
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
}

function createHeading(Tag) {
  return function Heading({ node: _node, children, ...props }) {
    const id = slugifyHeading(textFromChildren(children));
    return (
      <Tag id={id || undefined} {...props}>
        {children}
      </Tag>
    );
  };
}

const COMPONENTS = {
  a: DocLink,
  h1: createHeading("h1"),
  h2: createHeading("h2"),
  h3: createHeading("h3"),
  h4: createHeading("h4"),
};

export default function DocMarkdown({ content, stripTitle = true }) {
  const source = stripTitle ? stripLeadingHeading(content) : String(content ?? "");
  return (
    <div className="info-markdown">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={COMPONENTS}>
        {source}
      </ReactMarkdown>
    </div>
  );
}
