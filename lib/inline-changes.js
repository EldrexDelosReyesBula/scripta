import { diffWords } from "diff";
import { getLineIndexAtOffset } from "./markdown-editing.js";

const MAX_MATCHED_REVISIONS = 80;

export function wordCount(text) {
  return String(text ?? "")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

export function normalizeBlock(text) {
  return String(text ?? "").replace(/\r\n?/g, "\n").trim();
}

// Keep embedded image payloads out of word diffs and change cards.
export function compactDiffText(text) {
  return String(text ?? "").replace(
    /data:(image\/[a-z0-9.+-]+);base64,[a-z0-9+/=]+/gi,
    (_, mime) => `data:${mime};base64,…`,
  );
}

// Split Markdown into top-level blocks with 1-based line ranges.
export function splitMarkdownBlocks(content) {
  const lines = String(content ?? "").replace(/\r\n?/g, "\n").split("\n");
  const blocks = [];
  let current = null;
  let fence = null;

  const flush = () => {
    if (!current) return;
    const text = current.lines.join("\n").trim();
    if (text) {
      blocks.push({
        startLine: current.startLine,
        endLine: current.endLine,
        text,
        key: normalizeBlock(text),
      });
    }
    current = null;
  };

  const pushLine = (line, lineNumber) => {
    if (!current) current = { startLine: lineNumber, endLine: lineNumber, lines: [] };
    current.lines.push(line);
    current.endLine = lineNumber;
  };

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const lineNumber = index + 1;
    const fenceMatch = line.match(/^\s{0,3}(`{3,}|~{3,})/);

    if (fence) {
      pushLine(line, lineNumber);
      if (
        fenceMatch &&
        fenceMatch[1][0] === fence[0] &&
        fenceMatch[1].length >= fence.length &&
        line.trim().replace(/[`~]+$/, "") === ""
      ) {
        fence = null;
        flush();
      }
      continue;
    }

    if (!line.trim()) {
      flush();
      continue;
    }

    if (fenceMatch) {
      flush();
      pushLine(line, lineNumber);
      fence = fenceMatch[1];
      continue;
    }

    const isHeading = /^\s{0,3}#{1,6}\s/.test(line);
    if (isHeading) flush();
    pushLine(line, lineNumber);
    if (isHeading) flush();
  }

  flush();
  return blocks;
}

