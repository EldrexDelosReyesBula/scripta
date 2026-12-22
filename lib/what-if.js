import { wordDiff } from "./inline-changes.js";

// A what-if session keeps an untouched baseline next to an experimental draft.
export function createWhatIfSession(baseContent = "", startedAt = Date.now()) {
  const base = String(baseContent ?? "");
  return {
    base,
    draft: base,
    startedAt,
  };
}

export function hasWhatIfChanges(session) {
  if (!session) return false;
  return String(session.draft ?? "") !== String(session.base ?? "");
}

export function summarizeWhatIf(session) {
  const base = String(session?.base ?? "");
  const draft = String(session?.draft ?? "");
  const changed = base !== draft;
  const { tokens, addedWords, removedWords } = wordDiff(base, draft);
  return {
    changed,
    addedWords,
    removedWords,
    netWords: addedWords - removedWords,
    tokens,
  };
}

// Keep the word diff readable in dialogs by trimming unchanged text around
// each change to a short context window.
function trimWordEdge(value, fromStart) {
  if (fromStart) {
    const space = value.indexOf(" ");
    return space > 0 ? value.slice(space + 1).trimStart() : value;
  }
  const space = value.lastIndexOf(" ");
  return space > 0 ? value.slice(0, space).trimEnd() : value;
}

export function focusedDiffTokens(tokens = [], edge = 64) {
  const list = Array.isArray(tokens) ? tokens : [];
  if (!list.some((token) => token.added || token.removed)) return [];
  const tidy = (value) => String(value ?? "").replace(/\s+/g, " ");
  const takeHead = (value) =>
    value.length > edge ? trimWordEdge(value.slice(0, edge + 1), false) : value;
  const takeTail = (value) =>
    value.length > edge ? trimWordEdge(value.slice(-edge - 1), true) : value;
  return list
    .map((token, index) => {
      if (token.added || token.removed) {
        const value = tidy(token.value);
        return value
          ? { value, added: Boolean(token.added), removed: Boolean(token.removed) }
          : null;
      }
      const changeBefore = list
        .slice(0, index)
        .some((item) => item.added || item.removed);
      const changeAfter = list
        .slice(index + 1)
        .some((item) => item.added || item.removed);
      if (!changeBefore && !changeAfter) return null;
      const value = tidy(token.value);
      if (!value) return null;
      if (changeBefore && changeAfter) {
        if (value.length <= edge * 2) return { value, added: false, removed: false };
        return {
          value: `${takeHead(value)} … ${takeTail(value)}`,
          added: false,
          removed: false,
        };
      }
      if (changeAfter) {
        return {
          value: value.length > edge ? `… ${takeTail(value)}` : value,
          added: false,
          removed: false,
        };
      }
      return {
        value: value.length > edge ? `${takeHead(value)} …` : value,
        added: false,
        removed: false,
      };
    })
    .filter(Boolean);
}

export function applyWhatIf(session) {
  return String(session?.draft ?? "");
}
