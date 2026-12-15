import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { test } from "node:test";
import { publish } from "./.github/deploy-worker.mjs";

const config = JSON.parse(readFileSync("wrangler.jsonc", "utf8"));
const env = {
  CLOUDFLARE_ACCOUNT_ID: "1".repeat(32),
  CLOUDFLARE_API_TOKEN: "test-only",
  GITHUB_SHA: "a".repeat(40),
};
const source = "// " + env.GITHUB_SHA;
const expected = [
  ["subdomain", { subdomain: "ask-aotearoa-nz" }],
  [
    "scripts/ask-aotearoa/subdomain",
    { enabled: true, previews_enabled: false },
  ],
  [
    "scripts/ask-aotearoa/settings",
    { bindings: [], observability: { enabled: false } },
  ],
  ["scripts/ask-aotearoa", { id: "ask-aotearoa" }],
];

function fixture(overrides = {}) {
  const writes = [];
  let step = 0;
  const request = async (url, init) => {
    const [path, result] = expected[step++];
    assert.equal(
      url,
      "https://api.cloudflare.com/client/v4/accounts/" +
        env.CLOUDFLARE_ACCOUNT_ID +
        "/workers/" +
        path,
    );
    assert.equal(init.redirect, "error");
    assert.equal(init.headers.Authorization, "Bearer test-only");
    assert.equal(init.method, step === 4 ? "PUT" : "GET");
    if (init.method === "PUT") writes.push(init.body);
    return Response.json({ success: true, result: overrides[path] ?? result });
  };
  return { request, writes };
}

test("Only the Worker bundle and public metadata are uploaded to the existing service", async () => {
  const { request, writes } = fixture();
  await publish({ env, config, source, request });
  assert.equal(writes.length, 1);
  const [body] = writes;
  assert.deepEqual([...body.keys()], ["metadata", "worker.js"]);
  assert.equal(await body.get("worker.js").text(), source);
  assert.equal(body.get("worker.js").type, "application/javascript+module");
  const metadata = JSON.parse(await body.get("metadata").text());
  assert.deepEqual(metadata.bindings, []);
  assert.equal(metadata.main_module, "worker.js");
  assert.equal(metadata.logpush, false);
  assert.equal(metadata.observability.enabled, false);
  assert.equal(metadata.compatibility_date, config.compatibility_date);
  assert.deepEqual(metadata.compatibility_flags, config.compatibility_flags);
});

for (const [name, input, overrides, reason] of [
  ["missing credentials", { env: {} }, {}, /production environment/],
  ["different revision", { source: "old" }, {}, /revision/],
  [
    "wrong target",
    { config: { ...config, name: "other" } },
    {},
    /configuration/,
  ],
  [
    "wrong account",
    {},
    { subdomain: { subdomain: "another-account" } },
    /Wrong Cloudflare/,
  ],
  [
    "disabled endpoint",
    {},
    { "scripts/ask-aotearoa/subdomain": { enabled: false } },
    /workers.dev/,
  ],
  [
    "private bindings",
    {},
    {
      "scripts/ask-aotearoa/settings": { bindings: [{ type: "secret_text" }] },
    },
    /bindings/,
  ],
  [
    "unexpected logging",
    {},
    {
      "scripts/ask-aotearoa/settings": {
        bindings: [],
        observability: { enabled: true },
      },
    },
    /logging/,
  ],
])
  test("Refuse deployment with " + name, async () => {
    const { request, writes } = fixture(overrides);
    await assert.rejects(
      publish({ env, config, source, request, ...input }),
      reason,
    );
    assert.equal(writes.length, 0);
  });

test("Do not echo Cloudflare response details into public logs", async () => {
  const request = async () =>
    Response.json(
      { success: false, errors: [{ message: "private details" }] },
      { status: 403 },
    );
  await assert.rejects(
    publish({ env, config, source, request }),
    (error) =>
      error.message.includes("403") &&
      !error.message.includes("private details"),
  );
});
