// The only step with Cloudflare credentials. Never execute the bundle or
// import project dependencies here. Upload the tested module as inert data.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export async function publish({ env, config, source, request = fetch }) {
  const {
    CLOUDFLARE_ACCOUNT_ID: account,
    CLOUDFLARE_API_TOKEN: token,
    GITHUB_SHA: sha,
  } = env;
  if (!token?.trim() || !/^[a-f0-9]{32}$/i.test(account ?? "")) {
    throw Error(
      "Set CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN in the production environment.",
    );
  }
  if (!/^[0-9a-f]{40}$/.test(sha ?? "") || !source.includes(sha)) {
    throw Error("Worker bundle is missing the expected Git revision.");
  }
  const name = "ask-aotearoa";
  if (
    config.name !== name ||
    config.main !== "worker.js" ||
    config.observability?.enabled !== false ||
    config.workers_dev !== true ||
    config.preview_urls !== false
  ) {
    throw Error(
      "Unexpected Worker configuration. Review the deployment before continuing.",
    );
  }

  async function api(path, body) {
    const response = await request(
      `https://api.cloudflare.com/client/v4/accounts/${account}/workers/${path}`,
      {
        method: body ? "PUT" : "GET",
        headers: { Authorization: `Bearer ${token}` },
        redirect: "error",
        signal: AbortSignal.timeout(60000),
        body,
      },
    );
    const data = await response.json().catch(() => null);
    // API errors can contain account details. Keep them out of public logs.
    if (!response.ok || !data?.success || !data.result) {
      throw Error(
        `Cloudflare request failed for ${path} (HTTP ${response.status}).`,
      );
    }
    return data.result;
  }

  const script = `scripts/${name}`;
  if ((await api("subdomain")).subdomain !== "ask-aotearoa-nz") {
    throw Error("Wrong Cloudflare account. Refusing to deploy.");
  }
  const host = await api(script + "/subdomain");
  if (!host.enabled || host.previews_enabled) {
    throw Error(
      "Check the existing workers.dev URL and turn off preview URLs.",
    );
  }
  const settings = await api(script + "/settings");
  if (
    !Array.isArray(settings.bindings) ||
    settings.bindings.length ||
    settings.logpush ||
    settings.observability?.enabled
  ) {
    throw Error(
      "Unexpected bindings or logging. Review the existing Worker before deploying.",
    );
  }

  const form = new FormData();
  const metadata = {
    main_module: config.main,
    compatibility_date: config.compatibility_date,
    compatibility_flags: config.compatibility_flags,
    bindings: [],
    logpush: false,
    observability: { enabled: false },
  };
  form.set(
    "metadata",
    new Blob([JSON.stringify(metadata)], { type: "application/json" }),
    "metadata.json",
  );
  form.set(
    config.main,
    new Blob([source], { type: "application/javascript+module" }),
    config.main,
  );
  await api(script, form);
  console.log("Worker update accepted. Checking the public service next.");
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  await publish({
    env: process.env,
    config: JSON.parse(readFileSync("wrangler.jsonc", "utf8")),
    source: readFileSync("dist/worker.js", "utf8"),
  });
}
