import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildEditorChangeSegments,
  compactDiffText,
  computeInlineChanges,
  findAnnotationAtLine,
  findAnnotationAtOffset,
  getAnnotationRange,
  splitMarkdownBlocks,
  wordDiff,
} from "../lib/inline-changes.js";

const at = (iso) => new Date(iso).toISOString();

test("splits markdown into blocks while keeping fenced diagrams intact", () => {
  const blocks = splitMarkdownBlocks(
    [
      "# Title",
      "",
      "First paragraph line one",
      "line two.",
      "",
      "```mermaid",
      "graph TD",
      "",
      "  A --> B",
      "```",
      "",
      "- one",
      "- two",
    ].join("\n"),
  );

  assert.equal(blocks.length, 4);
  assert.deepEqual(
    blocks.map((block) => [block.startLine, block.endLine]),
    [
      [1, 1],
      [3, 4],
      [6, 10],
      [12, 13],
    ],
  );
  assert.match(blocks[2].text, /A --> B/);
});

test("word diff reports added and removed words", () => {
  const { tokens, addedWords, removedWords } = wordDiff(
    "The quiet fox sleeps.",
    "The quiet red fox sleeps deeply.",
  );
  assert.equal(addedWords, 2);
  assert.equal(removedWords, 0);
  assert.equal(
    tokens
      .filter((token) => token.added)
      .map((token) => token.value.trim())
      .join(" "),
    "red deeply",
  );
});

test("marks blocks from the first saved version as original", () => {
  const content = "First paragraph.\n\nSecond paragraph.";
  const annotations = computeInlineChanges(content, [
    { id: "r1", content, createdAt: at("2026-12-20T10:00:00Z") },
  ]);
  assert.equal(annotations.length, 2);
  assert.equal(annotations[0].status, "original");
  assert.equal(annotations[0].addedWords, 0);
  assert.equal(annotations[0].changedAt, at("2026-12-20T10:00:00Z"));
});

test("ignores an empty initial revision when deciding what is original", () => {
  const first = "First paragraph.\n\nSecond paragraph.";
  const second = "First paragraph edited.\n\nSecond paragraph.";
  const annotations = computeInlineChanges(
    second,
    [
      { id: "r2", content: second, createdAt: at("2026-12-20T12:00:00Z") },
      { id: "r1", content: first, createdAt: at("2026-12-20T11:00:00Z") },
      { id: "r0", content: "", createdAt: at("2026-12-20T10:00:00Z") },
    ],
    { now: new Date("2026-12-20T13:00:00Z").getTime() },
  );

  assert.equal(annotations[0].status, "edited");
  assert.equal(annotations[0].timeLabel, "1h ago");
  assert.equal(annotations[1].status, "original");
  assert.equal(annotations[1].addedWords, 0);
  assert.equal(annotations[1].timeLabel, "2h ago");

  const addedLater = computeInlineChanges(
    `${second}\n\nBrand new ending.`,
    [
      { id: "r3", content: `${second}\n\nBrand new ending.`, createdAt: at("2026-12-20T12:00:00Z") },
      { id: "r2", content: second, createdAt: at("2026-12-20T11:00:00Z") },
      { id: "r1", content: first, createdAt: at("2026-12-20T10:30:00Z") },
      { id: "r0", content: "   ", createdAt: at("2026-12-20T10:00:00Z") },
    ],
    { now: new Date("2026-12-20T13:00:00Z").getTime() },
  );
  assert.equal(addedLater[0].status, "edited");
  assert.equal(addedLater[1].status, "original");
  assert.equal(addedLater[2].status, "added");
  assert.equal(addedLater[2].addedWords, 3);
});

