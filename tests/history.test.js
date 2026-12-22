import assert from "node:assert/strict";
import { test } from "node:test";
import { groupRevisionsByDay } from "../lib/history.js";

test("groups revisions by local calendar day without changing their order", () => {
  const latest = {
    id: "latest",
    createdAt: new Date(2026, 11, 20, 12, 34).toISOString(),
  };
  const earlier = {
    id: "earlier",
    createdAt: new Date(2026, 11, 20, 12, 33).toISOString(),
  };
  const previousDay = {
    id: "previous",
    createdAt: new Date(2026, 11, 19, 23, 59).toISOString(),
  };

  const groups = groupRevisionsByDay([latest, earlier, previousDay]);

  assert.equal(groups.length, 2);
  assert.deepEqual(groups[0].revisions.map(({ id }) => id), ["latest", "earlier"]);
  assert.deepEqual(groups[1].revisions.map(({ id }) => id), ["previous"]);
});
