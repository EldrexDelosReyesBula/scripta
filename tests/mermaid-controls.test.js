import assert from "node:assert/strict";
import { test } from "node:test";
import {
  clampMermaidZoom,
  fitMermaidZoom,
  formatMermaidZoom,
  isLargeMermaidDiagram,
  parseSvgDimensions,
  pinchMermaidZoom,
  stepMermaidZoom,
} from "../lib/mermaid-controls.js";

test("parses SVG dimensions from viewBox or attributes", () => {
  assert.deepEqual(parseSvgDimensions({ viewBox: "0 0 1840 920" }), { width: 1840, height: 920 });
  assert.deepEqual(parseSvgDimensions({ viewBox: "0,0,320,180", width: "100%", height: "100%" }), {
    width: 320,
    height: 180,
  });
  assert.deepEqual(parseSvgDimensions({ width: "640", height: "280" }), { width: 640, height: 280 });
  assert.deepEqual(parseSvgDimensions({}), { width: 0, height: 0 });
});

test("fits wide diagrams to the viewport without shrinking below the floor", () => {
  assert.equal(fitMermaidZoom(400, 760), 1);
  assert.equal(fitMermaidZoom(1840, 760), (760 - 24) / 1840);
  assert.equal(fitMermaidZoom(100000, 320), 0.28);
});

test("flags large diagrams and clamps zoom controls", () => {
  assert.equal(isLargeMermaidDiagram({ width: 900, height: 300 }), true);
  assert.equal(isLargeMermaidDiagram({ width: 500, height: 700 }), true);
  assert.equal(isLargeMermaidDiagram({ width: 600, height: 360, containerWidth: 400 }), true);
  assert.equal(isLargeMermaidDiagram({ width: 420, height: 260, containerWidth: 600 }), false);
  assert.equal(clampMermaidZoom(0.01), 0.2);
  assert.equal(clampMermaidZoom(20), 4);
  assert.equal(stepMermaidZoom(1, 1), 1.25);
  assert.equal(stepMermaidZoom(1, -1), 0.8);
  assert.equal(formatMermaidZoom(1.254), "125%");
});

test("scales pinch gestures from their starting zoom and distance", () => {
  assert.equal(pinchMermaidZoom(1, 100, 150), 1.5);
  assert.equal(pinchMermaidZoom(1, 100, 50), 0.5);
  assert.equal(pinchMermaidZoom(1, 100, 500), 4);
  assert.equal(pinchMermaidZoom(1, 0, 200), 1);
});
