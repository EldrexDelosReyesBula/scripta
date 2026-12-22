import assert from "node:assert/strict";
import { test } from "node:test";
import {
  findEditorImageLines,
  getLineStartOffset,
  hasLongSourceLine,
} from "../lib/editor-images.js";

test("finds Markdown and HTML image lines with source offsets", () => {
  const content = [
    "# Draft",
    "![Cover](https://example.com/cover.png)",
    "Some text",
    '<img src="data:image/png;base64,AAAA" alt="Inline" />',
    "![Again](photo.png =240)",
  ].join("\n");
  const images = findEditorImageLines(content);
  assert.equal(images.length, 3);
  assert.deepEqual(
    images.map((image) => image.line),
    [2, 4, 5],
  );
  assert.equal(images[0].alt, "Cover");
  assert.equal(images[0].embedded, false);
  assert.equal(images[1].embedded, true);
  assert.equal(images[2].line, 5);
  assert.equal(images[2].start, getLineStartOffset(content, 5));
  assert.equal(content.slice(images[2].start).startsWith("![Again]"), true);
});

test("detects embedded image payloads without needing a closing line", () => {
  const payload = `> ![404 error](data:image/webp;base64,${"A".repeat(400)})`;
  const images = findEditorImageLines(payload);
  assert.equal(images.length, 1);
  assert.equal(images[0].embedded, true);
  assert.equal(images[0].line, 1);
});

test("finds multiple images on one line and reports one marker per line", () => {
  const images = findEditorImageLines("![One](a.png) and ![Two](b.png)");
  assert.equal(images.length, 1);
  assert.equal(images[0].alt, "One");
});

test("unwraps only when a source line is long enough to flood the editor", () => {
  assert.equal(hasLongSourceLine("short line\nanother short line", 360), false);
  assert.equal(hasLongSourceLine(`![x](data:image/png;base64,${"A".repeat(400)})`, 360), true);
});
