import assert from "node:assert/strict";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import config from "./server.json" with { type: "json" };
import { councils } from "./councils.js";
import { services, guides } from "./services.js";
import { sourceCounts, sourceSearch } from "./source-search.js";
import { find } from "./search.js";
import publishers from "./evaluation/publishers.json" with { type: "json" };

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
    "explore_nz_support",
    "find_nz_service",
    "list_nz_services",
    "prepare_nz_application",
    "search_nz_government",
  ]);
  assert.ok(tools.every((t) => t.annotations?.readOnlyHint === true));
  const search = tools.find((t) => t.name === "search_nz_government");
  assert.equal(search.annotations.openWorldHint, true);
  assert.ok(search.inputSchema.properties.liveIndex);
  const live = process.env.VERIFY_LIVE_INDEXES === "1";
  const modes = { "live-sitemap": 0, unavailable: 0, snapshot: 0 };
  for (const [agency, keywords, expected] of publishers) {
    const result = await call("search_nz_government", { keywords });
    assert.equal(result.mode, "snapshot");
    const first = result.leads[0];
    assert.equal(first?.url, expected, keywords);
    if (agency === "conservation") {
      assert.equal(first.liveIndex, undefined);
      modes.snapshot++;
      continue;
    }
    assert.equal(first.liveIndex.split("-")[0], agency);
    if (!live) continue;
    // Opt in explicitly. Ordinary deploys do not need publisher availability.
    const checked = await call("search_nz_government", {
      keywords,
      liveIndex: first.liveIndex,
    });
    console.log(agency, checked.mode);
    if (checked.mode === "unavailable") {
      assert.equal(checked.checkedAt, undefined);
      assert.match(checked.guidance, /older snapshot/);
      assert.equal(checked.leads[0]?.indexedOn, first.indexedOn);
    } else {
      assert.equal(checked.mode, "live-sitemap");
      assert.ok(Number.isFinite(Date.parse(checked.checkedAt)));
    }
    assert.ok(
      checked.leads.some((l) => l.url === expected),
      keywords,
    );
    modes[checked.mode]++;
  }
  console.log(publishers.length, "publisher searches passed.");
  if (live) {
    console.log("Hosted rechecks", modes);
    assert.ok(modes["live-sitemap"] > 0, "All live checks unavailable");
  }
  if (process.env.VERIFY_ALL_SUPPORT === "1") {
    const { checkSupport } = await import("./evaluation/support-check.js");
    await checkSupport(call);
  }
  const shortlist = await call("explore_nz_support", {
    needs: ["rent", "early-childcare", "sole-parent"],
    access: "nzsl",
  });
  for (const key of [
    "familyboost",
    "working-for-families",
    "accommodation-supplement",
    "childcare-subsidy",
    "sole-parent-support",
  ])
    assert.ok(shortlist.options.some((row) => row.programme === key));
  assert.equal(shortlist.checks.length, 2);
  const checklist = await call("prepare_nz_application", {
    programme: "familyboost",
  });
  assert.ok(checklist.checklist.some((s) => s.includes("quarterly statement")));
  const form = await call("prepare_nz_application", {
    programme: "accommodation-supplement",
    form: "S01",
    question: 27,
  });
  assert.match(form.formGuide.explanation, /share/);
  console.log(
    "Agency search, support shortlist, checklist and numbered form guidance passed.",
  );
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
  const expected = [...services, ...guides, ...councils].map(
    ({ id, title, url }) => ({
      id,
      title,
      url,
    }),
  );
  assert.deepEqual(entries.sort(byId), expected.sort(byId));
  for (const keywords of [
    "FamilyBoost claim",
    "temporary additional support",
    "Inland Revenue donation tax credits",
  ]) {
    const result = await call("list_nz_services", { keywords });
    assert.deepEqual(result.sources, sourceCounts);
    assert.ok(result.leads.length);
    assert.deepEqual(result.leads, sourceSearch(keywords));
  }
  const urgent = await call("list_nz_services", {
    keywords: "child support cannot breathe",
  });
  assert.deepEqual(urgent.leads, []);
  assert.equal(urgent.routes[0].id, "emergency");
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
    "I need help with my power bill and food today",
    "WINZ food help I cannot travel or use the phone",
    "I have no money in the bank and need food",
    "food parcels Porirua",
    "I cannot get into MyMSD",
    "I cannot use a phone to contact IRD",
    "My rego sticker never arrived",
    "landlord refuses to sign the bond refund",
    "Māori land court succession without a printer",
    "change a driving test booking",
    "Whānau Ora Rotorua",
    "rehita Ngapuhi",
    "Waikato Tainui membership",
    "Pacific Whānau Ora",
    "missed rubbish collection Lower Hutt",
    "Ōtepoti dog registration renewal",
    "replacement bin in Wānaka",
    "report river pollution in Waikato",
    "visa application status",
    "ACC decision review",
    "MyMSD submitted application declined appeal",
    "No phone credit contact StudyLink",
    "I need medicine today but cannot afford my prescription",
    "Which council handles stormwater in Auckland",
    "Someone is unconscious now after a crash yesterday",
    "Citizenship ceremony in te reo Māori",
    "Nelson wheelchair bus timetable",
    "I need to update my public housing application",
    "I cannot speak on the phone about my tax bill",
    "My visa expires today",
    "My passport application froze after I paid",
    "court hearing loop",
    "school complaint about te reo",
    "food stall permit",
    "Can someone collect my medicine",
    "wallet stolen with bank cards and driver licence",
    "a permit for Saturday",
    "learning support at school",
    "claim FamilyBoost",
    "How do I apply for temporary additional support",
    "Community services card and disability allowance in NZSL",
    "I need to amend a FamilyBoost claim",
    "My supported living payment was declined",
    "Working for Families application in NZSL",
    "I already paid my court fine",
    "What financial help can my whānau get",
    "Save my benefit form",
    "MyMSD email notifications",
    "Order a birth certificate by post",
    "Book an accessible train from Auckland to Wellington",
    "Hamilton to Auckland train tickets",
    "Wellington train alerts",
    "Kōhanga reo funding",
    "Water supply has stopped in Napier",
    "Treaty claim",
    "Leaving hospital and need help at home",
    "My benefit application was declined",
    "switch power companies",
    "get an NZBN",
    "NZQA record of achievement",
    "how do I become a caregiver",
    "help paying for daycare and rent in NZSL",
    "my partner was made redundant",
    "ako i te reo Māori",
    "Warmer Kiwi Homes",
    "Fair Trading Act",
    "accessibility charter",
    "business plan",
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
