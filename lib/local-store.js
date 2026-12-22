const DATABASE_NAME = "scripta-local";
const DATABASE_VERSION = 1;
const DOCUMENTS = "documents";
const REVISIONS = "revisions";

let databasePromise;

function openDatabase() {
  if (typeof indexedDB === "undefined") {
    return Promise.reject(new Error("IndexedDB is not available in this browser."));
  }
  if (databasePromise) return databasePromise;
  databasePromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(DOCUMENTS)) {
        db.createObjectStore(DOCUMENTS, { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains(REVISIONS)) {
        const revisions = db.createObjectStore(REVISIONS, { keyPath: "id" });
        revisions.createIndex("documentId", "documentId", { unique: false });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => {
      databasePromise = null;
      reject(request.error || new Error("Could not open local writing storage."));
    };
    request.onblocked = () => {
      databasePromise = null;
      reject(new Error("Close other Scripta tabs to open local storage."));
    };
  });
  return databasePromise;
}

function requestResult(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Local storage request failed."));
  });
}

function transactionDone(transaction) {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error || new Error("Local storage transaction failed."));
    transaction.onabort = () => reject(transaction.error || new Error("Local storage transaction was aborted."));
  });
}

export async function listDocuments() {
  const db = await openDatabase();
  const result = await requestResult(db.transaction(DOCUMENTS).objectStore(DOCUMENTS).getAll());
  return result
    .filter((document) => !document.deletedAt)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function listTrashedDocuments() {
  const db = await openDatabase();
  const result = await requestResult(db.transaction(DOCUMENTS).objectStore(DOCUMENTS).getAll());
  return result
    .filter((document) => document.deletedAt)
    .sort((a, b) => b.deletedAt.localeCompare(a.deletedAt));
}

export async function exportLocalData() {
  const db = await openDatabase();
  const transaction = db.transaction([DOCUMENTS, REVISIONS]);
  const documents = await requestResult(transaction.objectStore(DOCUMENTS).getAll());
  const revisions = await requestResult(transaction.objectStore(REVISIONS).getAll());
  return {
    documents: documents.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    revisions: revisions.sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
  };
}

export async function importLocalData({ documents = [], revisions = [] } = {}) {
  const db = await openDatabase();
  const transaction = db.transaction([DOCUMENTS, REVISIONS], "readwrite");
  const documentStore = transaction.objectStore(DOCUMENTS);
  const revisionStore = transaction.objectStore(REVISIONS);
  for (const document of documents) documentStore.put(document);
  for (const revision of revisions) revisionStore.put(revision);
  await transactionDone(transaction);
  return { documents: documents.length, revisions: revisions.length };
}

export async function getDocument(id) {
  const db = await openDatabase();
  return requestResult(db.transaction(DOCUMENTS).objectStore(DOCUMENTS).get(id));
}

export async function getRevisions(documentId) {
  const db = await openDatabase();
  const result = await requestResult(
    db.transaction(REVISIONS).objectStore(REVISIONS).index("documentId").getAll(documentId),
  );
  return result.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createDocument(title, content = "") {
  const db = await openDatabase();
  const now = new Date().toISOString();
  const doc = {
    id: crypto.randomUUID(),
    title: title || "Untitled",
    content,
    createdAt: now,
    updatedAt: now,
  };
  const revision = {
    id: crypto.randomUUID(),
    documentId: doc.id,
    content,
    createdAt: now,
  };
  const transaction = db.transaction([DOCUMENTS, REVISIONS], "readwrite");
  transaction.objectStore(DOCUMENTS).add(doc);
  transaction.objectStore(REVISIONS).add(revision);
  await transactionDone(transaction);
  return doc;
}

export async function saveDocument(id, content, title) {
  const db = await openDatabase();
  const transaction = db.transaction([DOCUMENTS, REVISIONS], "readwrite");
  const documents = transaction.objectStore(DOCUMENTS);
  const current = await requestResult(documents.get(id));
  if (!current) {
    transaction.abort();
    throw new Error("The document no longer exists.");
  }
  if (current.deletedAt) {
    transaction.abort();
    throw new Error("The document is in Trash and cannot be edited.");
  }
  const now = new Date().toISOString();
  const updated = {
    ...current,
    content,
    title: title === undefined ? current.title : title || "Untitled",
    updatedAt: now,
  };
  documents.put(updated);
  if (content !== current.content) {
    transaction.objectStore(REVISIONS).add({
      id: crypto.randomUUID(),
      documentId: id,
      content,
      createdAt: now,
    });
  }
  await transactionDone(transaction);
  return updated;
}

export async function moveDocumentToTrash(id) {
  const db = await openDatabase();
  const transaction = db.transaction(DOCUMENTS, "readwrite");
  const documents = transaction.objectStore(DOCUMENTS);
  const current = await requestResult(documents.get(id));
  if (!current) {
    transaction.abort();
    throw new Error("The document no longer exists.");
  }
  if (current.deletedAt) {
    transaction.abort();
    throw new Error("The document is already in Trash.");
  }
  const updated = { ...current, deletedAt: new Date().toISOString() };
  documents.put(updated);
  await transactionDone(transaction);
  return updated;
}

export async function restoreDocument(id) {
  const db = await openDatabase();
  const transaction = db.transaction(DOCUMENTS, "readwrite");
  const documents = transaction.objectStore(DOCUMENTS);
  const current = await requestResult(documents.get(id));
  if (!current) {
    transaction.abort();
    throw new Error("The document no longer exists.");
  }
  if (!current.deletedAt) {
    transaction.abort();
    throw new Error("The document is not in Trash.");
  }
  const { deletedAt, ...restored } = current;
  const updated = { ...restored, updatedAt: new Date().toISOString() };
  documents.put(updated);
  await transactionDone(transaction);
  return updated;
}

export async function permanentlyDeleteDocument(id) {
  const db = await openDatabase();
  const transaction = db.transaction([DOCUMENTS, REVISIONS], "readwrite");
  const documents = transaction.objectStore(DOCUMENTS);
  const current = await requestResult(documents.get(id));
  if (!current) {
    transaction.abort();
    throw new Error("The document no longer exists.");
  }
  if (!current.deletedAt) {
    transaction.abort();
    throw new Error("Only documents in Trash can be permanently deleted.");
  }

  documents.delete(id);
  const revisionCursor = transaction
    .objectStore(REVISIONS)
    .index("documentId")
    .openCursor(IDBKeyRange.only(id));
  revisionCursor.onsuccess = () => {
    const cursor = revisionCursor.result;
    if (!cursor) return;
    cursor.delete();
    cursor.continue();
  };
  await transactionDone(transaction);
}
