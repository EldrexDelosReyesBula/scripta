import assert from "node:assert/strict";
import { test } from "node:test";
import {
  SC_BACKUP_MAGIC,
  backupFilename,
  createBackupSnapshot,
  isScBackup,
  parseBackupFile,
  parseScBackup,
  serializeScBackup,
} from "../lib/backup.js";

const input = {
  documents: [
    {
      id: "doc-1",
      title: "Draft one",
      content: "# Hello\n\n![Local](data:image/png;base64,AAAA)",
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
  ],
  revisions: [
    { id: "rev-1", documentId: "doc-1", content: "# Hello", createdAt: "2026-12-20T10:00:00.000Z" },
    { id: "rev-2", documentId: "doc-2", content: "old", createdAt: "2026-12-19T10:00:00.000Z" },
  ],
  preferences: { theme: "dark", fontSize: 22, inlineChanges: false, readingSpacing: true },
  exportedAt: "2026-12-22T00:00:00.000Z",
};

test("serializes and parses the standard .sc container", async () => {
  const serialized = await serializeScBackup(input);
  assert.equal(isScBackup(serialized), true);
  assert.match(serialized, new RegExp(`^${SC_BACKUP_MAGIC}\\n(gzip|raw)\\n`));
  const parsed = await parseScBackup(serialized);
  const expected = createBackupSnapshot(input);
  assert.deepEqual(parsed, expected);
  assert.equal(parsed.documents[1].deletedAt, "2026-12-20T10:00:00.000Z");
  assert.equal(parsed.preferences.theme, "dark");
  assert.equal(parsed.preferences.readingSpacing, true);
});

test("supports raw .sc containers when compression is disabled", async () => {
  const serialized = await serializeScBackup(input, { compress: false });
  assert.match(serialized, new RegExp(`^${SC_BACKUP_MAGIC}\\nraw\\n`));
  const parsed = await parseScBackup(serialized);
  assert.equal(parsed.documents.length, 2);
  assert.equal(parsed.revisions.length, 2);
});

test("detects .sc containers with BOM, leading whitespace, or CRLF lines", async () => {
  const serialized = await serializeScBackup(input, { compress: false });
  const crlf = `\uFEFF  \r\n${serialized.replace(/\n/g, "\r\n")}`;
  assert.equal(isScBackup(crlf), true);
  const result = await parseBackupFile(crlf);
  assert.equal(result.format, "sc");
  assert.equal(result.snapshot.documents.length, 2);
});

test("rejects damaged .sc containers and bad headers", async () => {
  const serialized = await serializeScBackup(input, { compress: false });
  const lines = serialized.split("\n");
  lines[3] = lines[3].slice(0, -4) + "AAAA";
  await assert.rejects(() => parseScBackup(lines.join("\n")), /damaged or incomplete/);
  await assert.rejects(() => parseScBackup("SCRIPTASC1\nraw\nbad\n"), /damaged or incomplete/);
  await assert.rejects(() => parseScBackup("not a backup"), /not a Scripta backup/);
});

test("parseBackupFile detects .sc and JSON backups", async () => {
  const sc = await serializeScBackup(input);
  const scResult = await parseBackupFile(sc);
  assert.equal(scResult.format, "sc");
  assert.equal(scResult.snapshot.documents.length, 2);

  const json = JSON.stringify(createBackupSnapshot(input));
  const jsonResult = await parseBackupFile(json);
  assert.equal(jsonResult.format, "json");
  assert.equal(jsonResult.snapshot.documents.length, 2);
});

test("names .sc as the standard backup extension and .json for integrations", () => {
  const date = new Date("2026-12-22T00:00:00.000Z");
  assert.equal(backupFilename(date), "scripta-backup-2026-12-22.sc");
  assert.equal(backupFilename(date, "json"), "scripta-backup-2026-12-22.json");
});
