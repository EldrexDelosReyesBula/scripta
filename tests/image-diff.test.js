import assert from "node:assert/strict";
import { test } from "node:test";
import {
  compactDiffText,
  computeInlineChanges,
  wordDiff,
} from "../lib/inline-changes.js";

const at = (iso) => new Date(iso).toISOString();

test("compacts embedded image data URLs before word diffing", () => {
  const base64 = "A".repeat(400_000);
  const image = `![photo](data:image/png;base64,${base64})`;
  const compacted = compactDiffText(image);
  assert.equal(compacted, "![photo](data:image/png;base64,…)");
  assert.ok(compacted.length < 80);

  const diff = wordDiff("", image);
  const serialized = diff.tokens.map((token) => token.value).join("");
  assert.ok(serialized.length < 120);
  assert.ok(!serialized.includes("AAAAAAAA"));
  assert.equal(diff.removedWords, 0);
  assert.ok(diff.addedWords >= 1 && diff.addedWords < 10);
});

test("inline image changes do not embed base64 payloads in annotations", () => {
  const base64 = "B".repeat(500_000);
  const content = `Intro paragraph.\n\n![pasted](data:image/webp;base64,${base64})`;
  const annotations = computeInlineChanges(content, []);
  const imageBlock = annotations.find((annotation) => annotation.text.includes("data:image/webp"));
  assert.ok(imageBlock);
  assert.equal(imageBlock.status, "unsaved-added");
  const serialized = imageBlock.tokens.map((token) => token.value).join("");
  assert.ok(serialized.length < 120);
  assert.ok(!serialized.includes("BBBBBBBB"));
});