function tokenBag(text) {
  const bag = new Map();
  const words =
    compactDiffText(text).toLowerCase().match(/[\p{L}\p{N}_'-]+/gu) || [];
  for (const word of words) bag.set(word, (bag.get(word) || 0) + 1);
  return { bag, size: words.length };
}

function similarity(leftText, rightText) {
  const left = tokenBag(leftText);
  const right = tokenBag(rightText);
  if (!left.size || !right.size) return 0;
  let overlap = 0;
  for (const [word, count] of left.bag) {
    overlap += Math.min(count, right.bag.get(word) || 0);
  }
  return (2 * overlap) / (left.size + right.size);
}

function findPreviousBlock(blocks, target, index) {
  if (!blocks.length) return null;
  let best = null;
  let bestScore = -1;
  for (const block of blocks) {
    const score = similarity(block.text, target.text);
    if (score > bestScore) {
      best = block;
      bestScore = score;
    }
  }
  if (index >= blocks.length) {
    // Appended blocks count as new unless they resemble an old block.
    return bestScore >= 0.4 ? best : null;
  }
  if (bestScore > 0.12) return best;
  return blocks[index] || null;
}

export function wordDiff(oldText, newText) {
  let addedWords = 0;
  let removedWords = 0;
  const tokens = diffWords(
    compactDiffText(oldText),
    compactDiffText(newText),
  ).map((part) => {
    const value = part.value;
    const words = wordCount(value);
    const added = Boolean(part.added && words);
    const removed = Boolean(part.removed && words);
    if (added) addedWords += words;
    if (removed) removedWords += words;
    return { value, added, removed };
  });
  return { tokens, addedWords, removedWords };
}

export function relativeTimeLabel(value, now = Date.now()) {
  if (!value) return "";
  const time = new Date(value).getTime();
  if (!Number.isFinite(time)) return "";
  const ms = Math.max(0, now - time);
  if (ms < 45_000) return "just now";
  if (ms < 3_600_000) return `${Math.max(1, Math.round(ms / 60_000))}m ago`;
  if (ms < 86_400_000) return `${Math.max(1, Math.round(ms / 3_600_000))}h ago`;
  if (ms < 172_800_000) return "yesterday";
  return new Date(value).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function snapshotRevision(revision) {
  const blocks = splitMarkdownBlocks(revision.content);
  return {
    id: revision.id,
    content: revision.content ?? "",
    createdAt: revision.createdAt,
    blocks,
    keys: new Set(blocks.map((block) => block.key)),
  };
}

// Annotate each block with when it last changed and its word diff.
// Revisions are expected newest-first.
export function computeInlineChanges(content, revisions = [], options = {}) {
  const currentContent = String(content ?? "");
  const now = options.now ?? Date.now();
  const snapshots = revisions
    .filter(
      (revision) =>
        revision &&
        typeof revision.content === "string" &&
        // A blank revision (such as the one created with a brand-new draft)
        // is not a previous block to compare against. The first real content
        // should count as original rather than added.
        revision.content.trim() !== "",
    )
    .slice()
    .sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")))
    .slice(0, options.maxRevisions ?? MAX_MATCHED_REVISIONS)
    .map(snapshotRevision);

  const newest = snapshots[0] || null;
  const currentBlocks = splitMarkdownBlocks(currentContent);

  const annotations = currentBlocks.map((block, index) => {
    const base = {
      index,
      startLine: block.startLine,
      endLine: block.endLine,
      key: block.key,
      text: block.text,
    };

    const existsInNewest = Boolean(newest && newest.keys.has(block.key));

    if (!existsInNewest) {
      const previous = newest ? findPreviousBlock(newest.blocks, block, index) : null;
      const oldText = previous?.text || "";
      const { tokens, addedWords, removedWords } = wordDiff(oldText, block.text);
      return {
        ...base,
        status: oldText ? "unsaved-edited" : "unsaved-added",
        changedAt: null,
        timeLabel: previous ? relativeTimeLabel(newest.updatedAt || newest.createdAt, now) : "",
        oldText,
        tokens,
        addedWords,
        removedWords,
        unsaved: true,
      };
    }

    // Walk back through revisions while this block stays unchanged.
    let oldestSameIndex = 0;
    while (
      oldestSameIndex + 1 < snapshots.length &&
      snapshots[oldestSameIndex + 1].keys.has(block.key)
    ) {
      oldestSameIndex += 1;
    }
    const oldestSame = snapshots[oldestSameIndex];
    const previousSnapshot = snapshots[oldestSameIndex + 1] || null;

    if (!previousSnapshot) {
      return {
        ...base,
        status: "original",
        changedAt: oldestSame.createdAt,
        timeLabel: relativeTimeLabel(oldestSame.createdAt, now),
        oldText: "",
        tokens: [{ value: block.text, added: false, removed: false }],
        addedWords: 0,
        removedWords: 0,
        unsaved: false,
      };
    }

    const previous = findPreviousBlock(previousSnapshot.blocks, block, index);
    const oldText = previous?.text || "";
    const { tokens, addedWords, removedWords } = wordDiff(oldText, block.text);
    return {
      ...base,
      status: oldText ? "edited" : "added",
      changedAt: oldestSame.createdAt,
      timeLabel: relativeTimeLabel(oldestSame.createdAt, now),
      oldText,
      tokens,
      addedWords,
      removedWords,
      unsaved: false,
    };
  });

  return annotations;
}

export function findAnnotationAtLine(annotations = [], line) {
  if (!line) return null;
  return (
    annotations.find(
      (annotation) => annotation.startLine <= line && line <= annotation.endLine,
    ) || null
  );
}

export function findAnnotationAtOffset(content, annotations = [], offset = 0) {
  return findAnnotationAtLine(annotations, getLineIndexAtOffset(content, offset));
}

// Character range in the Markdown source covered by a block annotation.
export function getAnnotationRange(content, annotation) {
  const value = String(content ?? "");
  const offsets = [0];
  for (let index = 0; index < value.length; index += 1) {
    if (value.charCodeAt(index) === 10) offsets.push(index + 1);
  }
  const startLine = Math.max(1, Number(annotation?.startLine) || 1);
  const endLine = Math.max(startLine, Number(annotation?.endLine) || startLine);
  const start = offsets[Math.min(startLine - 1, offsets.length - 1)] ?? 0;
  const nextLineStart = offsets[endLine];
  const end =
    nextLineStart === undefined
      ? value.length
      : Math.max(start, nextLineStart - 1);
  return { start, end };
}

// Split source into plain text and annotated segments for the editor backdrop.
export function buildEditorChangeSegments(content, annotations = []) {
  const value = String(content ?? "");
  const items = annotations
    .map((annotation) => ({
      annotation,
      ...getAnnotationRange(value, annotation),
    }))
    .filter((item) => item.end > item.start)
    .sort((a, b) => a.start - b.start || a.end - b.end);

  const segments = [];
  let cursor = 0;
  for (const item of items) {
    const start = Math.max(item.start, cursor);
    if (start > cursor) {
      segments.push({ type: "text", text: value.slice(cursor, start) });
    }
    if (item.end > start) {
      segments.push({
        type: "annotation",
        annotation: item.annotation,
        index: item.annotation.index,
        text: value.slice(start, item.end),
      });
    }
    cursor = Math.max(cursor, item.end);
  }
  if (cursor < value.length) {
    segments.push({ type: "text", text: value.slice(cursor) });
  }
  return segments;
}

export function statusLabel(annotation) {
  if (!annotation) return "";
  switch (annotation.status) {
    case "original":
      return "First saved version";
    case "added":
      return "Added";
    case "edited":
      return "Edited";
    case "unsaved-edited":
      return "Unsaved edit";
    case "unsaved-added":
      return "New unsaved block";
    default:
      return "Changed";
  }
}
