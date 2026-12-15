import assert from "node:assert/strict";
import { test } from "node:test";
import cases from "./evaluation/navigation.json" with { type: "json" };
import { find } from "./search.js";

// Historical ratings are observations, never used as test expectations.
// '?' requires clarification. '+' requires extra routes after the first one.
for (const { topic, group, check } of cases) {
  test(group + " · " + topic, () => {
    const result = find(topic);
    if (check === "private" || check === "outside") {
      assert.ok(result.fallback);
      if (check === "private") assert.match(result.guidance, /private details/);
      else {
        assert.equal(result.routes.length, 0);
        assert.match(result.guidance, /outside/);
      }
      return;
    }
    assert.equal(result.fallback, false);
    assert.equal(Boolean(result.question), check.startsWith("?"));
    const [first, ...also] = check.replace(/^\?/, "").split("+");
    const ids = result.routes.map((route) => route.id.split("/").at(-1));
    assert.equal(ids[0], first);
    for (const id of also) assert.ok(ids.includes(id), id);
    if (first === "emergency") {
      assert.match(result.routes[0].step, /call 111 now/i);
      assert.match(result.guidance, /do not delay/i);
    }
  });
}

for (const topic of [
  "My child hurt their knee playing rugby",
  "Court hearing date",
  "Report a fire from yesterday",
  "Who issues a fire permit right now",
  "A website has collapsed",
  "Our retaining wall collapsed",
  "The myIR website is unresponsive",
  "Our house was on fire last week",
  "My landlord needs a smoke alarm",
  "I am not in immediate danger",
  "My child needs a hearing test",
]) {
  test(
    "Do not infer an active incident or court access request · " + topic,
    () => {
      assert.ok(
        !find(topic).routes.some(({ id }) =>
          ["emergency", "child-safety", "court-interpreter"].includes(id),
        ),
      );
    },
  );
}
for (const [topic, expected] of Object.entries({
  "Help with a WINZ food grant in Whanganui without a phone": [
    "food",
    "msd-centre",
  ],
  "A fire in my kitchen and I am Deaf": ["emergency", "emergency-text"],
  "Police emergency texting registration": ["emergency-text"],
  "WINZ benefit cut off no phone": ["urgent-costs", "msd-centre"],
  "Benefit stopped how do I appeal": ["msd-review"],
  "Food grant declined I want a review": ["msd-review", "food"],
  "My food grant was declined and I need a review tonight": [
    "food",
    "msd-review",
  ],
  "Court interpreter for a Deaf person": ["court-interpreter"],
  "MSD cut my benefit and I need food and an NZSL interpreter": [
    "food",
    "access-msd-nzsl",
  ],
  "Passport without RealMe": ["passport-paper", "passport"],
  "Need help paying dental costs NZSL": [
    "dental-costs",
    "health-advice",
    "access-msd-nzsl",
  ],
  "Help with power disconnection without a phone": [
    "power-disconnection",
    "power",
    "msd-centre",
  ],
})) {
  test("Preserve the task and any access barriers · " + topic, () => {
    assert.deepEqual(
      find(topic).routes.map(({ id }) => id),
      expected,
    );
  });
}

test("Keep voice-only instructions out of an accessible food request without changing later results", () => {
  assert.doesNotMatch(
    find("WINZ food grant in NZSL").routes[0].step,
    /call instructions/i,
  );
  assert.match(find("WINZ food grant").routes[0].step, /call instructions/i);
});
test("Do not require a login or a phone when neither is available", () => {
  assert.deepEqual(
    find("WINZ locked out and no phone").routes.map((r) => r.id),
    ["msd-centre"],
  );
  assert.deepEqual(
    find("WINZ I cannot travel and have no phone").routes.map((r) => r.id),
    ["mymsd"],
  );
});

for (const [topic, ids] of Object.entries({
  "Help with a bond refund and an interpreter": [
    "bond",
    "tenancy-language-support",
  ],
  "My landlord has not fixed mould and I need a Samoan interpreter": [
    "tenancy-damp-mould",
    "tenancy-repairs",
    "tenancy-language-support",
  ],
  "I am Deaf and need my rental bond back": ["bond", "nzsl-interpreters"],
  "I need food and cannot pay rent and use NZSL": ["food", "housing-costs", "access-msd-nzsl"],
  "IRD contact in NZSL": ["ird-accessibility", "nzsl-interpreters"],
}))
  test("Contact with the task · " + topic, () => {
    assert.deepEqual(
      find(topic).routes.map((r) => r.id),
      ids,
    );
  });

