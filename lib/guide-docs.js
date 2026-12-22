import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

export const GUIDE_DIRECTORY = "docs/guide";

function unquote(value) {
  const trimmed = String(value ?? "").trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).replace(/\\(["'])/g, "$1");
  }
  return trimmed;
}

export function parseFrontmatter(markdown) {
  const source = String(markdown ?? "").replace(/^\uFEFF/, "");
  const match = source.match(/^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/);
  if (!match) return { data: {}, body: source.trimStart() };

  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const separator = line.indexOf(":");
    if (separator === -1) continue;
    const key = line.slice(0, separator).trim();
    if (!key) continue;
    data[key] = unquote(line.slice(separator + 1));
  }
  return { data, body: source.slice(match[0].length).trimStart() };
}

function titleFromSlug(slug) {
  return String(slug ?? "")
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function parseGuideFile(slug, file, source, fallbackOrder = 999) {
  const { data, body } = parseFrontmatter(source);
  const parsedOrder = Number(data.order);
  return {
    slug,
    file,
    title: data.title?.trim() || titleFromSlug(slug) || "Guide",
    description: data.description?.trim() || "",
    group: data.group?.trim() || "Guides",
    order: Number.isFinite(parsedOrder) && parsedOrder > 0 ? parsedOrder : fallbackOrder,
    content: body,
  };
}

export function sortGuideDocs(docs = []) {
  return [...docs].sort(
    (first, second) =>
      first.order - second.order ||
      first.title.localeCompare(second.title) ||
      first.slug.localeCompare(second.slug),
  );
}

export function groupGuideDocs(docs = []) {
  const groups = new Map();
  for (const doc of sortGuideDocs(docs)) {
    if (!groups.has(doc.group)) groups.set(doc.group, []);
    groups.get(doc.group).push(doc);
  }
  return Array.from(groups, ([group, items]) => ({ group, docs: items }));
}

export function loadGuideDocs(root = process.cwd()) {
  const directory = join(root, GUIDE_DIRECTORY);
  const files = readdirSync(directory)
    .filter((file) => file.endsWith(".md"))
    .sort();
  const docs = files.map((file) => {
    const slug = file.replace(/\.md$/, "");
    const source = readFileSync(join(directory, file), "utf8");
    return parseGuideFile(slug, `${GUIDE_DIRECTORY}/${file}`, source);
  });
  return sortGuideDocs(docs);
}
