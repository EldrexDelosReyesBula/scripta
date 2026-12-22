import assert from "node:assert/strict";
import { test } from "node:test";
import {
  compareRevisionToCurrent,
  fullDateLabel,
} from "../lib/revision-compare.js";

const at = (iso) => new Date(iso).toISOString();

test("reports an identical saved revision as unchanged", () => {
  const text = "First paragraph.\n\nSecond paragraph.";
  const result = compareRevisionToCurrent(
    { id: "r1", content: text, createdAt: at("2026-12-20T10:00:00Z") },
    text,
  );
  assert.equal(result.changed, false);
  assert.equal(result.addedWords, 0);
  assert.equal(result.removedWords, 0);
  assert.equal(result.addedLines, 0);
  assert.equal(result.removedLines, 0);
  assert.equal(result.currentChanges.length, 0);
  assert.equal(result.revisionChanges.length, 0);
});

test("highlights changed blocks and counts word and line differences", () => {
  const oldText = "First paragraph stays.\n\nSecond paragraph old words.";
  const newText = "First paragraph stays.\n\nSecond paragraph has new words.";
  const result = compareRevisionToCurrent(
    { id: "r1", content: oldText, createdAt: at("2026-12-20T10:00:00Z") },
    newText,
  );
  assert.equal(result.changed, true);
  assert.equal(result.addedWords, 2);
  assert.equal(result.removedWords, 1);
  assert.ok(result.addedLines >= 1);
  assert.ok(result.removedLines >= 1);
  assert.equal(result.currentChanges.length, 1);
  assert.equal(result.currentChanges[0].startLine, 3);
  assert.equal(result.revisionChanges.length, 1);
  assert.equal(result.revisionChanges[0].startLine, 3);
  const added = result.tokens
    .filter((token) => token.added)
    .map((token) => token.value.trim())
    .join(" ");
  assert.match(added, /has new/);
  const removed = result.tokens.filter((token) => token.removed).map((token) => token.value.trim());
  assert.deepEqual(removed, ["old"]);
});

test("marks newly added draft blocks against an older revision", () => {
  const oldText = "Existing thought.";
  const newText = "Existing thought.\n\nBrand new ending.";
  const result = compareRevisionToCurrent(
    { id: "r1", content: oldText, createdAt: at("2026-12-20T10:00:00Z") },
    newText,
  );
  assert.equal(result.changed, true);
  assert.equal(result.addedWords, 3);
  assert.equal(result.removedWords, 0);
  assert.equal(result.currentChanges.length, 1);
  assert.equal(result.currentChanges[0].status, "unsaved-added");
  assert.equal(result.currentChanges[0].startLine, 3);
  assert.equal(result.revisionChanges.length, 0);
});

test("formats full revision dates for review labels", () => {
  const label = fullDateLabel(at("2026-12-20T10:00:00Z"));
  assert.match(label, /2026/);
  assert.equal(fullDateLabel(""), "");
  assert.equal(fullDateLabel("not-a-date"), "");
});
