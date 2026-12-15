import { test } from "node:test";
import assert from "node:assert/strict";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { services, guides } from "./services.js";
import { find } from "./search.js";
import worker from "./worker.js";

test("unique https sources", () => {
  assert.equal(new Set(services.map((s) => s.id)).size, services.length);
  for (const s of [...services, ...guides]) {
    const url = new URL(s.url);
    assert.equal(url.protocol, "https:");
    assert.match(
      url.hostname,
      /\.govt\.nz$|^(www\.)?(greatjourneysnz\.com|tehuiatrain\.co\.nz|metlink\.org\.nz|ccsdisabilityaction\.org\.nz|kohanga\.ac\.nz|ombudsman\.parliament\.nz|lgnz\.co\.nz|rangitaamiro\.nz|mahutonga\.co\.nz|tetauraki\.co\.nz|vote\.nz|healthpoint\.co\.nz|acc\.co\.nz|ngaitahu\.iwi\.nz|ebus\.nz|deaf\.org\.nz|foodbank\.co\.nz|watercare\.co\.nz|cab\.org\.nz|heritage\.org\.nz|wananga\.com|animalregister\.co\.nz|waikatotainui\.com|ngapuhi\.iwi\.nz|tatoucollective\.nz|tearawawhanauora\.org\.nz|wellingtoncitymission\.org\.nz)$/,
    );
    assert.ok(s.step);
  }
});
for (const [q, id] of Object.entries({
  "Whānau Ora": "whanau-ora",
  "whanau ora navigator": "whanau-ora",
  "iwi registration": "iwi",
  "hapu contacts": "iwi",
  "Pātaka Whenua": "pataka",
  "Māori land succession": "succession",
  papakainga: "papakainga",
  "Māori health providers": "hauora",
  hauora: "hauora",
  "renew my drivers license": "licence",
  "renew passport": "passport",
  rego: "rego",
  "birth certificate": "birth",
  "register birth": "register-birth",
  "bond refund": "bond",
  "IRD number": "ird",
  "rates rebate": "rates",
  "dog registration": "council",
  jobseeker: "support",
  "working for families":
    "guide/family-and-whanau/financial-help-for-your-family/working-for-families-payments",
  "Māori roll": "roll",
  "marriage licence": "marriage",
  MyMSD: "mymsd",
  "student loan": "study",
  "council building consent": "building",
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
      assert.equal((await client.listTools()).tools.length, 5);
      const call = (topic) =>
        client.callTool({ name: "find_nz_service", arguments: { topic } });
      assert.equal(
        JSON.parse((await call("papakāinga")).content[0].text).routes[0].id,
        "papakainga",
      );
      for (const [topic, id] of [
        ["urgent food assistance", "food"],
        ["nowhere to stay tonight", "emergency-housing"],
        ["Whānau Ora Tāmaki Makaurau", "rangitamiro"],
        ["myIR password reset", "myir-login"],
      ]) {
        const result = JSON.parse((await call(topic)).content[0].text);
        assert.equal(result.routes[0].id, id);
      }
      for (const [topic, expected] of [
        ["We have run out of kai", ["food"]],
        ["WINZ in person", ["msd-centre"]],
        ["WINZ food grant in NZSL", ["food", "access-msd-nzsl"]],
        [
          "review a WINZ decision in te reo",
          ["msd-review", "access-msd-interpreter"],
        ],
      ]) {
        const result = JSON.parse((await call(topic)).content[0].text);
        assert.deepEqual(
          result.routes.map((r) => r.id),
          expected,
        );
      }
      assert.equal((await call("123456789")).isError, true);
      const keywords = async (keywords) =>
        client.callTool({ name: "list_nz_services", arguments: { keywords } });
      const found = JSON.parse(
        (await keywords("FamilyBoost claim")).content[0].text,
      );
      assert.ok(
        found.leads[0].url.endsWith("/familyboost/claim-your-familyboost"),
      );
      assert.equal((await keywords("123456789")).isError, true);
      const emergency = JSON.parse(
        (await keywords("child support cannot breathe")).content[0].text,
      );
      assert.deepEqual(emergency.leads, []);
      assert.equal(emergency.routes[0].id, "emergency");
      const privateLookup = JSON.parse(
        (await keywords("What payment does my neighbour get")).content[0].text,
      );
      assert.deepEqual(privateLookup.leads, []);
      assert.match(privateLookup.guidance, /private details/);
      const list = await client.callTool({
        name: "list_nz_services",
        arguments: {},
      });
      const directory = JSON.parse(list.content[0].text);
      assert.equal(directory.routes.length, services.length);
      assert.equal(directory.sections.length, 16);
      const councilList = await client.callTool({
        name: "list_nz_services",
        arguments: { section: "councils" },
      });
      assert.equal(JSON.parse(councilList.content[0].text).routes.length, 78);
      const transportList = await client.callTool({
        name: "list_nz_services",
        arguments: { section: "transport" },
      });
      assert.ok(
        JSON.parse(transportList.content[0].text).routes.some((r) =>
          r.url.includes("convert-your-overseas-driver-licence"),
        ),
      );
      const result = JSON.parse(
        (await call("How do I get a death certificate?")).content[0].text,
      );
      assert.equal(result.routes[0].id, "death");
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

test("Guide coverage and deduplication", () => {
  assert.equal(
    new Set([...services, ...guides].map((s) => s.url)).size,
    services.length + guides.length,
  );
  assert.ok(guides.length >= 290);
  for (const g of guides)
    assert.match(
      g.url,
      /^https:\/\/www\.govt\.nz\/browse\/[a-z0-9-]+\/[a-z0-9/-]+\/$/,
    );
});
for (const [topic, destination] of Object.entries({
  "get a copy of a death certificate": "death",
  "where can I get my marriage certificate": "marcert",
  "building consent": "building",
  "how do I register my first car": "road",
  "renew my car licence": "rego",
  "I bought a car change ownership": "car",
  "lost my drivers license": "lost",
  "pay a toll": "toll",
  "change my address with NZTA for car": "phone",
  "criminal record": "police",
  "organisation police vetting": "vet",
  "make an official information request": "oia",
  "complain about a government department": "complaint",
  "disability parking permit": "park",
  "child care subsidy": "childcare",
  "apply for social housing": "social",
  "help paying for power": "power",
  "contact Work and Income": "msd",
  "Māori land records": "pataka",
  "inherited Māori land": "succession",
  "Māori language school": "kura",
  "find kōhanga reo near me": "kohanga",
  "research my whakapapa": "whakapapa",
  "how to change my name": "name",
  "Māori voter registration": "roll",
  "where is my local marae": "iwi",
  "child passport": "passport",
  "get an IRD number for my child": "get-an-ird-number-for-your-child",
  "convert overseas licence": "convert-your-overseas-driver-licence",
  "learn te reo Māori": "te-reo-course",
  Whāngai: "whangai",
  "get legal aid": "legal-aid",
  "community services card": "community-services-card",
  "where to apply for divorce": "applying-for-a-divorce",
  "How do I find a GP": "find-a-doctor",
  "student loan repayment": "paying-back-your-student-loan",
  "report a scam": "report-scams",
  "how do I make a statutory declaration": "making-a-statutory-declaration",
  "change name on my passport": "changing-your-name-on-your-passport",
  "pay a speeding ticket": "pay-fines-speeding-parking-safety-camera",
  "apply for superannuation": "apply-for-nz-superannuation",
  "Kiwi saver": "kiwisaver-how-it-works-and-your-options",
  "child support": "child-support",
}))
  test(topic, () => {
    const out = find(topic);
    assert.equal(out.question, undefined);
    assert.equal(out.routes[0].id.split("/").at(-1), destination);
  });
for (const topic of [
  "police check",
  "register my car",
  "Māori services",
  "driver licence",
  "change my address",
  "work and income",
  "student loan",
  "certificate",
  "visa",
  "housing",
  "passport",
  "registration",
  "citizenship by descent",
]) {
  test("Clarify " + topic, () => assert.match(find(topic).question, /\?/));
}
for (const [topic, id] of Object.entries({
  "Wellington dog registration": "dog-wellington",
  "Wellington dog registration renewal": "renew-dog-wellington",
  "dog registration in Auckland": "council-auckland-council",
  "Upper Hutt dog registration Wellington": "council",
  "Hamilton building consent": "build-hamilton",
  "Wellington city building consent": "building",
  "Whānau Ora Wellington": "mahutonga",
  "Whanau Ora Auckland": "rangitamiro",
  "Whānau Ora South Island": "tauraki",
  "Whānau Ora Christchurch": "tauraki",
  "Whānau Ora Rotorua": "te-arawa",
  "rubbish collection": "council",
  "my first driver licence": "get-your-driver-licence",
  "new driver licence": "get-your-driver-licence",
  "how do I get a dog registered": "council",
}))
  test(topic, () =>
    assert.equal(find(topic).routes[0].id.split("/").at(-1), id),
  );
test("Keep location-specific and unrelated registration forms out of generic searches", () => {
  for (const topic of [
    "dog registration renewal",
    "Wellington region dog registration renewal",
    "Wellington Porirua dog registration renewal",
    "Lower Hutt Wellington dog renewal",
    "dog registration renewal Wellington Kāpiti",
    "dog registration renewal Wellington Masterton",
    "dog registration",
    "Wellington Porirua dog registration",
  ])
    assert.deepEqual(
      find(topic).routes.map((s) => s.id),
      ["council"],
    );
});
