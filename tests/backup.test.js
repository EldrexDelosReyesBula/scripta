import assert from "node:assert/strict";
import { test } from "node:test";
import {
  BACKUP_FORMAT,
  BACKUP_VERSION,
  backupFilename,
  createBackupSnapshot,
  describeBackup,
  parseBackup,
  serializeBackup,
} from "../lib/backup.js";

const documents = [
  {
    id: "doc-1",
    title: "Draft one",
    content: "# Hello",
    createdAt: "2026-12-20T10:00:00.000Z",
    updatedAt: "2026-12-21T10:00:00.000Z",
  },
  {
    id: "doc-2",
    title: "Trashed",
    content: "old",
    createdAt: "2026-12-19T10:00:00.000Z",
    updatedAt: "2026-12-19T10:00:00.000Z",
    deletedAt: "2026-12-20T10:00:00.000Z",
  },
];

const revisions = [
  { id: "rev-1", documentId: "doc-1", content: "", createdAt: "2026-12-20T10:00:00.000Z" },
  { id: "rev-2", documentId: "doc-1", content: "# Hello", createdAt: "2026-12-21T10:00:00.000Z" },
  { id: "rev-3", documentId: "doc-2", content: "old", createdAt: "2026-12-19T10:00:00.000Z" },
];

test("round-trips documents, trash, revisions, and preferences", () => {
  const serialized = serializeBackup({
    documents,
    revisions,
    preferences: { theme: "dark", fontSize: 21, inlineChanges: false },
    exportedAt: "2026-12-22T00:00:00.000Z",
  });
  const parsed = parseBackup(serialized);
  assert.equal(parsed.format, BACKUP_FORMAT);
  assert.equal(parsed.version, BACKUP_VERSION);
  assert.equal(parsed.exportedAt, "2026-12-22T00:00:00.000Z");
  assert.equal(parsed.documents.length, 2);
  assert.equal(parsed.documents[1].deletedAt, "2026-12-20T10:00:00.000Z");
  assert.equal(parsed.revisions.length, 3);
  assert.equal(parsed.preferences.theme, "dark");
  assert.equal(parsed.preferences.fontSize, 21);
  assert.equal(parsed.preferences.inlineChanges, false);
});

test("rejects files that are not Scripta backups", () => {
  assert.throws(() => parseBackup("not json"), /not valid JSON/);
  assert.throws(() => parseBackup("{}"), /not a Scripta backup/);
  assert.throws(
    () => parseBackup(JSON.stringify({ format: BACKUP_FORMAT, version: 99, documents: [], revisions: [] })),
    /not supported/,
  );
  assert.throws(
    () => parseBackup(JSON.stringify({ format: BACKUP_FORMAT, version: BACKUP_VERSION, documents: [] })),
    /missing its documents or history/,
  );
});

test("skips malformed entries and orphaned revisions while normalizing defaults", () => {
  const parsed = parseBackup(JSON.stringify({
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt: "not a date",
    preferences: { theme: "neon", fontSize: 999 },
    documents: [
      { id: "doc-1", title: "", content: 42, updatedAt: "bad" },
      { id: "doc-1", title: "Replacement", content: "kept" },
      { title: "Missing id" },
      null,
    ],
    revisions: [
      { id: "rev-1", documentId: "doc-1", content: "kept", createdAt: "bad" },
      { id: "rev-2", documentId: "missing", content: "orphan" },
      { id: "rev-3" },
    ],
  }));
  assert.equal(parsed.documents.length, 1);
  assert.equal(parsed.documents[0].title, "Replacement");
  assert.equal(parsed.revisions.length, 1);
  assert.equal(parsed.revisions[0].documentId, "doc-1");
  assert.equal(parsed.preferences.theme, "system");
  assert.equal(parsed.preferences.fontSize, 24);
});

test("describes and names backups", () => {
  const snapshot = createBackupSnapshot({
    documents,
    revisions,
    exportedAt: "2026-12-22T00:00:00.000Z",
  });
  assert.equal(describeBackup(snapshot), "1 draft, 3 saved versions, 1 in Trash");
  assert.equal(backupFilename(new Date("2026-12-22T00:00:00.000Z")), "scripta-backup-2026-12-22.json");
});
