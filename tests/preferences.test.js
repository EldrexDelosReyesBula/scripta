import assert from "node:assert/strict";
import { test } from "node:test";
import {
  DEFAULT_PREFERENCES,
  normalizePreferences,
} from "../lib/preferences.js";

test("inline change notes default to on", () => {
  assert.equal(DEFAULT_PREFERENCES.inlineChanges, true);
  assert.equal(normalizePreferences().inlineChanges, true);
  assert.equal(normalizePreferences({ theme: "dark" }).theme, "dark");
});

test("keeps a saved inline change preference including off", () => {
  const normalized = normalizePreferences({
    inlineChanges: false,
    highContrast: true,
    theme: "sepia",
    fontSize: 500,
  });
  assert.equal(normalized.inlineChanges, false);
  assert.equal(normalized.highContrast, true);
  assert.equal(normalized.theme, "system");
  assert.equal(normalized.fontSize, 24);
});

test("migrates the older standalone inline changes flag unless a new choice exists", () => {
  assert.equal(normalizePreferences({}, "false").inlineChanges, false);
  assert.equal(normalizePreferences({}, false).inlineChanges, false);
  assert.equal(normalizePreferences({}, "true").inlineChanges, true);
  assert.equal(
    normalizePreferences({ inlineChanges: true }, "false").inlineChanges,
    true,
  );
});
