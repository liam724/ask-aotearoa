import { test } from "node:test";
import assert from "node:assert/strict";
import publishers from "./evaluation/publishers.json" with { type: "json" };
import agencies from "./data/agencies.json" with { type: "json" };
import index from "./data/agency-index.json" with { type: "json" };
import { government } from "./government.js";
import { find } from "./search.js";

test("Keep one specific first destination for every indexed agency", async () => {
  assert.deepEqual(
    publishers.map(([agency]) => agency).sort(),
    Object.keys(agencies).sort(),
  );
  for (const [agency, keywords, expected] of publishers) {
    const { leads } = await government({ keywords });
    const { host, destination } = agencies[agency];
    assert.equal(new URL(expected).hostname, destination ?? host);
    assert.equal(leads[0]?.url, expected, keywords);
  }
});

for (const [topic, expected] of Object.entries({
  "Where can I compare electricity providers?": "compare-power",
  "I want to switch power companies": "compare-power",
  "My power company wants to cut me off": "power-disconnection",
  "Get an NZBN": "get-nzbn",
  "Write a business plan": "business-plan",
  "How do I get my record of achievement?": "nzqa-record",
  "Where do I get a copy of my NZQA record of achievement?": "nzqa-record",
  "accessibility charter": "accessibility-charter",
  "become a caregiver for my mum": "care-health",
  "become a foster parent": "become-caregiver",
  "Fair Trading Act": "fair-trading",
  "Warmer Kiwi Homes": "warmer-homes",
  "help paying rent in NZSL": "housing-costs access-msd-nzsl",
  "I need help with rent in NZSL": "housing-costs access-msd-nzsl",
  "I can't afford daycare": "childcare",
  "I need help with childcare in NZSL": "childcare access-msd-nzsl",
  "help paying for daycare and rent in NZSL":
    "childcare housing-costs access-msd-nzsl",
  "I'm raising two kids on my own and need help paying for daycare and rent":
    "childcare housing-costs",
  "I can't pay rent or daycare": "housing-costs childcare",
  "I need food now and daycare costs": "food childcare",
  "I can't afford my rent and need an interpreter":
    "housing-costs access-msd-interpreter",
  "my partner was made redundant": "redundancy-support redundancy-process",
  "I'm being made redundant what are my rights":
    "redundancy-process redundancy-support",
  "Ka hiahia au ki te ako i te reo Māori": "te-reo-course",
  "I'm deaf and need to appeal a WINZ medical decision":
    "msd-review-medical access-msd-nzsl",
  "My child is unconscious and I need help with daycare": "emergency",
})) {
  test("First steps for " + topic, async () => {
    const ids = expected.split(" ");
    for (const result of [find(topic), await government({ keywords: topic })]) {
      assert.deepEqual(
        result.routes?.slice(0, ids.length).map((r) => r.id),
        ids,
      );
    }
  });
}

test("Keep the caregiving question in both tools, including fallback", async () => {
  const keywords = "become a caregiver";
  const { question } = find(keywords);
  assert.match(question, /fostering.*health condition/);
  const result = await government(
    { keywords, liveIndex: "tamariki" },
    async () => new Response("", { status: 503 }),
    new Map(),
  );
  assert.equal(result.mode, "unavailable");
  assert.equal(result.question, question);
  assert.deepEqual(
    result.routes.map((r) => r.id),
    ["become-caregiver", "care-health"],
  );
});

test("A reviewed route cannot put a removed page back into live search", async () => {
  const url = "https://www.nzbn.govt.nz/get-an-nzbn/";
  const xml =
    "<urlset>" +
    index.nzbn.paths
      .filter((p) => p !== "get-an-nzbn/")
      .map((p) => "<loc>https://www.nzbn.govt.nz/" + p + "</loc>")
      .join("") +
    "</urlset>";
  const result = await government(
    { keywords: "get NZBN", liveIndex: "nzbn" },
    async () => new Response(xml),
    new Map(),
  );
  assert.equal(result.mode, "live-sitemap");
  assert.ok(!result.leads.some((r) => r.url === url));
});
