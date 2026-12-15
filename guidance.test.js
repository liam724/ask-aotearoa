import assert from "node:assert/strict";
import test from "node:test";
import index from "./data/agency-index.json" with { type: "json" };
import { government } from "./government.js";
import {
  programmes,
  formCodes,
  needs,
  prepare,
  explore,
  accessOptions,
} from "./support.js";
import worker from "./worker.js";

for (const [keywords, expected] of [
  ["sick leave", "www.employment.govt.nz/leave-and-holidays/sick-leave"],
  [
    "annual holidays",
    "www.employment.govt.nz/leave-and-holidays/annual-holidays",
  ],
  ["Ngāti Porou", "www.tkm.govt.nz/iwi/ngati-porou/"],
  ["Ngai Tahu", "www.tkm.govt.nz/iwi/ngai-tahu/"],
  [
    "Warmer Kiwi Homes",
    "www.eeca.govt.nz/co-funding-and-support/products/warmer-kiwi-homes-programme/",
  ],
  [
    "Disputes Tribunal apply online",
    "disputestribunal.govt.nz/how-to-make-a-claim/apply-online/",
  ],
  ["Family Court", "www.justice.govt.nz/family/family-court/"],
  ["tamariki adoption", "www.orangatamariki.govt.nz/adoption/"],
  [
    "identity verification",
    "www.realme.govt.nz/en-nz/realme-verified-identity/",
  ],
  [
    "Jobseeker Support",
    "www.workandincome.govt.nz/products/a-z-benefits/jobseeker-support",
  ],
  ["claim FamilyBoost", "www.ird.govt.nz/familyboost/claim-your-familyboost"],
  ["familyboost update claim", "www.ird.govt.nz/familyboost/update-a-claim"],
  [
    "community services card",
    "www.workandincome.govt.nz/products/a-z-benefits/community-services-card",
  ],
])
  test("Search agency paths for " + keywords, async () => {
    const result = await government({ keywords });
    assert.equal(result.leads[0].url, "https://" + expected);
    assert.equal(result.mode, "snapshot");
    assert.ok(result.leads.length <= 5);
  });
test("Do not substitute a weak match for the right provider", async () => {
  for (const keywords of [
    "duty lawyer",
    "work visa",
    "health",
    "ACC claim",
    "Māori land court",
  ])
    assert.equal((await government({ keywords })).leads.length, 0, keywords);
});
const key = "employment";
const search = { keywords: "sick leave", liveIndex: key };
const response = () =>
  new Response(
    "<urlset>" +
      [...index[key].paths, "leave-and-holidays/sick-leave/new-sick-leave"]
        .map((p) => "<loc>https://www.employment.govt.nz/" + p + "</loc>")
        .join("") +
      "</urlset>",
  );
