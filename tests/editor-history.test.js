import assert from "node:assert/strict";
import { test } from "node:test";
import {
  EDITOR_HISTORY_LIMIT,
  canRedoEditorHistory,
  canUndoEditorHistory,
  createEditorHistory,
  currentEditorSnapshot,
  pushEditorHistory,
  redoEditorHistory,
  undoEditorHistory,
} from "../lib/editor-history.js";

const snapshot = (content, start = content.length, end = start) => ({
  content,
  selectionStart: start,
  selectionEnd: end,
});

test("starts with no undo or redo available", () => {
  const history = createEditorHistory("Start");
  assert.equal(canUndoEditorHistory(history), false);
  assert.equal(canRedoEditorHistory(history), false);
  assert.deepEqual(currentEditorSnapshot(history), snapshot("Start"));
});

test("coalesces a burst of typing into one undo step", () => {
  let history = createEditorHistory("A");
  history = pushEditorHistory(history, snapshot("Ab"), {
    coalesce: true,
    coalesceKey: "typing",
    now: 1000,
  });
  history = pushEditorHistory(history, snapshot("Abc"), {
    coalesce: true,
    coalesceKey: "typing",
    now: 1300,
  });
  assert.equal(history.entries.length, 2);
  const undone = undoEditorHistory(history);
  assert.equal(undone.snapshot.content, "A");
  assert.equal(canRedoEditorHistory(undone.history), true);
  const redone = redoEditorHistory(undone.history);
  assert.equal(redone.snapshot.content, "Abc");
});

test("starts a new history entry after a pause or a programmatic edit", () => {
  let history = createEditorHistory("A");
  history = pushEditorHistory(history, snapshot("Ab"), {
    coalesce: true,
    coalesceKey: "typing",
    now: 1000,
  });
  history = pushEditorHistory(history, snapshot("Abc"), {
    coalesce: true,
    coalesceKey: "typing",
    now: 2500,
  });
  assert.equal(history.entries.length, 3);
  assert.equal(undoEditorHistory(history).snapshot.content, "Ab");

  let toolbar = createEditorHistory("Hello");
  toolbar = pushEditorHistory(toolbar, snapshot("**Hello**"), {
    coalesce: false,
    now: 3000,
  });
  assert.equal(toolbar.entries.length, 2);
  assert.equal(undoEditorHistory(toolbar).snapshot.content, "Hello");
});

test("a new edit after undo discards the redo branch", () => {
  let history = createEditorHistory("One");
  history = pushEditorHistory(history, snapshot("One\nTwo"), { now: 1000 });
  history = pushEditorHistory(history, snapshot("One\nTwo\nThree"), { now: 2000 });
  const undone = undoEditorHistory(history);
  const branched = pushEditorHistory(undone.history, snapshot("One\nChanged"), {
    now: 3000,
  });
  assert.equal(canRedoEditorHistory(branched), false);
  assert.equal(branched.entries.at(-1).content, "One\nChanged");
  assert.equal(undoEditorHistory(branched).snapshot.content, "One\nTwo");
});

test("clamps selections and keeps history bounded", () => {
  let history = createEditorHistory("abc");
  history = pushEditorHistory(
    history,
    { content: "ab", selectionStart: 99, selectionEnd: -4 },
    { now: 1000 },
  );
  assert.deepEqual(currentEditorSnapshot(history), {
    content: "ab",
    selectionStart: 2,
    selectionEnd: 2,
  });

  history = createEditorHistory("");
  for (let index = 0; index < EDITOR_HISTORY_LIMIT + 25; index += 1) {
    history = pushEditorHistory(history, snapshot(`line ${index}`), {
      now: 1000 + index,
    });
    history.entries.at(-1).coalesceKey = "";
  }
  assert.equal(history.entries.length, EDITOR_HISTORY_LIMIT);
  assert.equal(history.entries[0].content, "line 25");
  assert.equal(currentEditorSnapshot(history).content, `line ${EDITOR_HISTORY_LIMIT + 24}`);
});
