import test from "node:test";
import assert from "node:assert/strict";
import { allowed, collect, refresh } from "./refresh-sources.js";
import { namedProduct, sourceSearch } from "./source-search.js";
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

test("Publisher product names survive question wording, including nested names", () => {
  const host = "www.workandincome.govt.nz";
  const paths = index[host].paths.filter((p) =>
    p.startsWith("products/a-z-benefits/"),
  );
  assert.ok(paths.length > 40);
  for (const path of paths) {
    const name = path.split("/").at(-1).replaceAll("-", " ");
    for (const prefix of [
      "How do I apply for the ",
      "Can I get help with the ",
    ]) {
      const topic = prefix + name;
      const lead = find(topic).routes[0];
      // Two independent alternatives: a reviewed action on the same domain
      // with an older .html suffix, or an inter-agency guide.
      if (name === "working for families") {
        assert.ok(lead.url.includes("/working-for-families"), topic);
        continue;
      }
      assert.equal(
        lead.url.replace(/\.html$/, ""),
        "https://" + host + "/" + path,
        topic,
      );
    }
  }
  assert.deepEqual(
    namedProduct(
      "Child Disability Allowance and Temporary Additional Support",
    ).map((r) => r.url.split("/").at(-1)),
    ["child-disability-allowance", "temporary-additional-support"],
  );
  assert.equal(namedProduct("Temporary additional supporters"), undefined);
  assert.equal(
    namedProduct("Winter energy payment")[0].url.endsWith(
      "/winter-energy-payment",
    ),
    true,
  );
});
test("Keep access and urgent needs alongside indexed benefits, and reviews before new applications", () => {
  for (const [topic, expected] of [
    [
      "Community services card and disability allowance in NZSL",
      "community-services-card disability-allowance access-msd-nzsl",
    ],
    [
      "Apply for a supported living payment and an accommodation supplement",
      "supported-living-payment accommodation-supplement",
    ],
    [
      "Supported Living Payment in NZSL",
      "supported-living-payment access-msd-nzsl",
    ],
    [
      "I can’t use the internet and need a Disability Allowance",
      "disability-allowance msd msd-centre",
    ],
    [
      "Apply for child disability allowance in person",
      "child-disability-allowance msd-centre",
    ],
    [
      "Supported Living Payment and food tonight",
      "food supported-living-payment",
    ],
    ["My supported living payment was declined", "msd-review"],
    ["Appeal a decision on my Winter Energy Payment", "msd-review"],
    ["My supported living payment stopped", "urgent-costs msd"],
    [
      "Apply for income support with an NZSL interpreter",
      "access-msd-nzsl benefit-apply",
    ],
  ])
    assert.deepEqual(
      find(topic).routes.map((r) => r.id.split("/").at(-1)),
      expected.split(" "),
      topic,
    );
});
test("Distinguish starting from amending a claim without inventing a claim provider", () => {
  for (const [topic, suffix] of [
    ["How do I make a FamilyBoost claim", "claim-your-familyboost"],
    ["change my claim for Family Boost", "update-a-claim"],
    ["I need to amend my FamilyBoost claim", "update-a-claim"],
    ["How do I claim a tax credit for donations", "donation-tax-credits"],
  ]) {
    const lead = find(topic).routes[0];
    assert.ok(
      lead.url.startsWith("https://www.ird.govt.nz/") &&
        lead.url.endsWith("/" + suffix),
      topic,
    );
    assert.equal(lead.verified, false);
  }
  for (const topic of [
    "My claim",
    "how do I check the status of my claim",
    "what do I do about a payment",
    "how to get my money back",
  ])
    assert.ok(find(topic).question, topic);
  assert.equal(find("I was injured at work").routes[0].id, "acc");
});
