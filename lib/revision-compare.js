import { diffLines } from "diff";
import { computeInlineChanges, wordDiff } from "./inline-changes.js";

export function fullDateLabel(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString(undefined, {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function countChangedLines(parts, key) {
  let total = 0;
  for (const part of parts) {
    if (!part[key]) continue;
    const count =
      typeof part.count === "number"
        ? part.count
        : part.value.replace(/\n$/, "").split("\n").length;
    total += count;
  }
  return total;
}

// Compare a saved revision against the current draft, highlighting changed blocks.
export function compareRevisionToCurrent(revision, currentContent = "") {
  const oldText = String(revision?.content ?? "");
  const newText = String(currentContent ?? "");
  const changed = oldText !== newText;
  const { tokens, addedWords, removedWords } = wordDiff(oldText, newText);
  const lineParts = changed ? diffLines(oldText, newText) : [];
  const addedLines = countChangedLines(lineParts, "added");
  const removedLines = countChangedLines(lineParts, "removed");

  const oldRevision = {
    id: revision?.id || "saved-version",
    content: oldText,
    createdAt: revision?.createdAt || new Date(0).toISOString(),
  };
  const currentRevision = {
    id: "__current_draft__",
    content: newText,
    createdAt: new Date().toISOString(),
  };

  const currentChanges = changed
    ? computeInlineChanges(newText, [oldRevision]).filter(
        (annotation) => annotation.status !== "original",
      )
    : [];
  const revisionChanges = changed
    ? computeInlineChanges(oldText, [currentRevision]).filter(
        (annotation) => annotation.status !== "original",
      )
    : [];

  return {
    changed,
    tokens,
    addedWords,
    removedWords,
    addedLines,
    removedLines,
    currentChanges,
    revisionChanges,
  };
}
