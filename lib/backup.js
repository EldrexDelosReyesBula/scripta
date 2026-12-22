import { normalizePreferences } from "./preferences.js";

export const BACKUP_FORMAT = "scripta-backup";
export const BACKUP_VERSION = 1;
export const SC_BACKUP_MAGIC = "SCRIPTASC1";
export const BACKUP_EXTENSIONS = ["sc", "json"];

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

function parseSnapshotData(data) {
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
    app: { name: "Scripta" },
    preferences: normalizePreferences(data.preferences),
    documents,
    revisions,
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
  return parseSnapshotData(data);
}

function normalizeScText(input) {
  return String(input ?? "").replace(/^\uFEFF/, "").trimStart();
}

function crc32Table() {
  if (crc32Table.table) return crc32Table.table;
  const table = new Uint32Array(256);
  for (let index = 0; index < 256; index += 1) {
    let value = index;
    for (let bit = 0; bit < 8; bit += 1) {
      value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
    }
    table[index] = value >>> 0;
  }
  crc32Table.table = table;
  return table;
}

export function crc32Hex(bytes) {
  const table = crc32Table();
  let crc = 0xffffffff;
  for (let index = 0; index < bytes.length; index += 1) {
    crc = table[(crc ^ bytes[index]) & 0xff] ^ (crc >>> 8);
  }
  return ((crc ^ 0xffffffff) >>> 0).toString(16).padStart(8, "0");
}

function bytesToBase64(bytes) {
  let binary = "";
  const chunk = 0x8000;
  for (let index = 0; index < bytes.length; index += chunk) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunk));
  }
  return btoa(binary);
}

function base64ToBytes(value) {
  const binary = atob(String(value ?? "").replace(/\s+/g, ""));
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

async function pipeBytes(bytes, transform) {
  const stream = new Blob([bytes]).stream().pipeThrough(transform);
  const buffer = await new Response(stream).arrayBuffer();
  return new Uint8Array(buffer);
}

async function gzipBytes(bytes) {
  if (typeof CompressionStream !== "function") return null;
  try {
    return await pipeBytes(bytes, new CompressionStream("gzip"));
  } catch {
    return null;
  }
}

async function gunzipBytes(bytes) {
  if (typeof DecompressionStream !== "function") {
    throw new Error("This browser cannot open a compressed Scripta backup.");
  }
  try {
    return await pipeBytes(bytes, new DecompressionStream("gzip"));
  } catch {
    throw new Error("This backup is damaged or incomplete.");
  }
}

/**
 * Serialize the standard `.sc` Scripta container. It stores the same snapshot
 * schema as the JSON format behind an ASCII header and, when the browser
 * supports CompressionStream, a gzip-compressed base64 payload so image-heavy
 * backups stay manageable.
 */
export async function serializeScBackup(input, { compress = true } = {}) {
  const snapshot = createBackupSnapshot(input);
  const json = JSON.stringify(snapshot);
  const rawBytes = new TextEncoder().encode(json);
  let encoding = "raw";
  let payloadBytes = rawBytes;
  if (compress) {
    const compressed = await gzipBytes(rawBytes);
    if (compressed) {
      encoding = "gzip";
      payloadBytes = compressed;
    }
  }
  return [
    SC_BACKUP_MAGIC,
    encoding,
    crc32Hex(rawBytes),
    bytesToBase64(payloadBytes),
  ].join("\n");
}

export function isScBackup(input) {
  return new RegExp(`^${SC_BACKUP_MAGIC}\\r?\\n`).test(normalizeScText(input));
}

export async function parseScBackup(input) {
  const text = normalizeScText(input);
  const lines = text.split(/\r?\n/);
  if (lines[0] !== SC_BACKUP_MAGIC) {
    throw new Error("This file is not a Scripta backup.");
  }
  const encoding = lines[1];
  const checksum = lines[2];
  if (!["gzip", "raw"].includes(encoding) || !/^[0-9a-f]{8}$/i.test(checksum || "")) {
    throw new Error("This backup is damaged or incomplete.");
  }
  let payloadBytes;
  try {
    payloadBytes = base64ToBytes(lines.slice(3).join(""));
  } catch {
    throw new Error("This backup is damaged or incomplete.");
  }
  let rawBytes = payloadBytes;
  if (encoding === "gzip") {
    rawBytes = await gunzipBytes(payloadBytes);
  }

  if (crc32Hex(rawBytes) !== checksum.toLowerCase()) {
    throw new Error("This backup is damaged or incomplete.");
  }

  let data;
  try {
    data = JSON.parse(new TextDecoder().decode(rawBytes));
  } catch {
    throw new Error("This backup is damaged or incomplete.");
  }
  return parseSnapshotData(data);
}

// Detect `.sc` containers by their header and fall back to the JSON format.
export async function parseBackupFile(input) {
  const normalized = normalizeScText(input);
  if (normalized.startsWith("SCRIPTASC")) {
    const snapshot = await parseScBackup(normalized);
    return { format: "sc", snapshot };
  }
  const snapshot = parseBackup(input);
  return { format: "json", snapshot };
}

export function backupFilename(date = new Date(), format = "sc") {
  const stamp = date.toISOString().slice(0, 10);
  const extension = format === "json" ? "json" : "sc";
  return `scripta-backup-${stamp}.${extension}`;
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
