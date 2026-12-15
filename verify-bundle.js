// Only exercise the local Worker here. No public requests for the large matrix.
import worker from "./dist/worker.js";
import { matrix } from "./evaluation/matrix.js";
import index from "./data/agency-index.json" with { type: "json" };
import { find } from "./search.js";
import assert from "node:assert/strict";

globalThis.fetch = (url, init) => worker.fetch(new Request(url, init));
console.log("Testing the local bundle only.");
process.env.VERIFY_ALL_SUPPORT = "1";
delete process.env.VERIFY_LIVE_INDEXES;
await import("./verify-hosted.js");

// Exercise the hosted-only network branch against a local XML fixture.
// The production Workers compatibility date only permits manual or follow.
let calls = 0;
globalThis.fetch = async (url, init) => {
  calls++;
  assert.equal(init.redirect, "manual");
  assert.equal(
    url,
    "https://www.employment.govt.nz/sitemap.xml/sitemap/SilverStripe-CMS-Model-SiteTree/1",
  );
  return new Response(
    "<urlset>" +
      index.employment.paths
        .map(
          (p) =>
            "<url><loc>https://www.employment.govt.nz/" + p + "</loc></url>",
        )
        .join("") +
      "</urlset>",
  );
};
const response = await worker.fetch(
  new Request("https://example.org/mcp", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: "application/json, text/event-stream",
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "tools/call",
      params: {
        name: "search_nz_government",
        arguments: { keywords: "sick leave", liveIndex: "employment" },
      },
    }),
  }),
);
assert.equal(calls, 1);
const check = JSON.parse((await response.json()).result.content[0].text);
assert.equal(check.mode, "live-sitemap");
assert.match(check.leads[0].url, /sick-leave$/);
globalThis.fetch = () => {
  throw Error("Unexpected network request");
};

for (const [index, { topic }] of matrix.entries()) {
  const response = await worker.fetch(
    new Request("https://example.org/mcp", {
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
    }),
  );
  assert.equal(response.status, 200);
  const { result } = await response.json();
  assert.ok(result && !result.isError, topic);
  assert.deepEqual(JSON.parse(result.content[0].text), find(topic), topic);
}
console.log(matrix.length, "matrix questions passed through the local Worker.");
