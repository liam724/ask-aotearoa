import { test } from "node:test";
import assert from "node:assert/strict";
import { find } from "./search.js";
import { matrix } from "./evaluation/matrix.js";
test("The cross-service matrix has at least one thousand distinct valid public topics", () => {
  assert.ok(new Set(matrix.map((x) => x.topic)).size >= 1000);
  for (const { topic } of matrix)
    assert.match(topic, /^[\p{L}\p{M} ’'&?-]{2,90}$/u);
});
test("Expected action, council, search terms and accessible alternatives", () => {
  const failed = [];
  for (const { topic, lead, extra, terms } of matrix) {
    const r = find(topic);
    const ids = r.routes.map((x) => x.id);
    if (
      r.fallback ||
      ids[0] !== lead ||
      extra.some((id) => !ids.includes(id)) ||
      (terms && !r.discovery?.query.includes(terms))
    )
      failed.push({
        topic,
        expected: [lead, ...extra],
        actual: ids,
        query: r.discovery?.query,
      });
  }
  assert.equal(failed.length, 0, JSON.stringify(failed.slice(0, 8)));
});
