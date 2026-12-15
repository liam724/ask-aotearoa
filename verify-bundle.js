// Only exercise the local Worker here. No public requests for the large matrix.
import worker from "./dist/worker.js";
import { matrix } from "./evaluation/matrix.js";
import { find } from "./search.js";
import assert from "node:assert/strict";

globalThis.fetch = (url, init) => worker.fetch(new Request(url, init));
console.log("Testing the local bundle only.");
await import("./verify-hosted.js");

for (const [index, { topic }] of matrix.entries()) {
  const response = await worker.fetch(new Request("https://example.org/mcp", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: "application/json, text/event-stream",
    },
    body: JSON.stringify({
      id: index + 1,
      method: "tools/call",
      jsonrpc: "2.0",
      params: { name: "find_nz_service", arguments: { topic } },
    }),
  }));
  assert.equal(response.status, 200);
  const { result } = await response.json();
  assert.ok(result && !result.isError, topic);
  assert.deepEqual(JSON.parse(result.content[0].text), find(topic), topic);
}
console.log(matrix.length, "matrix questions passed through the local Worker.");