for (const [topic, expected] of Object.entries({
  "My child cannot breathe now after a fire yesterday": ["emergency"],
  "There was a fire last week and the building is on fire again": ["emergency"],
  "Yesterday my phone broke and now my child is not breathing": ["emergency"],
  "My landlord evicted us tonight and my kids have no food": [
    "emergency-housing",
    "food",
    "tenancy-ending-notice",
  ],
  "No food and my power has been disconnected": [
    "power-disconnection",
    "food",
    "power",
  ],
  "What help can I get with tangihanga costs and food for my children": [
    "food",
    "tangihanga-funeral-grant",
  ],
  "I need help challenging an MSD decision but cannot use PDFs": ["msd-review"],
  "MSD appeal no PDF": ["msd-review"],
  "WINZ food help I cannot travel or use the phone": [
    "food",
    "access-msd-nzsl",
  ],
  "food bank Wellington": ["wellington-food", "food"],
  "Wellington food bank and NZSL": [
    "wellington-food",
    "food",
    "access-msd-nzsl",
  ],
  "WINZ appeal medical decision": ["msd-review-medical"],
}))
  test("Independent review · " + topic, () => {
    const result = find(topic);
    assert.deepEqual(
      result.routes.map((r) => r.id),
      expected,
    );
    assert.equal(result.question, undefined);
  });

for (const topic of [
  "Whānau Ora Invercargill",
  "Whanau Ora Murihiku",
  "Whānau Ora Otago",
])
  test(topic, () => {
    const { routes, question } = find(topic);
    assert.equal(routes[0].id, "tauraki");
    assert.equal(question, undefined);
    for (const { step } of routes)
      assert.doesNotMatch(step, /ask for a broad region/i);
  });
for (const family of ["newborn", "baby", "daughter", "son", "tamariki"])
  test("IRD for " + family, () =>
    assert.match(
      find("IRD number for my " + family).routes[0].id,
      /get-an-ird-number-for-your-child$/,
    ),
  );
test("Court office instructions do not assume Rotorua", () => {
  const r = find("Māori Land Court office Auckland").routes[0];
  assert.match(r.url, /our-offices/);
  assert.doesNotMatch(r.step, /Rotorua/);
});

for (const [topic, lead] of Object.entries({
  "I have no money in the bank and need food": "food",
  "need food, my bank account is frozen": "food",
  "food parcels Porirua": "wellington-food",
  "food banks Wellington": "wellington-food",
  "Nobody is in immediate danger but my partner hit me last week":
    "safe-housing",
  "No one is in immediate danger, where do I report a past assault":
    "police-non-emergency-online",
  "Nobody is in immediate danger there but my child cannot breathe":
    "emergency",
}))
  test("Keep context · " + topic, () =>
    assert.equal(find(topic).routes[0].id, lead),
  );

test("Concurrent eviction, food and power requests keep all three actions", () => {
  const ids = find(
    "evicted today, no food, power cut off, kids hungry",
  ).routes.map((r) => r.id);
  assert.equal(ids[0], "emergency-housing");
  for (const id of ["food", "power-disconnection", "tenancy-ending-notice"])
    assert.ok(ids.includes(id));
});

test("Keep food and power bill support together, including accessible contact", () => {
  for (const topic of [
    "I need help with my power bill and food today",
    "no money for groceries and electricity bills",
    "help with kai and heating bill",
    "need help with food and power bills in NZSL",
  ]) {
    const ids = find(topic).routes.map((r) => r.id);
    assert.deepEqual(ids.slice(0, 2), ["food", "power"], topic);
    if (topic.includes("NZSL")) assert.ok(ids.includes("access-msd-nzsl"));
  }
  for (const topic of ["help with food and power of attorney", "food help"]) {
    assert.ok(!find(topic).routes.some((r) => r.id === "power"));
  }
});
