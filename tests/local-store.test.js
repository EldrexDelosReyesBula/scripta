import "fake-indexeddb/auto";
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  createDocument,
  getDocument,
  getRevisions,
  listDocuments,
  listTrashedDocuments,
  moveDocumentToTrash,
  permanentlyDeleteDocument,
  restoreDocument,
  saveDocument,
} from "../lib/local-store.js";

test("saves each changed draft as a recoverable revision without duplicating unchanged text", async () => {
  const document = await createDocument("First draft", "The first line.");

  await saveDocument(document.id, "The first line.\nA new thought.");
  await saveDocument(document.id, "The first line.\nA new thought.", "Renamed draft");

  const revisions = await getRevisions(document.id);
  const savedDocument = await getDocument(document.id);

  assert.equal(revisions.length, 2);
  assert.equal(revisions[0].content, "The first line.\nA new thought.");
  assert.equal(revisions[1].content, "The first line.");
  assert.equal(savedDocument.title, "Renamed draft");
  assert.equal(savedDocument.content, revisions[0].content);
});

test("moves a draft to Trash without losing its contents or revisions", async () => {
  const document = await createDocument("Keep this draft", "A paragraph worth keeping.");
  await saveDocument(document.id, "A paragraph worth keeping.\nAnother line.");
  const revisionsBeforeTrash = await getRevisions(document.id);

  const trashed = await moveDocumentToTrash(document.id);

  assert.ok(trashed.deletedAt);
  assert.equal((await listDocuments()).some((item) => item.id === document.id), false);
  assert.equal((await listTrashedDocuments()).some((item) => item.id === document.id), true);
  assert.equal((await getDocument(document.id)).content, "A paragraph worth keeping.\nAnother line.");
  assert.equal((await getRevisions(document.id)).length, revisionsBeforeTrash.length);
  await assert.rejects(saveDocument(document.id, "Overwritten"), /in Trash/);

  const restored = await restoreDocument(document.id);
  assert.equal(restored.deletedAt, undefined);
  assert.equal((await listDocuments()).some((item) => item.id === document.id), true);
  assert.equal((await listTrashedDocuments()).some((item) => item.id === document.id), false);
  assert.equal((await getRevisions(document.id)).length, revisionsBeforeTrash.length);
});

test("permanently deletes only trashed drafts and their revision history", async () => {
  const document = await createDocument("Delete after review", "This can be removed.");
  await saveDocument(document.id, "A second version.");

  await assert.rejects(permanentlyDeleteDocument(document.id), /Only documents in Trash/);
  await moveDocumentToTrash(document.id);
  await permanentlyDeleteDocument(document.id);

  assert.equal(await getDocument(document.id), undefined);
  assert.deepEqual(await getRevisions(document.id), []);
  assert.equal((await listTrashedDocuments()).some((item) => item.id === document.id), false);
});
