import assert from "node:assert/strict";
import { test } from "node:test";
import {
  groupGuideDocs,
  loadGuideDocs,
  parseFrontmatter,
  parseGuideFile,
  sortGuideDocs,
} from "../lib/guide-docs.js";

test("parses frontmatter metadata and keeps the markdown body", () => {
  const source = [
    "---",
    "title: Getting started",
    "description: Choose a view and tune preferences.",
    "order: 2",
    "group: Start here",
    "---",
    "",
    "# Getting started",
    "",
    "Body text.",
  ].join("\n");
  const { data, body } = parseFrontmatter(source);
  assert.equal(data.title, "Getting started");
  assert.equal(data.description, "Choose a view and tune preferences.");
  assert.equal(data.order, "2");
  assert.equal(data.group, "Start here");
  assert.equal(body.startsWith("# Getting started"), true);
});

test("handles quoted values and files without frontmatter", () => {
  const quoted = parseFrontmatter('---\ntitle: "A: guide"\n---\n# Title\n');
  assert.equal(quoted.data.title, "A: guide");
  assert.equal(quoted.body, "# Title\n");

  const plain = parseFrontmatter("# Plain\n\nText");
  assert.deepEqual(plain.data, {});
  assert.equal(plain.body, "# Plain\n\nText");
});

test("normalizes guide metadata and sorts and groups entries", () => {
  const first = parseGuideFile(
    "getting-started",
    "docs/guide/getting-started.md",
    "---\ntitle: Getting started\ndescription: Start here.\norder: 1\ngroup: Start here\n---\n# Getting started\n",
  );
  const second = parseGuideFile(
    "writing",
    "docs/guide/writing.md",
    "---\ntitle: Writing\norder: 2\ngroup: Write and format\n---\n# Writing\n",
  );
  const fallback = parseGuideFile("no-frontmatter", "docs/guide/no-frontmatter.md", "# No frontmatter\n");

  assert.equal(first.slug, "getting-started");
  assert.equal(first.title, "Getting started");
  assert.equal(first.file, "docs/guide/getting-started.md");
  assert.equal(fallback.title, "No Frontmatter");
  assert.equal(fallback.order, 999);
  assert.equal(fallback.group, "Guides");

  const sorted = sortGuideDocs([fallback, second, first]);
  assert.deepEqual(
    sorted.map((doc) => doc.slug),
    ["getting-started", "writing", "no-frontmatter"],
  );

  const groups = groupGuideDocs(sorted);
  assert.deepEqual(
    groups.map((entry) => [entry.group, entry.docs.map((doc) => doc.slug)]),
    [
      ["Start here", ["getting-started"]],
      ["Write and format", ["writing"]],
      ["Guides", ["no-frontmatter"]],
    ],
  );
});

test("loads the categorized guide markdown files in order", () => {
  const docs = loadGuideDocs();
  assert.deepEqual(
    docs.map((doc) => doc.slug),
    [
      "getting-started",
      "writing-and-formatting",
      "images-and-diagrams",
      "shortcuts-and-workflows",
      "history-and-recovery",
      "exports-and-offline",
    ],
  );
  for (const doc of docs) {
    assert.ok(doc.title, `${doc.slug} needs a title`);
    assert.ok(doc.description, `${doc.slug} needs a description`);
    assert.ok(doc.group, `${doc.slug} needs a group`);
    assert.ok(doc.content.startsWith("# "), `${doc.slug} needs a markdown heading`);
  }
});