test("shows which paragraph changed, when, and which words were added", () => {
  const first = "First paragraph stays.\n\nSecond paragraph old words.";
  const second = "First paragraph stays.\n\nSecond paragraph has new words.";
  const third = "First paragraph stays.\n\nSecond paragraph has new words.\n\nBrand new ending.";
  const annotations = computeInlineChanges(
    third,
    [
      { id: "r3", content: third, createdAt: at("2026-12-20T12:00:00Z") },
      { id: "r2", content: second, createdAt: at("2026-12-20T11:00:00Z") },
      { id: "r1", content: first, createdAt: at("2026-12-20T10:00:00Z") },
    ],
    { now: new Date("2026-12-20T13:00:00Z").getTime() },
  );

  const unchanged = annotations[0];
  assert.equal(unchanged.status, "original");
  assert.equal(unchanged.timeLabel, "3h ago");

  const edited = annotations[1];
  assert.equal(edited.status, "edited");
  assert.equal(edited.changedAt, at("2026-12-20T11:00:00Z"));
  assert.equal(edited.timeLabel, "2h ago");
  assert.equal(edited.addedWords, 2);
  assert.equal(edited.removedWords, 1);
  assert.equal(
    edited.tokens.filter((token) => token.added).map((token) => token.value.trim()).join(" "),
    "has new",
  );
  assert.equal(
    edited.tokens.filter((token) => token.removed).map((token) => token.value.trim()).join(" "),
    "old",
  );
  assert.ok(edited.tokens.some((token) => token.added && /new/.test(token.value)));

  const added = annotations[2];
  assert.equal(added.status, "added");
  assert.equal(added.changedAt, at("2026-12-20T12:00:00Z"));
  assert.equal(added.addedWords, 3);
  assert.equal(added.removedWords, 0);
});

test("reports unsaved edits against the latest saved version", () => {
  const saved = "A saved paragraph.";
  const current = "A saved paragraph.";
  const annotations = computeInlineChanges(current, [
    { id: "r1", content: saved, createdAt: at("2026-12-20T10:00:00Z") },
  ]);
  assert.equal(annotations[0].status, "original");

  const dirty = computeInlineChanges("A saved paragraph with more.", [
    { id: "r1", content: saved, createdAt: at("2026-12-20T10:00:00Z") },
  ]);
  assert.equal(dirty[0].status, "unsaved-edited");
  assert.equal(dirty[0].unsaved, true);
  assert.equal(dirty[0].changedAt, null);
  assert.equal(dirty[0].addedWords, 2);

  const newBlock = computeInlineChanges("A saved paragraph.\n\nAnother thought.", [
    { id: "r1", content: saved, createdAt: at("2026-12-20T10:00:00Z") },
  ]);
  assert.equal(newBlock[0].status, "original");
  assert.equal(newBlock[1].status, "unsaved-added");
});

test("finds the annotation covering an editor line", () => {
  const annotations = computeInlineChanges("# Heading\n\nA paragraph\non two lines.", []);
  assert.equal(findAnnotationAtLine(annotations, 1)?.text, "# Heading");
  assert.equal(findAnnotationAtLine(annotations, 2), null);
  assert.equal(findAnnotationAtLine(annotations, 4)?.text, "A paragraph\non two lines.");
});

test("maps annotation blocks to editor offsets and segments", () => {
  const content = "# Heading\n\nFirst line\nsecond line\n\nLast.";
  const annotations = computeInlineChanges(content, []);
  const range = getAnnotationRange(content, annotations[1]);
  assert.equal(content.slice(range.start, range.end), "First line\nsecond line");
  assert.equal(findAnnotationAtOffset(content, annotations, 0)?.startLine, 1);
  assert.equal(
    findAnnotationAtOffset(content, annotations, content.indexOf("second"))?.startLine,
    3,
  );
  assert.equal(
    findAnnotationAtOffset(content, annotations, content.indexOf("\n\n") + 1),
    null,
  );
  assert.equal(findAnnotationAtOffset(content, annotations, content.length)?.startLine, 6);

  const segments = buildEditorChangeSegments(content, annotations);
  assert.equal(segments.map((segment) => segment.text).join(""), content);
  assert.equal(segments.filter((segment) => segment.type === "annotation").length, 3);
  assert.equal(
    segments.find((segment) => segment.type === "annotation" && segment.index === 1)?.text,
    "First line\nsecond line",
  );
});
