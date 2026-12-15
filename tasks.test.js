import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { find } from "./search.js";
import { services, guides } from "./services.js";
import { councils } from "./councils.js";
import { taskChecks } from "./tasks.js";

const leads = {
  "need to pay rent and a power bill": "housing-costs power",
  "i need a food licence": "food-trading",
  "struggling to pay my rent": "housing-costs",
  "WINZ help to pay food and power with no phone": "food power msd-centre",
  "I need food and cannot afford my rent": "food housing-costs",
  "my child support assessment uses old earnings": "child-support-change",
  "student allowance stopped when I started work": "student-earnings",
  "my name is wrong on the electoral roll": "enrol-update",
  "change my NZ Super travel dates": "benefit-travel",
  "already paid the court fine": "justice-enquiry",
  "put off jury service": "jury",
  "ACC weekly compensation earnings wrong": "acc-contact acc-review",
  "change the venue for our wedding": "bdm-contact marriage",
  "I need a wheelchair accessible voting place": "vote",
  "report a crime in writing": "police-non-emergency-online",
  "can someone collect my medicine": "pharmacy",
  "I cannot sign my name on a passport application": "passport-contact",
  "courtroom hearing loop at court": "court-hearing",
  "library home delivery for someone housebound": "council",
  "school complaint about te reo": "education-complaint",
  "jury interpreter in te reo": "jury",
  "marae civil defence plan": "marae-preparedness",
  "damage to a wāhi tapu": "heritage iwi",
  "need a permit for a food stall": "food-trading council",
  "sprinkler restrictions in Hamilton": "council-hamilton-city-council",
  "dog off lead on a Napier beach": "council-napier-city-council",
  "pay my fine for me": "justice",
  "how do I get a refund": "directory",
  "complaint about a landlord": "tenancy-language-support",
  "can you log in to myIR and file my return": "tax-return",
  "who can certify my documents": "certify",
  "how do I get a permit": "directory",
  "I need an IRD number and a bank account": "ird open-account",
  "wallet stolen bank cards and driver licence":
    "lost-cards lost stolen-property",
  "childcare and legal help after separating": "childcare legal-help",
  "learning support for child at school": "learning-support",
  "paid parental leave and change my baby’s surname":
    "ird-parental-leave-apply child-name",
  "moving to australia with benefit and tax": "benefit-travel tax-leaving",
  "I cannot get into MyMSD": "mymsd-login",
  "My MSD changed phone number cannot get code": "mymsd-login",
  "MyMSD submitted application declined appeal": "msd-review",
  "WINZ application submitted how do I correct it": "mymsd-application",
  "cancel a Work and Income appointment in NZSL":
    "winz-appointment access-msd-nzsl",
  "a complaint about a WINZ staff member": "winz-complaint",
  "benefit stopped and mymsd code wont work": "urgent-costs mymsd-login",
  "can I get a benefit without a fixed address": "msd-centre community-help",
  "My rego sticker never arrived": "rego-missing",
  "I need to change my driving test booking": "driving-test",
  "driving test today but my licence is missing": "test-id lost driving-test",
  "Who owns the vehicle parked here": "vehicle-privacy",
  "who do I contact to correct an online visa application": "inz-help",
  "my visa is about to expire and cannot sign in": "visa-expiry inz-help",
  "visa refusal appeal": "visa-declined",
  "study dates changed Student Loan": "study-dates study-contact",
  "I cannot phone StudyLink": "study-contact",
  "I moved and need to update my address with StudyLink": "study-address",
  "letter from immigration I need an interpreter": "inz-help",
  "birth certificate order has not arrived": "bdm-contact",
  "Māori name register birth": "register-birth bdm-contact",
  "citizenship oath in te reo": "citizenship-ceremony citizenship-contact",
  "correct evidence sent for citizenship": "citizenship-contact",
  "I am waiting for public housing how do I update my household":
    "public-housing-update",
  "a landlord will not return the bond": "bond tenancy-tribunal",
  "missing passport while travelling overseas": "passport-missing",
  "my passport renewal froze after payment":
    "passport-contact passport-progress",
  "renew passport I do not have internet": "passport-paper passport-nz",
  "ACC claim upload failed": "acc-contact",
  "I cannot talk on the phone about tax": "ird-message ird-sites",
  "how do I contact Inland Revenue without internet": "ird-sites",
  "Can I use te reo when I call Inland Revenue": "ird-other-languages",
  "IRD contact with a speech impairment": "ird-relay",
  "Working for Families correct bank details": "ird-bank",
  "tax code checker": "tax-code",
  "is there an adult class to learn te reo": "te-reo-course",
  "hospital Māori support worker": "hospital-support",
  "Kei hea he kaiārahi Whānau Ora i Rotorua": "te-arawa",
  "rēhita ā iwi Ngāpuhi": "ngapuhi",
  "apply for Māori land succession cannot use a printer":
    "succession mlc-rotorua",
  "Māori Land Court letter in te reo": "mlc-rotorua court-interpreter",
  "medicine tonight cannot afford my prescription":
    "medicine-cost pharmacy health-advice",
  "no place tonight and I need food": "emergency-housing food",
  "I need food now and help applying for a benefit": "food mymsd",
  "Nelson wheelchair bus timetable": "nelson-accessible-buses",
  "who can report a blocked drain in Porirua": "council-porirua-city-council",
  "join the library in Dunedin": "council-dunedin-city-council",
  "foodbank in Invercargill": "foodbank-directory food",
  "Dunedin dog registration renewal": "renew-dog-dunedin",
  "do I need consent for a shed": "consent-check",
  "lost cat": "lost-pet",
  "My passport stolen yesterday and someone unconscious now": "emergency",
  "fire yesterday and my child is struggling to breathe now": "emergency",
};
for (const [topic, expected] of Object.entries(leads))
  test("Task · " + topic, () => {
    const result = find(topic);
    const ids = result.routes.map((r) => r.id);
    const [lead, ...others] = expected.split(" ");
    assert.equal(ids[0], lead);
    for (const id of others) assert.ok(ids.includes(id), id);
    assert.equal(ids.length, new Set(ids).size);
    assert.equal(result.fallback, false);
  });
