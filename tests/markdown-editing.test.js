import assert from "node:assert/strict";
import { test } from "node:test";
import {
  applyLinePrefix,
  applyLink,
  applyWrap,
  extractFirstImageSourceFromHtml,
  getLineIndexAtOffset,
  getOffsetAtLine,
  insertBlock,
  looksLikeImageUrl,
  makeImageMarkdown,
  updateImageInMarkdown,
} from "../lib/markdown-editing.js";

test("wraps selected text and places the cursor around the inserted text", () => {
  const wrapped = applyWrap("Hello world", 6, 11, "**", "**");
  assert.equal(wrapped.content, "Hello **world**");
  assert.equal(wrapped.content.slice(wrapped.selectionStart, wrapped.selectionEnd), "world");

  const placeholder = applyWrap("", 0, 0, "*", "*", "italic text");
  assert.equal(placeholder.content, "*italic text*");
});

test("builds link markup and selects the URL placeholder", () => {
  const linked = applyLink("Read more", 0, 9);
  assert.equal(linked.content, "[Read more](https://)");
  assert.equal(linked.content.slice(linked.selectionStart, linked.selectionEnd), "https://");
});

test("toggles line prefixes for headings, quotes and lists", () => {
  const quoted = applyLinePrefix("One\nTwo\nThree", 0, 13, "> ");
  assert.equal(quoted.content, "> One\n> Two\n> Three");
  const unquoted = applyLinePrefix(quoted.content, quoted.selectionStart, quoted.selectionEnd, "> ");
  assert.equal(unquoted.content, "One\nTwo\nThree");
});

test("inserts block snippets with blank lines around them", () => {
  const result = insertBlock("Intro\n", 6, 6, "---");
  assert.equal(result.content, "Intro\n\n---\n");
  const table = insertBlock("Before after", 7, 7, "| A |\n| --- |\n| 1 |");
  assert.match(table.content, /^Before \n\n\| A \|/);
  assert.match(table.content, /\| 1 \|\n\nafter$/);
});

test("converts offsets to 1-based line numbers and back", () => {
  const text = "one\ntwo\nthree";
  assert.equal(getLineIndexAtOffset(text, 0), 1);
  assert.equal(getLineIndexAtOffset(text, 4), 2);
  assert.equal(getLineIndexAtOffset(text, 8), 3);
  assert.equal(getOffsetAtLine(text, 2), 4);
  assert.equal(getOffsetAtLine(text, 3), 8);
});

test("creates plain Markdown images and sized HTML images", () => {
  assert.equal(makeImageMarkdown({ alt: "A cat", src: "cat.png" }), "![A cat](cat.png)");
  assert.equal(
    makeImageMarkdown({ alt: "A cat", src: "cat.png", width: 320 }),
    '<img src="cat.png" alt="A cat" width="320" style="width: 320px" />',
  );
  const centered = makeImageMarkdown({
    alt: 'A "quoted" cat',
    src: "cat.png",
    width: 480,
    height: 300,
    align: "center",
  });
  assert.match(centered, /^<img src="cat.png" alt="A &quot;quoted&quot; cat" width="480" height="300" align="center" style="/);
  assert.match(centered, /display: block; margin-left: auto; margin-right: auto/);
});

test("updates image size and alignment in Markdown and HTML image syntax", () => {
  const markdown = "Before\n\n![Alt](photo.png)\n\nAfter";
  const resized = updateImageInMarkdown(markdown, "photo.png", { width: 300 });
  assert.match(resized, /<img src="photo.png" alt="Alt" width="300" style="width: 300px" \/>/);

  const centered = updateImageInMarkdown(resized, "photo.png", { width: 300, align: "center" });
  assert.match(centered, /align="center"/);
  assert.match(centered, /margin-left: auto/);

  const reset = updateImageInMarkdown(centered, "photo.png", { width: null, align: null });
  assert.equal(reset, "Before\n\n![Alt](photo.png)\n\nAfter");

  const twoImages = "![One](a.png)\n\n![Two](b.png)";
  assert.equal(
    updateImageInMarkdown(twoImages, "b.png", { width: 200 }),
    '![One](a.png)\n\n<img src="b.png" alt="Two" width="200" style="width: 200px" />',
  );

  const untouched = updateImageInMarkdown(markdown, "missing.png", { width: 100 });
  assert.equal(untouched, markdown);
});

test("understands sized Markdown image destination syntax when updating", () => {
  const source = "![Photo](photo.png =240x180)";
  const updated = updateImageInMarkdown(source, "photo.png", { width: 500 });
  assert.match(updated, /width="500"/);
  assert.match(updated, /height="180"/);
});

test("extracts dragged image URLs and recognizes image URLs", () => {
  assert.equal(
    extractFirstImageSourceFromHtml('<p><img src="https://example.com/a.png?x=1&amp;y=2" alt=""></p>'),
    "https://example.com/a.png?x=1&y=2",
  );
  assert.equal(extractFirstImageSourceFromHtml("<p>no image</p>"), "");
  assert.equal(looksLikeImageUrl("https://example.com/photo.webp?w=800"), true);
  assert.equal(looksLikeImageUrl("data:image/png;base64,abc"), true);
  assert.equal(looksLikeImageUrl("https://example.com/article"), false);
});
