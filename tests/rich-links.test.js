import assert from "node:assert/strict";
import { test } from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";
import { classifyLink, rehypeScriptaRichLinks } from "../lib/rich-links.js";
import { scriptaSanitizeSchema, scriptaUrlTransform } from "../lib/markdown-html.js";
import { rehypeStyleSanitizer } from "../lib/markdown-plugins.js";

function render(markdown) {
  return renderToStaticMarkup(
    React.createElement(
      ReactMarkdown,
      {
        remarkPlugins: [remarkGfm],
        rehypePlugins: [
          [rehypeRaw],
          [rehypeSanitize, scriptaSanitizeSchema],
          rehypeStyleSanitizer,
          rehypeScriptaRichLinks,
        ],
        urlTransform: scriptaUrlTransform,
      },
      markdown,
    ),
  );
}

test("classifies links locally without network access", () => {
  assert.deepEqual(classifyLink("https://www.github.com/Eldrex/scripta?tab=readme"), {
    href: "https://www.github.com/Eldrex/scripta?tab=readme",
    kind: "external",
    isExternal: true,
    domain: "github.com",
    path: "Eldrex/scripta",
    displayUrl: "github.com/Eldrex/scripta",
    initial: "G",
  });
  assert.equal(classifyLink("#section").kind, "anchor");
  assert.equal(classifyLink("mailto:hello@example.com").kind, "email");
  assert.equal(classifyLink("notes/draft.md").kind, "local");
  assert.equal(classifyLink("javascript:alert(1)").kind, "unsafe");
  assert.equal(classifyLink("").kind, "empty");
});

test("styles inline links and opens external links safely in a new tab", () => {
  const html = render("Read [the docs](https://example.com/guide) and [local](#top).");
  assert.match(html, /class="scripta-link scripta-link-external"/);
  assert.match(html, /target="_blank"/);
  assert.match(html, /rel="noopener noreferrer"/);
  assert.match(html, /data-link-domain="example.com"/);
  assert.match(html, /class="scripta-link scripta-link-anchor"/);
  assert.doesNotMatch(html, /class="scripta-link-card"/);
});

test("renders standalone external links as local link cards", () => {
  const html = render("https://www.example.com/blog/local-first-writing?ref=home");
  assert.match(html, /<div class="scripta-link-card" data-link-domain="example\.com" data-link-kind="external">/);
  assert.match(html, /class="scripta-link-card-badge" aria-hidden="true">E</);
  assert.match(html, /class="scripta-link-card-title">example\.com</);
  assert.match(html, /class="scripta-link-card-meta">example\.com\/blog\/local-first-writing</);
  assert.match(html, /class="scripta-link-card-arrow" aria-hidden="true">↗</);

  const labeled = render("[Local-first notes](https://example.com/notes)");
  assert.match(labeled, /scripta-link-card-title">Local-first notes</);
  assert.match(labeled, /scripta-link-card-meta">example\.com\/notes</);
});

test("keeps inline images as links instead of turning them into link cards", () => {
  const html = render("[![Alt](https://example.com/a.png)](https://example.com/page)");
  assert.doesNotMatch(html, /scripta-link-card/);
  assert.match(html, /<img/);
});

test("does not turn unsafe or local links into external link cards", () => {
  const local = render("[Draft](notes/draft.md)");
  assert.doesNotMatch(local, /scripta-link-card/);
  assert.match(local, /scripta-link-local/);
  const empty = render("[Empty]()");
  assert.doesNotMatch(empty, /scripta-link-card/);
});
