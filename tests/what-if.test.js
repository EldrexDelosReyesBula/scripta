import assert from "node:assert/strict";
import { test } from "node:test";
import {
  applyWhatIf,
  createWhatIfSession,
  focusedDiffTokens,
  hasWhatIfChanges,
  summarizeWhatIf,
} from "../lib/what-if.js";

test("creates an untouched what-if draft copied from the current content", () => {
  const session = createWhatIfSession("First draft", 1234);
  assert.equal(session.base, "First draft");
  assert.equal(session.draft, "First draft");
  assert.equal(session.startedAt, 1234);
  assert.equal(hasWhatIfChanges(session), false);
  assert.equal(applyWhatIf(session), "First draft");
});

test("summarizes word additions and removals in a what-if draft", () => {
  const session = {
    base: "The quiet editor keeps every draft local.",
    draft: "The calm local editor keeps every draft and version on this device.",
  };
  const summary = summarizeWhatIf(session);
  assert.equal(hasWhatIfChanges(session), true);
  assert.equal(summary.changed, true);
  assert.ok(summary.addedWords > 0);
  assert.ok(summary.removedWords > 0);
  assert.ok(summary.tokens.some((token) => token.added));
  assert.ok(summary.tokens.some((token) => token.removed));
});

test("treats whitespace-only and formatting edits as changed without word churn", () => {
  const session = {
    base: "Line one\nLine two",
    draft: "Line one\n\nLine two",
  };
  const summary = summarizeWhatIf(session);
  assert.equal(summary.changed, true);
  assert.equal(summary.addedWords, 0);
  assert.equal(summary.removedWords, 0);
});

test("shows changed words with a short excerpt of unchanged context", () => {
  const longBase = `${"alpha beta gamma delta ".repeat(10)}tail of the draft.`;
  const session = {
    base: longBase,
    draft: `${longBase} Added experiment.`,
  };
  const summary = summarizeWhatIf(session);
  const focused = focusedDiffTokens(summary.tokens, 24);
  assert.ok(focused.length <= 3);
  assert.ok(focused.some((token) => token.added && token.value.includes("Added experiment.")));
  const context = focused.find((token) => !token.added && !token.removed);
  assert.ok(context);
  assert.ok(context.value.startsWith("…"));
  assert.ok(context.value.length < 40);
  assert.deepEqual(focusedDiffTokens(summarizeWhatIf({
    base: "Same draft",
    draft: "Same draft",
  }).tokens), []);
});
