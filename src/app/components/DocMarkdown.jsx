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
  "docs/TESTING.md": "/docs/testing",
  "docs/ROADMAP.md": "/docs/roadmap",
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

export default function DocMarkdown({ content, stripTitle = true }) {
  const source = stripTitle ? stripLeadingHeading(content) : String(content ?? "");
  return (
    <div className="info-markdown">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={{ a: DocLink }}>
        {source}
      </ReactMarkdown>
    </div>
  );
}
