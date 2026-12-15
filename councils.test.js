import test from "node:test";
import assert from "node:assert/strict";
import { councils, matchCouncils } from "./councils.js";

const titles = (topic, regional = false) =>
  matchCouncils(topic, regional).map((c) => c.title);

test("complete official council coverage and stable HTTPS records", () => {
  assert.equal(councils.length, 78);
  assert.equal(councils.filter((c) => c.regional).length, 11);
  assert.equal(councils.filter((c) => !c.regional).length, 67);
  assert.equal(new Set(councils.map((c) => c.id)).size, 78);
  assert.equal(new Set(councils.map((c) => c.url)).size, 78);
  for (const council of councils) {
    assert.match(council.id, /^council-[a-z0-9-]+$/);
    assert.equal(new URL(council.url).protocol, "https:");
    assert.ok(council.aliases.includes(council.title));
    assert.ok(council.aliases.every((a) => typeof a === "string" && a.length));
    assert.equal(typeof council.regional, "boolean");
    assert.deepEqual(titles(council.title, council.regional), [council.title]);
  }
});

test("macrons, apostrophes, punctuation and reviewed te reo variants", () => {
  for (const topic of ["Tāmaki Makaurau rates", "Tamaki Makaurau council"]) {
    assert.deepEqual(titles(topic), ["Auckland Council"]);
  }
  assert.deepEqual(titles("Kirikiriroa dog registration"), [
    "Hamilton City Council",
  ]);
  assert.deepEqual(titles("Poneke rates"), ["Wellington City Council"]);
  assert.deepEqual(titles("Ōtepoti parking"), ["Dunedin City Council"]);
  assert.deepEqual(titles("Whakatu council"), ["Nelson City Council"]);
  assert.deepEqual(titles("Whangarei rubbish"), ["Whangārei District Council"]);
  assert.deepEqual(titles("Central Hawke's Bay rates"), [
    "Central Hawke’s Bay District Council",
  ]);
  assert.deepEqual(titles("Wanaka rates"), [
    "Queenstown Lakes District Council",
  ]);
});

test("overlapping district and region names never substitute jurisdictions", () => {
  assert.deepEqual(titles("South Waikato District Council"), [
    "South Waikato District Council",
  ]);
  assert.deepEqual(titles("South Waikato rates", true), []);
  assert.deepEqual(titles("Waikato district council rates"), [
    "Waikato District Council",
  ]);
  assert.deepEqual(titles("Waikato district council rates", true), []);
  assert.deepEqual(titles("Waikato regional council rates"), []);
  assert.deepEqual(titles("Waikato regional council rates", true), [
    "Waikato Regional Council",
  ]);
  assert.deepEqual(titles("Wellington river pollution", true), [
    "Greater Wellington Regional Council",
  ]);
  assert.deepEqual(titles("Wellington city council"), [
    "Wellington City Council",
  ]);
  assert.deepEqual(titles("Wellington city council", true), []);
  assert.deepEqual(titles("Greater Wellington regional council", true), [
    "Greater Wellington Regional Council",
  ]);
  assert.deepEqual(titles("Greater Wellington regional council"), []);
  assert.deepEqual(titles("Western Bay of Plenty council"), [
    "Western Bay of Plenty District Council",
  ]);
  assert.deepEqual(titles("Western Bay of Plenty council", true), []);
  assert.deepEqual(titles("Southland District Council"), [
    "Southland District Council",
  ]);
  assert.deepEqual(titles("Southland Regional Council", true), [
    "Environment Southland",
  ]);
  assert.deepEqual(titles("Upper Hutt council"), ["Upper Hutt City Council"]);
  assert.deepEqual(titles("Lower Hutt council"), ["Hutt City Council"]);
});

test("regional mode includes precisely the six unitary authorities", () => {
  const names = [
    "Auckland Council",
    "Chatham Islands Council",
    "Gisborne District Council",
    "Marlborough District Council",
    "Nelson City Council",
    "Tasman District Council",
  ];
  const actual = councils.filter(
    (c) => !c.regional && matchCouncils(c.title, true).includes(c),
  );
  assert.deepEqual(actual.map((c) => c.title).sort(), names.sort());
  for (const name of names) assert.deepEqual(titles(name, true), [name]);
});

test("unknown or ambiguous towns and partial words do not acquire a council", () => {
  for (const topic of [
    "",
    null,
    undefined,
    "Richmond rates",
    "Palmerston rates",
    "Hutt council",
    "unknown village",
    "Hamiltonian",
    "Mackenzie person",
    "Southland rates",
    "Manawatu rates",
  ])
    assert.deepEqual(titles(topic), []);
  assert.deepEqual(titles("Palmerston North rates"), [
    "Palmerston North City Council",
  ]);
  assert.deepEqual(titles("Hamilton and Dunedin council contacts"), [
    "Dunedin City Council",
    "Hamilton City Council",
  ]);
});
