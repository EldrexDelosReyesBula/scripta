import assert from "node:assert/strict";
import { test } from "node:test";
import {
  analyzeCodeBlock,
  codeBlockToggleLabel,
  normalizeCodeText,
} from "../lib/code-blocks.js";

test("collapses code blocks that exceed the visible line limit", () => {
  const code = Array.from({ length: 14 }, (_, index) => `line ${index + 1}`).join("\n");
  const meta = analyzeCodeBlock(code);
  assert.equal(meta.collapsible, true);
  assert.equal(meta.lineCount, 14);
  assert.equal(meta.visualLineCount, 14);
  assert.equal(codeBlockToggleLabel(meta, false), "Show all 14 lines");
  assert.equal(codeBlockToggleLabel(meta, true), "Show less");
});

test("keeps short code blocks expanded", () => {
  const meta = analyzeCodeBlock("const a = 1;\nconst b = 2;");
  assert.equal(meta.collapsible, false);
  assert.equal(codeBlockToggleLabel(meta, false), "");
});

test("counts wrapped visual lines for long single-line payloads", () => {
  const payload = "A".repeat(500);
  const meta = analyzeCodeBlock(payload, { maxLines: 4, charsPerLine: 50 });
  assert.equal(meta.lineCount, 1);
  assert.equal(meta.visualLineCount, 10);
  assert.equal(meta.collapsible, true);
  assert.equal(codeBlockToggleLabel(meta, false), "Show all 10 wrapped lines");
  assert.equal(meta.longestLine, 500);
});

test("normalizes line endings and trailing newlines", () => {
  assert.equal(normalizeCodeText("one\r\ntwo\r\n"), "one\ntwo");
  const meta = analyzeCodeBlock("one\r\ntwo\r\n");
  assert.equal(meta.lineCount, 2);
});
