import assert from "node:assert/strict";
import { test } from "node:test";
import {
  PASTED_IMAGE_MIN_EDGE,
  PASTED_IMAGE_TARGET_BYTES,
  getNextOptimizationEdge,
  isImageFile,
  filenameToAlt,
} from "../src/editor/imageInput.js";

test("computes adaptive downscale edges for oversized encoded images", () => {
  assert.equal(getNextOptimizationEdge(1600, PASTED_IMAGE_TARGET_BYTES), null);
  assert.equal(getNextOptimizationEdge(1600, 0), null);
  assert.equal(getNextOptimizationEdge(PASTED_IMAGE_MIN_EDGE, 900_000), null);

  const next = getNextOptimizationEdge(1600, PASTED_IMAGE_TARGET_BYTES * 4);
  assert.ok(next < 1600 && next >= PASTED_IMAGE_MIN_EDGE);
  assert.equal(next, 880);

  const slight = getNextOptimizationEdge(1200, PASTED_IMAGE_TARGET_BYTES + 1);
  assert.ok(slight < 1200);
  assert.ok(slight <= Math.round(1200 * 0.9));

  const tiny = getNextOptimizationEdge(650, PASTED_IMAGE_TARGET_BYTES * 100);
  assert.equal(tiny, PASTED_IMAGE_MIN_EDGE);
});

test("extracts clean filenames and validates image files", () => {
  assert.equal(filenameToAlt("Screenshot_2026-12-21-at-10.30.00.png"), "Screenshot 2026 12 21 at 10.30.00");
  assert.equal(filenameToAlt(""), "image");
  assert.equal(isImageFile({ type: "image/png" }), true);
  assert.equal(isImageFile({ type: "text/plain" }), false);
  assert.equal(isImageFile(null), false);
});
