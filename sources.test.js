import test from "node:test";
import assert from "node:assert/strict";
import { allowed, collect, refresh } from "./refresh-sources.js";
import { sourceSearch } from "./source-search.js";
import { find } from "./search.js";
import index from "./data/source-index.json" with { type: "json" };
import publishers from "./data/publishers.json" with { type: "json" };
import plans from "./data/plans.json" with { type: "json" };
import rail from "./data/rail.json" with { type: "json" };
import services from "./data/services.json" with { type: "json" };

test("Registry references resolve without code changes", () => {
  const ids = new Set(services.map((s) => s.id));
  for (const p of plans)
    for (const key of [...p.start, ...p.steps])
      assert.ok(key === "current" || ids.has(key.replace(/^\?/, "")), key);
  for (const line of [...rail.intercity, ...rail.local]) {
    for (const key of [line.route, line.access, line.alerts].filter(Boolean))
      assert.ok(ids.has(key));
    for (const place of line.ends || [line.city]) assert.ok(rail.places[place]);
  }
});
test("Every indexed URL belongs to its publisher and chosen sections", () => {
  assert.deepEqual(Object.keys(index), Object.keys(publishers));
  for (const [host, { paths, indexedOn }] of Object.entries(index)) {
    assert.match(indexedOn, /^\d{4}-\d{2}-\d{2}$/);
    assert.deepEqual(paths, [...new Set(paths)].sort());
    assert.ok(paths.length >= 100);
    for (const p of paths) assert.ok(allowed(host, p), p);
  }
});
const host = "www.ird.govt.nz";
const base = "https://" + host + "/";
const tag = (url) => "<loc>" + url + "</loc>";
const list = (paths) =>
  "<urlset>" + paths.map((p) => tag(base + p)).join("") + "</urlset>";
test("Publisher refresh only accepts service paths and never follows arbitrary child links", async () => {
  const paths = [
    "familyboost/get-support",
    "familyboost/%2F",
    "familyboost/../../a",
    "familyboost//other.nz",
    "familyboost/thing?secret",
    "familyboost/thing#data",
    "familyboost/2024/notice",
    "familyboost/some_file.pdf",
    "news/notice",
    "news",
    "familyboost/test",
  ];
  const valid = await collect(host, async () =>
    list(paths).replace(
      "</urlset>",
      tag("https://www.ird.govt.nz.other.nz/familyboost/bad") + "</urlset>",
    ),
  );
  assert.deepEqual(valid, ["familyboost/get-support"]);
  for (const child of [
    "https://example.org/anything",
    base + "familyboost/form",
    base + "sitemap.xml/sitemap/Page/1?bad",
  ]) {
    let count = 0;
    await assert.rejects(
      collect(host, async () => {
        count++;
        return "<sitemapindex>" + tag(child) + "</sitemapindex>";
      }),
    );
    assert.equal(count, 1);
  }
  await assert.rejects(collect(host, async () => "<html>Access denied</html>"));
  await assert.rejects(collect("example.org", async () => list(paths)));
});
test("Refresh stops on a partially missing index", async () => {
  await assert.rejects(
    refresh(index, async (url) =>
      list(["familyboost/info"])
        .replace(base, new URL(url).origin + "/")
        .replace("familyboost", "housing"),
    ),
    /Large removal/,
  );
});
test("Discover new tasks using only agency path terms", () => {
  for (const [topic, path] of [
    ["claim familyboost", "familyboost/claim-your-familyboost"],
    ["myIR update a FamilyBoost claim", "familyboost/update-a-claim"],
    [
      "temporary additional support",
      "products/a-z-benefits/temporary-additional-support",
    ],
    [
      "school and year start up payment",
      "products/a-z-benefits/school-and-year-start-up-payment",
    ],
  ]) {
    const lead = find(topic).routes[0];
    assert.ok(lead.url.endsWith("/" + path), topic);
    assert.equal(lead.verified, false);
    assert.ok(lead.indexedOn);
    assert.equal(lead.sourceReviewed, undefined);
    assert.equal(find(topic).plan, undefined);
  }
  assert.deepEqual(sourceSearch("need help"), []);
  assert.deepEqual(sourceSearch("FictionalToken"), []);
  assert.doesNotMatch(
    JSON.stringify(sourceSearch("IRD donation tax credit FictionalToken")),
    /fictionaltoken/i,
  );
  assert.ok(
    sourceSearch("IRD donation tax credit").every(
      (r) => new URL(r.url).hostname === host,
    ),
  );
  assert.equal(find("child support cannot breathe").routes[0].id, "emergency");
});
