import { test } from "node:test";
import assert from "node:assert/strict";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { services } from "./services.js";
import { find } from "./search.js";
import worker from "./worker.js";

test("unique https sources", () => {
  assert.equal(new Set(services.map((s) => s.id)).size, services.length);
  for (const s of services) {
    const url = new URL(s.url);
    assert.equal(url.protocol, "https:");
    assert.match(
      url.hostname,
      /\.govt\.nz$|^(www\.)?(vote\.nz|healthpoint\.co\.nz|acc\.co\.nz)$/,
    );
    assert.ok(s.step);
  }
});
for (const [q, id] of Object.entries({
  "Whānau Ora": "whanau-ora",
  "whanau ora navigator": "whanau-ora",
  "iwi registration": "iwi",
  "hapu contacts": "iwi",
  "Pātaka Whenua": "whenua",
  "Māori land succession": "whenua",
  papakainga: "papakainga",
  "Māori health providers": "hauora",
  hauora: "hauora",
  "renew my drivers license": "licence",
  "renew passport": "passport",
  rego: "vehicle",
  "birth certificate": "birth",
  "register birth": "register-birth",
  "bond refund": "bond",
  "IRD number": "ird",
  "rates rebate": "rates",
  "dog registration": "directory",
  jobseeker: "support",
  "working for families": "tax",
  "Māori roll": "roll",
  "marriage licence": "marriage",
  MyMSD: "mymsd",
  "student loan": "study",
  "council building consent": "directory",
  citizenship: "citizenship",
  visa: "immigration",
}))
  test(q, () => assert.equal(find(q).routes[0].id, id));
test("unknown topic falls back without echoing user text", () => {
  const result = find("qwerty");
  assert.equal(result.fallback, true);
  assert.ok(!JSON.stringify(result).includes("qwerty"));
});
const url = new URL("https://example.org/mcp");
for (const [name, transport] of [
  [
    "stdio",
    () =>
      new StdioClientTransport({
        command: process.execPath,
        args: [process.env.BUNDLE_ENTRY || "stdio.js"],
      }),
  ],
  [
    "http",
    () =>
      new StreamableHTTPClientTransport(url, {
        fetch: (u, init) => worker.fetch(new Request(u, init)),
      }),
  ],
])
  test(name, async () => {
    const client = new Client({ name: "test", version: "1" });
    try {
      await client.connect(transport());
      assert.equal((await client.listTools()).tools.length, 2);
      const call = (topic) =>
        client.callTool({ name: "find_nz_service", arguments: { topic } });
      assert.equal(
        JSON.parse((await call("papakāinga")).content[0].text).routes[0].id,
        "papakainga",
      );
      assert.equal((await call("123456789")).isError, true);
      const list = await client.callTool({
        name: "list_nz_services",
        arguments: {},
      });
      assert.equal(JSON.parse(list.content[0].text).length, services.length);
    } finally {
      await client.close();
    }
  });
test("reject unrelated origins and paths", async () => {
  assert.equal(
    (
      await worker.fetch(
        new Request(url, { headers: { Origin: "https://example.net" } }),
      )
    ).status,
    403,
  );
  assert.equal((await worker.fetch(new Request(url.origin))).status, 404);
});