test("Only recheck matching publisher indexes, never send caller data, reuse only public paths", async () => {
  let requests = 0;
  const cache = new Map();
  const check = (args) =>
    government(
      args,
      async (url, options) => {
        requests++;
        assert.equal(
          url,
          "https://www.employment.govt.nz/sitemap.xml/sitemap/SilverStripe-CMS-Model-SiteTree/1",
        );
        assert.equal(options.redirect, "manual");
        assert.deepEqual(options.headers, {
          accept: "application/xml, text/xml",
        });
        assert.equal(options.body, undefined);
        return response();
      },
      cache,
    );
  for (const args of [
    { keywords: "sick leave" },
    { ...search, liveIndex: "ird" },
    { ...search, liveIndex: "__proto__" },
    { ...search, keywords: "child support cannot breathe" },
    { ...search, keywords: "What payment does my neighbour get" },
  ]) {
    const r = await check(args);
    if (args.keywords !== search.keywords) assert.deepEqual(r.leads, []);
  }
  assert.equal(requests, 0);
  const first = await check(search);
  assert.equal(first.mode, "live-sitemap");
  assert.ok(first.leads.some((r) => r.url.endsWith("new-sick-leave")));
  const second = await check({ ...search, keywords: "annual holidays" });
  assert.equal(second.checkedAt, first.checkedAt);
  assert.match(second.leads[0].url, /annual-holidays$/);
  assert.equal(requests, 1);
  assert.deepEqual([...cache.keys()], [key]);
  assert.deepEqual(Object.keys(cache.get(key)).sort(), [
    "checkedAt",
    "paths",
    "until",
  ]);
  cache.get(key).until = 0;
  await check(search);
  assert.equal(requests, 2);
});
test("Blocked or incomplete feeds return dated leads and back off", async () => {
  for (const reply of [
    () => new Response("<html>Access denied</html>"),
    () => new Response("<urlset></urlset>"),
    () => {
      throw Error("synthetic-marker");
    },
  ]) {
    let calls = 0;
    const cache = new Map();
    for (let i = 0; i < 2; i++) {
      const r = await government(
        search,
        async () => {
          calls++;
          return reply();
        },
        cache,
      );
      assert.equal(r.mode, "unavailable");
      assert.equal(r.checkedAt, undefined);
      assert.equal(r.leads[0].indexedOn, index[key].indexedOn);
      assert.doesNotMatch(JSON.stringify(r), /synthetic-marker/);
    }
    assert.equal(calls, 1);
  }
});
test("Immediate needs come before checkers with the right access contacts", () => {
  const result = explore({
    needs: [
      "early-childcare",
      "food",
      "emergency-housing",
      "power-disconnection",
      "power",
    ],
    access: "nzsl",
  });
  assert.match(result.firstSteps[0].url, /emergency-housing/);
  assert.equal(result.firstSteps.length, 4);
  assert.ok(result.help.some((r) => r.url.includes("deaf-hard-of-hearing")));
  assert.ok(result.help.some((r) => r.url.includes("ird.govt.nz")));
});
test("Support spans costs and both agencies without promising eligibility", () => {
  const result = explore({
    needs: ["rent", "early-childcare", "sole-parent"],
    access: "nzsl",
  });
  const ids = result.options.map((row) => row.programme);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of [
    "accommodation-supplement",
    "sole-parent-support",
    "childcare-subsidy",
    "familyboost",
    "working-for-families",
  ])
    assert.ok(ids.includes(id));
  assert.equal(result.checks.length, 2);
  assert.ok(result.help.some((h) => h.url.includes("ird.govt.nz")));
  assert.ok(result.help.some((h) => h.url.includes("workandincome.govt.nz")));
  assert.match(
    explore({ needs: ["rent"], access: "whanau-ora" }).help[0].url,
    /whanau-ora/,
  );
});
test("Every guide is discoverable, dated and actionable. Every reviewed question resolves on its own form.", () => {
  const seen = new Set(),
    codes = new Set();
  for (const topic of needs) {
    const { options, firstSteps } = explore({ needs: [topic] });
    assert.ok(options.length || firstSteps.length);
    for (const option of options) seen.add(option.programme);
  }
  assert.deepEqual(seen, new Set(programmes));
  assert.ok(programmes.length >= 50);
  for (const programme of programmes) {
    const r = prepare({ programme });
    assert.ok(r.checklist.length >= 2);
    assert.match(r.url, /^https:\/\/www\.(ird|workandincome)\.govt\.nz\//);
    assert.match(r.reviewedOn, /^\d{4}-\d\d-\d\d$/);
    for (const access of accessOptions)
      assert.ok(prepare({ programme, access }).help.length);
    for (const { code, url, coveredQuestions } of r.forms) {
      codes.add(code);
      assert.match(
        url,
        /^https:\/\/www\.workandincome\.govt\.nz\/assets\/documents\/forms\/[a-z0-9-]+\.pdf$/,
      );
      assert.ok(coveredQuestions.length);
      for (const question of coveredQuestions) {
        const { formGuide } = prepare({ programme, form: code, question });
        assert.equal(formGuide.url, url);
        assert.ok(formGuide.explanation);
      }
    }
  }
  assert.deepEqual(codes, new Set(formCodes));
});
test("Avoid wrong applications, duplicated evidence, and guessed question answers", () => {
  const programme = "accommodation-supplement";
  assert.match(
    prepare({ programme, question: 27 }).clarify,
    /code and edition/,
  );
  assert.match(
    prepare({ programme, form: "S01", question: 27 }).formGuide.explanation,
    /share/,
  );
  assert.match(
    prepare({ programme, form: "S01", question: 99 }).clarify,
    /not been reviewed/,
  );
  assert.match(
    prepare({ programme, form: "S02", question: 27 }).clarify,
    /not linked/,
  );
  assert.match(
    prepare({ programme: "familyboost" }).checklist.join(" "),
    /do not need both/,
  );
  assert.match(
    prepare({ programme: "winter-energy-payment" }).checklist.join(" "),
    /automatic/,
  );
});
test("Worker rejects arbitrary links, identifying numbers and case descriptions where only public keys belong", async () => {
  for (const [name, args] of [
    [
      "search_nz_government",
      { keywords: "sick leave", liveIndex: "https://example.org" },
    ],
    ["search_nz_government", { keywords: "123456789" }],
    ["explore_nz_support", { needs: ["abc 12345678"] }],
    ["explore_nz_support", { needs: [] }],
    ["prepare_nz_application", { programme: "my claim details" }],
    [
      "prepare_nz_application",
      { programme: "familyboost", question: 123456789 },
    ],
    [
      "prepare_nz_application",
      { programme: "familyboost", form: "example.pdf" },
    ],
  ]) {
    const res = await worker.fetch(
      new Request("https://example.org/mcp", {
        method: "POST",
        headers: {
          accept: "application/json, text/event-stream",
          "content-type": "application/json",
        },
        body: JSON.stringify({
          id: 1,
          jsonrpc: "2.0",
          method: "tools/call",
          params: { name, arguments: args },
        }),
      }),
    );
    const result = await res.json();
    assert.ok(result.result?.isError || result.error, name);
  }
});
