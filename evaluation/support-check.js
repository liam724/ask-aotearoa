import assert from "node:assert/strict";
import { needs, programmes } from "../support.js";
import apps from "../data/applications.json" with { type: "json" };
import forms from "../data/forms.json" with { type: "json" };

// Use the MCP client so the transport, input schemas and serialized responses
// are tested together. This checks delivery against the reviewed files.
export async function checkSupport(call) {
  let questions = 0;
  for (const topic of needs) {
    const r = await call("explore_nz_support", {
      needs: [topic],
      access: "nzsl",
    });
    assert.ok(r.options.length || r.firstSteps.length, topic);
    assert.deepEqual(
      r.options.map((o) => o.programme).sort(),
      programmes.filter((p) => apps[p].needs.includes(topic)).sort(),
      topic,
    );
    assert.ok(r.help.length, topic);
  }
  for (const programme of programmes) {
    const r = await call("prepare_nz_application", { programme });
    assert.equal(r.url, apps[programme].url, programme);
    assert.deepEqual(r.checklist, apps[programme].checklist, programme);
    assert.deepEqual(
      r.forms.map((f) => f.code),
      apps[programme].forms ?? [],
      programme,
    );
  }
  for (const [form, f] of Object.entries(forms)) {
    const programme = programmes.find((p) => apps[p].forms?.includes(form));
    assert.ok(programme, form);
    for (const [q, expected] of Object.entries(f.questions)) {
      const r = await call("prepare_nz_application", {
        programme,
        form,
        question: Number(q),
      });
      assert.equal(r.formGuide.explanation, expected, form + " " + q);
      assert.equal(r.formGuide.url, f.url);
      assert.equal(r.formGuide.edition, f.edition);
      questions++;
    }
  }
  console.log(
    needs.length,
    "topics,",
    programmes.length,
    "checklists and",
    questions,
    "numbered questions matched the reviewed files.",
  );
}
