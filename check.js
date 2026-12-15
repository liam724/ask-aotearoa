import { appendFileSync } from "node:fs";
import { councils } from "./councils.js";
import { guides, services } from "./services.js";
import { inspectPage, reviewRedirect, reviewReport } from "./link-review.js";

// Check all curated routes and one of eight batches of additional guides.
const week = Math.floor(Date.now() / (7 * 86400000));
const sampled = guides.filter((_, i) => i % 8 === week % 8);
const queue = [...services, ...sampled, ...councils];
const results = [];

async function inspect({ id, url }) {
  for (let hops = 0; ; hops++) {
    if (new URL(url).hostname === "www.govt.nz")
      await new Promise((r) => setTimeout(r, 1600));
    const response = await fetch(url, {
      signal: AbortSignal.timeout(12000),
      redirect: "manual",
    });
    if (response.status >= 300 && response.status < 400) {
      await response.body?.cancel();
      const location = response.headers.get("location");
      if (
        location &&
        new URL(location, url).hostname === "validate.perfdrive.com"
      )
        return { status: "blocked", reason: "Automated access challenge" };
      url = reviewRedirect(url, location, hops);
      continue;
    }
    if (!response.ok) {
      await response.body?.cancel();
      return inspectPage(id, response.status);
    }
    return inspectPage(id, response.status, await response.text());
  }
}

async function check() {
  while (queue.length) {
    const source = queue.shift();
    let result;
    try {
      result = await inspect(source);
    } catch (error) {
      result =
        error.cause?.code === "UND_ERR_HEADERS_OVERFLOW"
          ? {
              status: "review",
              reason: "Response headers too large for automated check",
            }
          : error.name === "TimeoutError"
            ? { status: "review", reason: "Timeout" }
            : { status: "failed", reason: error.cause?.code || error.message };
    }
    results.push({ ...source, ...result });
    if (result.status === "failed") process.exitCode = 1;
    const prefix =
      result.status === "failed"
        ? "::error::"
        : result.status === "review"
          ? "::warning::"
          : "";
    console.log(prefix + source.id, result.status, result.reason ?? "");
  }
}

console.log(
  "Checking curated routes, council websites and guide batch",
  (week % 8) + 1,
  "of 8",
);
await Promise.all([check(), check(), check()]);
const report = reviewReport(results);
console.log(report);
if (process.env.GITHUB_STEP_SUMMARY)
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, report + "\n");
