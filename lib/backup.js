import { normalizePreferences } from "./preferences.js";

export const BACKUP_FORMAT = "scripta-backup";
export const BACKUP_VERSION = 1;

function isObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function isValidDateString(value) {
  return typeof value === "string" && value.trim() !== "" && !Number.isNaN(Date.parse(value));
}

function normalizedTimestamp(value, fallback) {
  return isValidDateString(value) ? value : fallback;
}

function cleanDocument(document, now) {
  if (!isObject(document) || typeof document.id !== "string" || !document.id.trim()) {
    return null;
  }
  const createdAt = normalizedTimestamp(document.createdAt, now);
  const updatedAt = normalizedTimestamp(document.updatedAt, createdAt);
  const cleaned = {
    id: document.id,
    title: typeof document.title === "string" && document.title.trim()
      ? document.title
      : "Untitled",
    content: typeof document.content === "string" ? document.content : "",
    createdAt,
    updatedAt,
  };
  if (isValidDateString(document.deletedAt)) cleaned.deletedAt = document.deletedAt;
  return cleaned;
}

function cleanRevision(revision, now) {
  if (
    !isObject(revision) ||
    typeof revision.id !== "string" ||
    !revision.id.trim() ||
    typeof revision.documentId !== "string" ||
    !revision.documentId.trim()
  ) {
    return null;
  }
  return {
    id: revision.id,
    documentId: revision.documentId,
    content: typeof revision.content === "string" ? revision.content : "",
    createdAt: normalizedTimestamp(revision.createdAt, now),
  };
}

function dedupeById(items) {
  const map = new Map();
  for (const item of items) {
    if (item) map.set(item.id, item);
  }
  return Array.from(map.values());
}

export function createBackupSnapshot({
  documents = [],
  revisions = [],
  preferences = {},
  exportedAt = new Date().toISOString(),
} = {}) {
  const now = normalizedTimestamp(exportedAt, new Date().toISOString());
  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt: now,
    app: { name: "Scripta" },
    preferences: normalizePreferences(preferences),
    documents: dedupeById(
      (Array.isArray(documents) ? documents : []).map((document) => cleanDocument(document, now)),
    ),
    revisions: dedupeById(
      (Array.isArray(revisions) ? revisions : []).map((revision) => cleanRevision(revision, now)),
    ),
  };
}

export function serializeBackup(input, { pretty = true } = {}) {
  return JSON.stringify(createBackupSnapshot(input), null, pretty ? 2 : 0);
}

export function parseBackup(input) {
  let data;
  try {
    data = JSON.parse(String(input ?? ""));
  } catch {
    throw new Error("This file is not valid JSON.");
  }
  if (!isObject(data) || data.format !== BACKUP_FORMAT) {
    throw new Error("This file is not a Scripta backup.");
  }
  if (data.version !== BACKUP_VERSION) {
    throw new Error("This backup version is not supported by this copy of Scripta.");
  }
  if (!Array.isArray(data.documents) || !Array.isArray(data.revisions)) {
    throw new Error("This backup is missing its documents or history.");
  }

  const now = new Date().toISOString();
  const documents = dedupeById(
    data.documents.map((document) => cleanDocument(document, now)),
  );
  const documentIds = new Set(documents.map((document) => document.id));
  const revisions = dedupeById(
    data.revisions
      .map((revision) => cleanRevision(revision, now))
      .filter((revision) => revision && documentIds.has(revision.documentId)),
  );

  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt: isValidDateString(data.exportedAt) ? data.exportedAt : now,
    preferences: normalizePreferences(data.preferences),
    documents,
    revisions,
  };
}

export function backupFilename(date = new Date()) {
  const stamp = date.toISOString().slice(0, 10);
  return `scripta-backup-${stamp}.json`;
}

export function describeBackup(snapshot) {
  const documents = Array.isArray(snapshot?.documents) ? snapshot.documents : [];
  const revisions = Array.isArray(snapshot?.revisions) ? snapshot.revisions : [];
  const active = documents.filter((document) => !document.deletedAt).length;
  const trashed = documents.length - active;
  const parts = [
    `${active} ${active === 1 ? "draft" : "drafts"}`,
    `${revisions.length} ${revisions.length === 1 ? "saved version" : "saved versions"}`,
  ];
  if (trashed) parts.push(`${trashed} in Trash`);
  return parts.join(", ");
}
