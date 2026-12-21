import assert from "node:assert/strict";
import { test } from "node:test";
import {
  createHtmlExport,
  createMarkdownExport,
  createWordExport,
  markdownBodyWithoutDuplicateTitle,
  safeFilename,
} from "../lib/exports.js";

test("creates a standalone HTML document and escapes its title", () => {
  const html = createHtmlExport("<A draft>", "<p>Formatted writing</p>");

  assert.match(html, /^<!doctype html>/);
  assert.match(html, /<title>&lt;A draft&gt;<\/title>/);
  assert.match(html, /<main><p>Formatted writing<\/p><\/main>/);
  assert.match(html, /<meta name="viewport"/);
});

test("creates a Word-compatible document and escapes its title", () => {
  const word = createWordExport("Draft & notes", "<p>Formatted writing</p>");

  assert.match(word, /xmlns:w="urn:schemas-microsoft-com:office:word"/);
  assert.match(word, /<title>Draft &amp; notes<\/title>/);
  assert.match(word, /<meta name="ProgId" content="Word.Document">/);
  assert.match(word, /<main><p>Formatted writing<\/p><\/main>/);
});

test("keeps the document title in Markdown exports without duplicating an existing title heading", () => {
  assert.equal(createMarkdownExport("A title", "Body text"), "# A title\n\nBody text");
  assert.equal(createMarkdownExport("A title", "# A title\n\nBody text"), "# A title\n\nBody text");
});

test("removes a duplicate top-level heading from the rendered export body only", () => {
  assert.equal(markdownBodyWithoutDuplicateTitle("A title", "# A title\n\nBody text"), "Body text");
  assert.equal(markdownBodyWithoutDuplicateTitle("A title", "# Other title\n\nBody text"), "# Other title\n\nBody text");
});

test("makes export filenames safe for common filesystem restrictions", () => {
  assert.equal(safeFilename('A / "new": draft?'), "A----new---draft-");
  assert.equal(safeFilename("   "), "scripta-document");
  assert.equal(safeFilename("a".repeat(90)).length, 80);
});
