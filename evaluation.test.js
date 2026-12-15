// Fixed before changing the matcher. See EVALUATION.md for scope and limitations.
import { test } from "node:test";
import assert from "node:assert/strict";
import { find } from "./search.js";

const cases = [
  { group: "Urgent support", topic: "Can't afford groceries", lead: "food" },
  { group: "Urgent support", topic: "We have run out of kai", lead: "food" },
  {
    group: "Urgent support",
    topic: "where can I get a food grant from WINZ",
    lead: "food",
  },
  {
    group: "Urgent support",
    topic: "I've got nowhere to sleep tonight",
    lead: "emergency-housing",
  },
  {
    group: "Urgent support",
    topic: "I have to sleep in my car tonight",
    lead: "emergency-housing",
  },
  {
    group: "Urgent support",
    topic: "I need somewhere to stay tonight with my kids",
    lead: "emergency-housing",
  },
  {
    group: "Urgent support",
    topic: "help paying my electricity bill",
    lead: "power",
  },
  {
    group: "Urgent support",
    topic: "I need money for kai and a place to sleep tonight",
    lead: "emergency-housing",
    also: "food",
  },
  {
    group: "Māori services",
    topic: "Whānau Ora Tāmaki Makaurau",
    lead: "rangitamiro",
  },
  { group: "Māori services", topic: "whanau ora otautahi", lead: "tauraki" },
  {
    group: "Māori services",
    topic: "Whānau Ora navigator in Te Whanganui-a-Tara",
    lead: "mahutonga",
  },
  {
    group: "Māori services",
    topic: "where can I find my iwi office",
    lead: "iwi",
  },
  {
    group: "Māori services",
    topic: "I inherited a share in Māori land",
    lead: "succession",
  },
  { group: "Māori services", topic: "search Pataka Whenua", lead: "pataka" },
  { group: "Māori services", topic: "kei hea te kohanga reo", lead: "kohanga" },
  {
    group: "Māori services",
    topic: "provider for kaupapa Maori health care",
    lead: "hauora",
  },
  { group: "Everyday tasks", topic: "get my rental bond back", lead: "bond" },
  {
    group: "Everyday tasks",
    topic: "How do I register the birth of my pēpi",
    lead: "register-birth",
  },
  {
    group: "Everyday tasks",
    topic: "get my kid an IRD number",
    lead: "get-an-ird-number-for-your-child",
  },
  {
    group: "Everyday tasks",
    topic: "how do I renew my car rego",
    lead: "rego",
  },
  {
    group: "Everyday tasks",
    topic: "I've just bought a used car",
    lead: "car",
  },
  {
    group: "Everyday tasks",
    topic: "I need a police check",
    lead: "police",
    also: "vet",
    clarify: true,
  },
  {
    group: "Everyday tasks",
    topic: "I need my own criminal record",
    lead: "police",
  },
  {
    group: "Everyday tasks",
    topic: "pay my speeding fine",
    lead: "pay-fines-speeding-parking-safety-camera",
  },
  {
    group: "Access barriers",
    topic: "I can't log in to myIR",
    lead: "myir-login",
  },
  {
    group: "Access barriers",
    topic: "forgot my RealMe password",
    lead: "realme-help",
  },
  { group: "Access barriers", topic: "renew my passprot", lead: "passport" },
  {
    group: "Access barriers",
    topic: "I lost my drivers lisence",
    lead: "lost",
  },
  {
    group: "Access barriers",
    topic: "call WINZ without going online",
    lead: "msd",
  },
  {
    group: "Access barriers",
    topic: "get a mobility parking permit",
    lead: "park",
  },
  {
    group: "Access barriers",
    topic: "contact Work and Income in NZSL",
    lead: "access-msd-nzsl",
  },
  {
    group: "Access barriers",
    topic: "I need an interpreter to talk to Work and Income",
    lead: "access-msd-interpreter",
  },
  { group: "Wrong turns", topic: "my car was stolen", lead: "stolen-vehicle" },
  {
    group: "Wrong turns",
    topic: "my phone was stolen from my car",
    lead: "stolen-property",
  },
  { group: "Wrong turns", topic: "my passport was stolen", lead: "passport-missing" },
  { group: "Wrong turns", topic: "file a GST return", lead: "gst-return" },
  {
    group: "Wrong turns",
    topic: "I want to make an official information request",
    lead: "oia",
  },
  {
    group: "Wrong turns",
    topic: "how do I challenge a WINZ decision",
    lead: "msd-review",
  },
  {
    group: "Wrong turns",
    topic: "where can I check food safety",
    lead: "food-health-and-safety",
  },
  { group: "Wrong turns", topic: "Book me a flight to Sydney", fallback: true },
];

for (const {
  group,
  topic,
  lead,
  also,
  clarify = false,
  fallback = false,
} of cases) {
  test(group + " · " + topic, () => {
    const result = find(topic);
    assert.equal(result.fallback, fallback);
    if (fallback) return;
    const ids = result.routes.map((r) => r.id.split("/").at(-1));
    assert.equal(ids[0], lead);
    if (also) assert.ok(ids.includes(also));
    assert.equal(Boolean(result.question), clarify);
  });
}
