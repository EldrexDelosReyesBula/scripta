export const EDITOR_HISTORY_LIMIT = 200;
export const EDITOR_HISTORY_COALESCE_MS = 650;

function clampOffset(value, min, max) {
  const number = Number(value);
  if (!Number.isFinite(number)) return Math.min(Math.max(min, 0), max);
  return Math.min(Math.max(Math.floor(number), min), max);
}

function normalizeSnapshot(input) {
  if (input && typeof input === "object") {
    const content = String(input.content ?? "");
    const length = content.length;
    const selectionStart = clampOffset(input.selectionStart ?? length, 0, length);
    const selectionEnd = clampOffset(
      input.selectionEnd ?? selectionStart,
      selectionStart,
      length,
    );
    return { content, selectionStart, selectionEnd };
  }
  const content = String(input ?? "");
  return {
    content,
    selectionStart: content.length,
    selectionEnd: content.length,
  };
}

export function createEditorHistory(initial = "") {
  const snapshot = normalizeSnapshot(initial);
  return {
    entries: [{ ...snapshot, coalesceKey: "", at: 0 }],
    index: 0,
  };
}

export function canUndoEditorHistory(history) {
  return Boolean(history && history.index > 0);
}

export function canRedoEditorHistory(history) {
  return Boolean(
    history && history.index >= 0 && history.index < history.entries.length - 1,
  );
}

export function currentEditorSnapshot(history) {
  if (!history?.entries?.length) return null;
  const entry = history.entries[history.index] || history.entries[0];
  return {
    content: entry.content,
    selectionStart: entry.selectionStart,
    selectionEnd: entry.selectionEnd,
  };
}

// Record a content state. Typing can coalesce with the previous entry so one
// undo removes a burst of keystrokes, while toolbar/image edits stay discrete.
export function pushEditorHistory(history, input, options = {}) {
  const base = history?.entries?.length ? history : createEditorHistory("");
  const snapshot = normalizeSnapshot(input);
  const now = Number.isFinite(options.now) ? options.now : Date.now();
  const windowMs = Number.isFinite(options.windowMs)
    ? options.windowMs
    : EDITOR_HISTORY_COALESCE_MS;
  const coalesceKey = options.coalesce ? String(options.coalesceKey || "edit") : "";
  const entries = base.entries.slice();
  const current = entries[base.index];

  if (
    current &&
    current.content === snapshot.content &&
    current.selectionStart === snapshot.selectionStart &&
    current.selectionEnd === snapshot.selectionEnd
  ) {
    return base;
  }

  const canCoalesce =
    coalesceKey &&
    base.index === entries.length - 1 &&
    current?.coalesceKey === coalesceKey &&
    now - current.at <= windowMs;

  if (canCoalesce) {
    entries[entries.length - 1] = { ...snapshot, coalesceKey, at: now };
    return { ...base, entries, index: entries.length - 1 };
  }

  // A new edit after undo discards the redo branch.
  const kept = entries.slice(0, base.index + 1);
  kept.push({ ...snapshot, coalesceKey, at: now });
  while (kept.length > EDITOR_HISTORY_LIMIT) kept.shift();
  return { entries: kept, index: kept.length - 1 };
}

export function undoEditorHistory(history) {
  if (!canUndoEditorHistory(history)) return null;
  const index = history.index - 1;
  const snapshot = normalizeSnapshot(history.entries[index]);
  return {
    history: { ...history, index },
    snapshot,
  };
}

export function redoEditorHistory(history) {
  if (!canRedoEditorHistory(history)) return null;
  const index = history.index + 1;
  const snapshot = normalizeSnapshot(history.entries[index]);
  return {
    history: { ...history, index },
    snapshot,
  };
}
