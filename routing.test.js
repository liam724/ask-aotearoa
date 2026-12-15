import { test } from "node:test";
import assert from "node:assert/strict";
import { find } from "./search.js";

const ids = (topic) => find(topic).routes.map((r) => r.id);

// Check the whole list. A plausible first result can hide unrelated advice.
for (const [id, topics] of Object.entries({
  food: [
    "urgent food assistance",
    "I need help to pay for food",
    "food grant",
    "can't afford groceries",
    "help with kai",
    "Work and Income food grant",
  ],
  "emergency-housing": [
    "emergency housing",
    "nowhere to stay tonight",
    "I'm homeless",
    "no place to sleep tonight",
    "need urgent accommodation",
    "WINZ emergency housing",
  ],
  "stolen-vehicle": [
    "car stolen",
    "someone stole my van",
    "report vehicle theft",
    "my car was stolen from outside my house",
  ],
  "tax-return": [
    "file my individual tax return",
    "personal income tax returns",
  ],
  tax: ["company tax return"],
  "gst-return": ["GST return", "file a GST return"],
  "stolen-property": [
    "my wallet was stolen",
    "items stolen from my car",
    "stolen car number plates",
    "report stolen bike",
    "stolen licence plates",
  ],
  "myir-login": [
    "myIR password reset",
    "forgot myIR username",
    "locked out of myIR",
    "IRD login help",
    "forgot my IR password",
  ],
  "renew-dog-wellington": [
    "Wellington City dog re-registration",
    "Wellington dog reregistration",
    "Wellington annual dog registration",
    "renew dog rego in Wellington",
    "re-registering my dogs Wellington",
    "renewing dog registration in Wellington",
    "re-register my dog Wellington",
  ],
})) {
  for (const topic of topics)
    test(topic, () => {
      assert.deepEqual(ids(topic), [id]);
      assert.equal(find(topic).question, undefined);
    });
}

for (const topic of ["file my tax return", "submit income tax returns"]) {
  test(topic, () => {
    assert.match(find(topic).question, /individual.*\?/i);
    assert.deepEqual(ids(topic), ["tax-return", "tax"]);
  });
}

for (const [place, id] of Object.entries({
  "Tāmaki Makaurau": "rangitamiro",
  "Tamaki Makaurau": "rangitamiro",
  Ōtautahi: "tauraki",
  Otautahi: "tauraki",
  Ōtepoti: "tauraki",
  "Te Waipounamu": "tauraki",
}))
  test(place, () => assert.equal(ids("Whānau Ora " + place)[0], id));

for (const [topic, id] of Object.entries({
  "stolen drivers licence": "lost",
  "stolen passport": "passport",
  "RealMe password reset": "identity",
  "company annual return": "business",
  "public housing waiting list": "social",
  "first time Wellington dog registration": "dog-wellington",
  "help paying electricity bills": "power",
}))
  test(topic, () => assert.equal(ids(topic)[0], id));

for (const [topic, unrelated] of Object.entries({
  "food safety": ["food"],
  "food poisoning": ["food"],
  "food business registration": ["food"],
  "emergency passport": ["emergency-housing"],
  "urgent benefit": ["power"],
  "urgent housing repairs": ["emergency-housing"],
  "forgotten my password": ["identity", "myir-login"],
  "Tāmaki Makaurau parking": ["rangitamiro"],
  "myIR refund": ["myir-login", "tax-return"],
}))
  test("avoid false matches for " + topic, () => {
    for (const id of unrelated) assert.ok(!ids(topic).includes(id), id);
  });

test("keep both immediate needs", () => {
  assert.deepEqual(ids("I need emergency housing and food"), [
    "emergency-housing",
    "food",
  ]);
});

test("dog renewals give renewal instructions", () => {
  const route = find("renewing dog registration in Wellington").routes[0];
  assert.equal(
    route.url,
    "https://wellington.govt.nz/dogs-and-other-animals/dogs/register-your-dog/re-register-your-dog-online",
  );
  assert.match(route.step, /Web Reference/);
  assert.match(
    find("renew Auckland dog registration").routes[0].step,
    /dog registration renewal/,
  );
});

test("clarify first registration or renewal for Wellington City", () => {
  const topic = "Wellington dog registration";
  assert.match(find(topic).question, /first.*renew/);
  assert.deepEqual(ids(topic), ["dog-wellington", "renew-dog-wellington"]);
});
