import assert from "node:assert/strict";
import { test } from "node:test";
import { detectMarkdownUsage, isPlainWriting } from "../lib/markdown-detect.js";

test("treats ordinary prose as plain writing", () => {
  const result = detectMarkdownUsage("A quiet morning.\nI wrote a few lines about the weather and kept going.");
  assert.equal(result.isMarkdown, false);
  assert.deepEqual(result.signals, []);
  assert.equal(isPlainWriting("Just plain prose, with a comma or two."), true);
  assert.equal(isPlainWriting("The notebook cost $5 and the pen cost $10."), true);
  assert.equal(isPlainWriting("Prices range from $5,$10 and $20."), true);
});

test("detects common Markdown markers", () => {
  assert.equal(detectMarkdownUsage("## Heading").isMarkdown, true);
  assert.equal(detectMarkdownUsage("- a list item").isMarkdown, true);
  assert.equal(detectMarkdownUsage("1. first step").isMarkdown, true);
  assert.equal(detectMarkdownUsage("> a quote").isMarkdown, true);
  assert.equal(detectMarkdownUsage("Some **bold** words").isMarkdown, true);
  assert.equal(detectMarkdownUsage("[Link](https://example.com)").isMarkdown, true);
  assert.equal(detectMarkdownUsage("![Cover](photo.png)").isMarkdown, true);
  assert.equal(detectMarkdownUsage("```js\nconst x = 1;\n```").isMarkdown, true);
  assert.equal(detectMarkdownUsage("| A | B |\n| --- | --- |").isMarkdown, true);
  assert.equal(detectMarkdownUsage("$E = mc^2$").isMarkdown, true);
  assert.equal(detectMarkdownUsage("<div align=\"center\">Hi</div>").isMarkdown, true);
  assert.equal(detectMarkdownUsage("- [x] done").isMarkdown, true);
  assert.equal(detectMarkdownUsage("==highlight==").isMarkdown, true);
});