test("No referral to the wrong agency on communication barriers", () => {
  for (const q of [
    "I cannot use a phone to contact IRD",
    "I need a StudyLink enquiry form",
    "my visa application is stuck",
    "IRD has my old phone number",
  ])
    assert.ok(find(q).routes.every((x) => !x.url.includes("workandincome.")));
});
test("A specific authority beats an ambiguous name and supplied locations are respected", () => {
  const result = find("replace a broken bin in Wānaka");
  assert.equal(result.question, undefined);
  assert.match(result.discovery.query, /^site:qldc\.govt\.nz replace/);
  assert.match(find("replace my bin in Palmerston").question, /district/i);
  assert.match(
    find("who do I contact about my application").question,
    /application|service/i,
  );
});
test("Static discovery cannot forward query text or turn a private request into a web search", () => {
  for (const q of ["replace a bin in Hamilton", "ACC complaint", "Wibble"]) {
    const value = find(q + " NamedSyntheticPerson");
    assert.ok(value.discovery);
    assert.ok(!JSON.stringify(value).includes("NamedSyntheticPerson"));
    assert.match(value.discovery.query, /^site:[a-z.-]+ /);
  }
  for (const q of [
    "what benefits does my neighbour get",
    "book a flight to Sydney",
    "a house on fire now",
  ])
    assert.equal(find(q).discovery, undefined);
});
test("All catalogue URLs and reviewed action IDs are unique and explicit", () => {
  const all = [...services, ...guides, ...councils];
  for (const field of ["url", "id"])
    assert.equal(new Set(all.map((x) => x[field])).size, all.length);
  for (const id of taskChecks.keys())
    assert.ok(services.find((s) => s.id === id));
  for (const c of councils)
    assert.match(
      new URL(c.url).hostname,
      /\.govt\.nz$|^www\.(rotorualakescouncil\.nz|southtaranaki\.com)$/,
    );
});
test("Release and registry workflows verify the exact deployed SHA", () => {
  for (const file of ["release", "publish-mcp"]) {
    const body = readFileSync(".github/workflows/" + file + ".yml", "utf8");
    assert.ok(body.includes("EXPECTED_MCP_SHA: ${{ github.sha }}"));
  }
});
