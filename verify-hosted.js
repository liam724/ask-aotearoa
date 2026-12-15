import assert from "node:assert/strict";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import config from "./server.json" with { type: "json" };
import { services, guides } from "./services.js";
import { find } from "./search.js";

// Use only public examples. Fail if the endpoint is healthy but behind the release.
const client = new Client({
  name: "ask-aotearoa-release-check",
  version: config.version,
});
const url = new URL(config.remotes[0].url);
const transport = new StreamableHTTPClientTransport(url, {
  fetch: async (input, init) => {
    const response = await fetch(input, {
      ...init,
      signal: AbortSignal.timeout(15000),
      redirect: "error",
    });
    if (process.env.EXPECTED_MCP_SHA) {
      assert.equal(
        response.headers.get("x-ask-aotearoa-revision"),
        process.env.EXPECTED_MCP_SHA,
        "The Worker is serving another commit",
      );
      assert.equal(response.headers.get("cache-control"), "no-store");
    }
    return response;
  },
});
async function call(name, args) {
  const result = await client.callTool({ name, arguments: args });
  assert.ok(!result.isError, name + " failed");
  return JSON.parse(result.content[0].text);
}
try {
  await client.connect(transport);
  const version = client.getServerVersion();
  const { tools } = await client.listTools();
  assert.deepEqual(tools.map((t) => t.name).sort(), [
    "find_nz_service",
    "list_nz_services",
  ]);
  assert.ok(tools.every((t) => t.annotations?.readOnlyHint === true));
  const listing = await call("list_nz_services", {});
  console.log(
    url.hostname,
    version.name,
    version.version,
    listing.routes.length,
    "curated routes",
  );
  assert.equal(version.name, "ask-aotearoa");
  assert.equal(
    version.version,
    config.version,
    "Hosted version differs from server.json",
  );
  const entries = [...listing.routes];
  for (const section of listing.sections) {
    const page = await call("list_nz_services", { section });
    entries.push(...page.routes);
  }
  const byId = (a, b) => a.id.localeCompare(b.id);
  const expected = [...services, ...guides].map(({ id, title, url }) => ({
    id,
    title,
    url,
  }));
  assert.deepEqual(entries.sort(byId), expected.sort(byId));
  const examples = [
    "WINZ food grant in NZSL",
    "Work and Income interpreter",
    "WINZ in person",
    "review a WINZ decision in te reo",
    "urgent food assistance",
    "nowhere to stay tonight",
    "Whānau Ora Ōtautahi",
    "Whānau Ora Tāmaki Makaurau",
    "Māori land succession",
    "car stolen",
    "items stolen from my car",
    "file my tax return",
    "myIR password reset",
    "renewing dog registration in Wellington",
    "police check",
    "Ngāi Tahu registration",
    "court interpreter NZSL",
    "Deaf police non emergency report",
    "tenancy damp flat",
    "school uniform costs",
    "marae emergency preparedness",
    "IRD accessible formats",
    "booking restricted driving test",
    "Ōamaru foodbank",
    "food bank Wellington",
    "MSD appeal no PDF",
    "Whānau Ora Invercargill",
    "IRD number for my newborn",
    "no food and power disconnected",
    "WINZ food help I cannot travel or use the phone",
    "I have no money in the bank and need food",
    "food parcels Porirua",
  ];
  for (const topic of examples) {
    const result = await call("find_nz_service", { topic });
    assert.deepEqual(result, find(topic), topic);
  }
  console.log(
    entries.length,
    "destinations and",
    examples.length,
    "searches match this checkout.",
  );
} finally {
  await client.close();
}
