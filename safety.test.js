import { test } from "node:test";
import assert from "node:assert/strict";
import worker from "./worker.js";

const endpoint = "https://example.org/mcp";
const headers = {
  "Content-Type": "application/json",
  Accept: "application/json, text/event-stream",
};
const initialize = JSON.stringify({
  jsonrpc: "2.0",
  id: 1,
  method: "initialize",
  params: {
    protocolVersion: "2025-03-26",
    capabilities: {},
    clientInfo: { name: "safety-test", version: "1" },
  },
});

for (const origin of [undefined, "https://example.org"]) {
  test(`MCP initialization permits ${origin ? "same-origin" : "native"} clients without caching`, async () => {
    const response = await worker.fetch(
      new Request(endpoint, {
        method: "POST",
        headers: { ...headers, ...(origin ? { Origin: origin } : {}) },
        body: initialize,
      }),
    );
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("Cache-Control"), "no-store");
    assert.equal(response.headers.get("X-Content-Type-Options"), "nosniff");
    assert.equal((await response.json()).id, 1);
  });
}

test("untrusted origins, including opaque origins, cannot invoke the handler", async () => {
  for (const origin of [
    "https://example.net",
    "null",
    "https://example.org.attacker.invalid",
  ]) {
    const response = await worker.fetch(
      new Request(endpoint, {
        method: "POST",
        headers: { ...headers, Origin: origin },
        body: initialize,
      }),
    );
    assert.equal(response.status, 403);
    assert.equal(response.headers.get("Cache-Control"), "no-store");
    assert.equal(response.headers.get("Access-Control-Allow-Origin"), null);
  }
});

test("oversized request streams are rejected without trusting Content-Length", async () => {
  const body = new ReadableStream({
    start(controller) {
      controller.enqueue(new TextEncoder().encode(" ".repeat(16385)));
      controller.close();
    },
  });
  const response = await worker.fetch(
    new Request(endpoint, { method: "POST", headers, body, duplex: "half" }),
  );
  assert.equal(response.status, 413);
});

test("malformed JSON receives a generic error without echoing submitted content", async () => {
  const marker = "synthetic-private-marker";
  const response = await worker.fetch(
    new Request(endpoint, { method: "POST", headers, body: `{${marker}` }),
  );
  assert.equal(response.status, 400);
  assert.ok(!(await response.text()).includes(marker));
});

test("unsupported methods remain rejected with the permitted method advertised", async () => {
  const response = await worker.fetch(new Request(endpoint));
  assert.equal(response.status, 405);
  assert.equal(response.headers.get("Allow"), "POST");
});
