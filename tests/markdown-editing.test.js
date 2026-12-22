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
  insertAtSelection,
  isAllowedImageSource,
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

test("prefixes an empty or blank line so quote and list tools work before typing", () => {
  for (const [prefix, expected, cursor] of [
    ["> ", "> ", 2],
    ["- ", "- ", 2],
    ["1. ", "1. ", 3],
  ]) {
    const blank = applyLinePrefix("", 0, 0, prefix);
    assert.equal(blank.content, expected);
    assert.equal(blank.selectionStart, cursor);
    assert.equal(blank.selectionEnd, cursor);
  }

  const afterIntro = applyLinePrefix("Intro\n", 6, 6, "- ");
  assert.equal(afterIntro.content, "Intro\n- ");
  assert.equal(afterIntro.selectionStart, 8);
  assert.equal(afterIntro.selectionEnd, 8);

  const indented = applyLinePrefix("  ", 2, 2, "> ");
  assert.equal(indented.content, "  > ");
  assert.equal(indented.selectionStart, 4);
});

test("numbers selected lines in order and converts between list types", () => {
  const numbered = applyLinePrefix("One\nTwo\nThree", 0, 13, "1. ");
  assert.equal(numbered.content, "1. One\n2. Two\n3. Three");
  const unnumbered = applyLinePrefix(numbered.content, 0, numbered.content.length, "1. ");
  assert.equal(unnumbered.content, "One\nTwo\nThree");

  const converted = applyLinePrefix("1. One\n2. Two", 0, 13, "- ");
  assert.equal(converted.content, "- One\n- Two");
  const toggled = applyLinePrefix("- One\n* Two", 0, 11, "- ");
  assert.equal(toggled.content, "One\nTwo");
});

test("mixes quote prefixes to cover every selected line", () => {
  const mixed = applyLinePrefix("> One\nTwo", 0, 9, "> ");
  assert.equal(mixed.content, "> One\n> Two");
  const removed = applyLinePrefix(mixed.content, 0, mixed.content.length, "> ");
  assert.equal(removed.content, "One\nTwo");
});

test("inserts block snippets with blank lines around them", () => {
  const result = insertBlock("Intro\n", 6, 6, "---");
  assert.equal(result.content, "Intro\n\n---\n");
  const table = insertBlock("Before after", 7, 7, "| A |\n| --- |\n| 1 |");
  assert.match(table.content, /^Before \n\n\| A \|/);
  assert.match(table.content, /\| 1 \|\n\nafter$/);
});

test("inserts image source inline without adding blank lines", () => {
  const result = insertAtSelection(
    "Before after",
    7,
    7,
    "![pasted image](photo.png)",
  );
  assert.equal(result.content, "Before ![pasted image](photo.png)after");
  assert.equal(result.selectionStart, 33);
  assert.equal(result.selectionEnd, 33);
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

test("separates a resized image from the next line so adjacent images still render", () => {
  const adjacent = "![One](a.png)\n![Two](b.png)";
  assert.equal(
    updateImageInMarkdown(adjacent, "a.png", { width: 200 }),
    '<img src="a.png" alt="One" width="200" style="width: 200px" />\n\n![Two](b.png)',
  );
  assert.equal(
    updateImageInMarkdown(adjacent, "b.png", { width: 190 }),
    '![One](a.png)\n<img src="b.png" alt="Two" width="190" style="width: 190px" />',
  );

  const crlf = "![One](a.png)\r\n![Two](b.png)";
  assert.equal(
    updateImageInMarkdown(crlf, "a.png", { width: 200 }),
    '<img src="a.png" alt="One" width="200" style="width: 200px" />\r\n\r\n![Two](b.png)',
  );

  const alreadySpaced = "![One](a.png)\n\n![Two](b.png)";
  assert.equal(
    updateImageInMarkdown(alreadySpaced, "a.png", { width: 200 }),
    '<img src="a.png" alt="One" width="200" style="width: 200px" />\n\n![Two](b.png)',
  );

  const inline = "Text ![One](a.png) and ![Two](b.png)";
  assert.equal(
    updateImageInMarkdown(inline, "a.png", { width: 200 }),
    'Text <img src="a.png" alt="One" width="200" style="width: 200px" /> and ![Two](b.png)',
  );

  const lastLine = "![Only](a.png)";
  assert.equal(
    updateImageInMarkdown(lastLine, "a.png", { width: 200 }),
    '<img src="a.png" alt="Only" width="200" style="width: 200px" />',
  );
});

test("targets a specific repeated image source by occurrence", () => {
  const repeated = "![Same](photo.png)\n![Same](photo.png)";
  const first = updateImageInMarkdown(repeated, "photo.png", { width: 200, occurrence: 0 });
  assert.match(first, /^<img src="photo\.png" alt="Same" width="200"[^>]*\/>\n\n!\[Same\]\(photo\.png\)$/);
  const second = updateImageInMarkdown(repeated, "photo.png", { width: 320, occurrence: 1 });
  assert.match(second, /^!\[Same\]\(photo\.png\)\n<img src="photo\.png" alt="Same" width="320"/);
});

test("understands sized Markdown image destination syntax when updating", () => {
  const source = "![Photo](photo.png =240x180)";
  const updated = updateImageInMarkdown(source, "photo.png", { width: 500 });
  assert.match(updated, /width="500"/);
  assert.match(updated, /height="375"/);

  const aligned = updateImageInMarkdown(updated, "photo.png", { align: "center" });
  assert.match(aligned, /width="500"/);
  assert.match(aligned, /height="375"/);
  assert.match(aligned, /align="center"/);

  const reheighted = updateImageInMarkdown(aligned, "photo.png", { height: 250 });
  assert.match(reheighted, /height="250"/);
  assert.match(reheighted, /width="333"/);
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

test("finds image sources in large copied HTML and filters allowed source types", () => {
  const html = `<div>${"<span>caption</span>".repeat(2000)}</div>`
    + '<img alt="no source">'
    + '<img src="https://cdn.example.com/photo.jpg?w=1080&amp;q=80" alt="">';
  assert.equal(
    extractFirstImageSourceFromHtml(html),
    "https://cdn.example.com/photo.jpg?w=1080&q=80",
  );
  assert.equal(isAllowedImageSource("https://cdn.example.com/photo.jpg"), true);
  assert.equal(isAllowedImageSource("data:image/webp;base64,abc"), true);
  assert.equal(isAllowedImageSource("/images/local.png"), true);
  assert.equal(isAllowedImageSource("blob:https://example.com/abc"), false);
  assert.equal(isAllowedImageSource("javascript:alert(1)"), false);
});
