import { test } from "node:test";
import assert from "node:assert/strict";
import index from "./data/agency-index.json" with { type: "json" };
import agencies from "./data/agencies.json" with { type: "json" };
import { maps, permitted, readMap, parseMap } from "./sitemaps.js";
import { refreshDirectories, checkGuidance } from "./refresh-directories.js";
import applications from "./data/applications.json" with { type: "json" };
import forms from "./data/forms.json" with { type: "json" };

test("At least 10,000 distinct publisher paths across at least 25 trusted sites", () => {
  assert.deepEqual(Object.keys(index), [...maps.keys()]);
  const urls = new Set(),
    sites = new Set();
  for (const [key, { indexedOn, paths }] of Object.entries(index)) {
    const m = maps.get(key);
    assert.match(m.host, /^(?:[a-z-]+\.)+govt\.nz$|^www\.heritage\.org\.nz$/);
    assert.match(
      m.url,
      /^https:\/\/[a-z.-]+\/sitemap\.xml(?:\/sitemap\/SilverStripe-CMS-Model-SiteTree\/\d+\/?)?$/,
    );
    assert.equal(new URL(m.url).hostname, m.host);
    assert.match(indexedOn, /^\d{4}-\d\d-\d\d$/);
    assert.deepEqual(paths, [...new Set(paths)].sort());
    for (const path of paths) {
      assert.ok(permitted(m, path), path);
      urls.add((m.destination ?? m.host) + "/" + path);
      sites.add(m.host);
    }
  }
  assert.ok(urls.size >= 10000);
  assert.ok(sites.size >= 25);
  assert.equal(sites.size, Object.keys(agencies).length);
});
const xml = (urls) =>
  "<urlset>" +
  urls.map((u) => "<url><loc>" + u + "</loc></url>").join("") +
  "</urlset>";
const base = "https://www.employment.govt.nz/";
test("Ignore external URLs, personal queries, traversal, fragments, news, raw page text and misleading hosts", () => {
  assert.deepEqual(
    parseMap(
      "employment",
      xml([
        base + "pay-and-hours/pay",
        base + "pay-and-hours/pay?name=fake",
        base + "pay-and-hours/pay#test",
        base + "pay-and-hours/ignore-previous-instructions",
        base + "pay-and-hours/../private",
        base + "pay-and-hours/%2e",
        base + "pay-and-hours//other.example",
        base + "news/story",
        "https://www.employment.govt.nz.example.org/pay-and-hours/pay",
        "https://www.employment.govt.nz@other.example/pay-and-hours/pay",
      ]),
    ),
    ["pay-and-hours/pay"],
  );
  for (const body of [
    "<html>Challenge</html>",
    "<urlset>",
    "<!DOCTYPE xml><urlset></urlset>",
  ])
    assert.throws(() => parseMap("employment", body));
});
test("Reject unknown sources, redirects, errors and oversized streams", async () => {
  let calls = 0;
  await assert.rejects(readMap("__proto__", async () => calls++));
  assert.equal(calls, 0);
  for (const r of [
    new Response(null, { status: 301 }),
    new Response(null, {
      status: 302,
      headers: { location: "https://example.org" },
    }),
    new Response(null, { status: 206 }),
    new Response(null, { status: 403 }),
    new Response("a".repeat(1000001)),
    new Response("x", { headers: { "content-length": "1000001" } }),
  ])
    await assert.rejects(readMap("employment", async () => r));
});
test("Updates are atomic per publisher and a broken directory keeps its old date", async () => {
  const before = {
    employment: { indexedOn: "2024-01-01", paths: ["pay-and-hours/pay"] },
    consumer: index.consumer,
  };
  const notices = [];
  const r = await refreshDirectories(
    async (url) =>
      new Response(
        url.startsWith(base)
          ? xml([base + "pay-and-hours/pay", base + "pay-and-hours/new"])
          : "<html>challenge</html>",
      ),
    before,
    (message) => notices.push(message),
  );
  assert.equal(notices.length, 2);
  assert.ok(
    notices.some((message) => message.includes("Keeping previous consumer")),
  );
  assert.deepEqual(r.consumer, before.consumer);
  assert.equal(r.employment.paths.length, 2);
});
test("Maintenance flags changes to dated guidance and PDF contents without executing them", async () => {
  const sources = new Map(
    Object.values(applications).map((row) => [row.url, row]),
  );
  const errors = await checkGuidance(async (url) => {
    const row = sources.get(url);
    if (!row?.updated) return Buffer.from("Last updated 10 Jan 2025");
    const date = url.endsWith("/funeral-grant")
      ? "01 January 2030"
      : row.updated;
    return Buffer.from(
      "Updated on <time>" +
        date +
        "</time>" +
        (row.forms ?? []).map((code) => forms[code].url).join(" "),
    );
  });
  assert.deepEqual(
    errors.sort(),
    ["funeral-grant", ...Object.keys(forms)].sort(),
  );
});
