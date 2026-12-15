import test from "node:test";
import assert from "node:assert/strict";
import { find } from "./search.js";

for (const [question, first] of Object.entries({
  "How do I save my online benefit form and finish it later": "benefit-apply",
  "My benefit application was declined": "msd-review",
  "MyMSD email alerts": "msd-letters",
  "MSD letters in large print": "msd-formats",
  "How much Working for Families can I get calculator": "wff-estimate",
  "My MyMSD application was submitted": "mymsd-application",
  "Book a train Auckland to Wellington": "rail-book",
  "He tereina mai i Tāmaki Makaurau ki Pōneke": "rail-book",
  "Christchurch to Picton rail tickets": "rail-book",
  "Accessible TranzAlpine tickets": "rail-access",
  "Te Huia tickets": "te-huia",
  "Train from Hamilton to Auckland": "te-huia",
  "Palmerston North to Wellington train": "capital-connection",
  "Train from Masterton to Wellington": "metlink-journey",
  "Auckland local train": "at-journey",
  "Wellington train alerts": "metlink-travel",
  "Train disruption alerts in Auckland": "at-travel",
  "Wellington Total Mobility assessment": "metlink-mobility",
  "Challenge a declined paid parental leave application":
    "parental-payment-contact",
  "My disability means I need driving test adjustments": "driving-test",
  "My hearing makes it hard to contact the bond team":
    "tenancy-language-support",
  "I sent a birth registration and need to add a parent": "bdm-contact",
  "Citizenship in Easy Read": "citizenship-contact",
  "Kōhanga reo funding": "kohanga-trust",
  "Pūtea kōhanga reo": "kohanga-trust",
  "Who do I ask about making a Treaty claim": "waitangi-lodge",
  "Check the official Māori name of a place": "place-name",
  "I have started working for myself and need to tell Inland Revenue":
    "self-employed",
  "I leave hospital tomorrow and need home help and transport":
    "leaving-hospital",
  "No water in Napier": "council-napier-city-council",
  "Food needed tonight and train tickets": "food",
}))
  test("Next step for " + question, () =>
    assert.equal(find(question).routes[0].id, first),
  );

for (const question of [
  "How do I check and apply for benefits",
  "What financial help can my whānau get",
  "Apply for a benefit",
  "Birth certificate by post",
  "Order a marriage certificate",
  "Order a death certificate",
  "Book a train from Auckland to Wellington",
  "Northern Explorer with a wheelchair",
])
  test("Every step cites a returned source for " + question, () => {
    const r = find(question);
    assert.ok(r.plan?.length >= (r.routes[0].id === "rail-book" ? 1 : 2));
    for (const step of r.plan) {
      assert.ok(
        r.routes.some(
          (s) => s.id === step.source && s.url.startsWith("https://"),
        ),
      );
      assert.ok(r.routes.find((x) => x.id === step.source).step);
    }
  });

test("Separate an estimate, application, and a submitted or declined form", () => {
  assert.deepEqual(
    find("What financial help can my whānau get").plan.map((s) => s.source),
    ["support", "wff-estimate", "benefit-apply", "mymsd-application"],
  );
  for (const topic of [
    "MyMSD application status",
    "My benefit application was declined",
    "mymsd locked out",
    "My benefit application in NZSL",
    "apply for a benefit without internet",
    "urgent food grant",
  ])
    assert.equal(find(topic).plan, undefined, topic);
  assert.match(find("MyMSD email alerts").routes[0].step, /replace postal/);
  assert.match(find("alerts about new benefits").guidance, /cannot monitor/);
  assert.match(find("Te Huia tickets").routes[0].step, /does not reserve/);
  assert.match(
    find("change an existing Northern Explorer ticket").routes[0].step,
    /before paying again/,
  );
  assert.match(
    find("I need a visa and tax number for a job")
      .routes.map((s) => s.id)
      .join(" "),
    /^immigration ird$/,
  );
});
test("Urgency and uncertainty take priority over a routine transaction", () => {
  assert.match(find("I need to book a train").question, /stations/);
  assert.match(
    find("My car was towed and my child is waiting at school").guidance,
    /safe collection/,
  );
  assert.match(
    find("My water has stopped and an elderly neighbour also has none")
      .routes[0].step,
    /supplier/,
  );
  assert.match(find("No water in Napier").discovery.query, /outage/);
  for (const q of [
    "I got a letter saying I owe money",
    "How do I get a copy of my records",
    "Can I claim compensation for this",
    "Where can I apply for a resident parking permit",
    "Can I put a skip on the road",
    "How can I report loud music from next door",
  ])
    assert.ok(find(q).question, q);
  assert.equal(find("Train while you work").plan, undefined);
  assert.equal(find("House on fire now need to book a train").plan, undefined);
  assert.match(
    find("House on fire now need to book a train").routes[0].step,
    /call 111/i,
  );
});
test("Plans and searches never interpolate the question", () => {
  for (const q of [
    "Book a train Auckland to Wellington",
    "order birth certificate",
    "check and apply for benefits",
  ]) {
    const r = find(q + " FictionalToken");
    assert.ok(r.plan);
    assert.doesNotMatch(JSON.stringify(r), /FictionalToken/i);
  }
});
