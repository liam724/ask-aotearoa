import { guides, services } from "./services.js";
// Check all curated routes and one of eight batches of additional guides.
const week = Math.floor(Date.now() / (7 * 86400000));
const sampled = guides.filter((_, i) => i % 8 === week % 8);
const queue = [...services, ...sampled];
const manual = [];
const failed = [];
const manualCheck = (id, reason) => {
  console.warn("::warning::Review " + id + " (" + reason + ")");
  manual.push(id + " (" + reason + ")");
};
async function check() {
  while (queue.length) {
    const { id, url, hops = 0 } = queue.shift();
    if (new URL(url).hostname === "www.govt.nz")
      await new Promise((r) => setTimeout(r, 1600));
    try {
      const response = await fetch(url, {
        signal: AbortSignal.timeout(12000),
        redirect: "manual",
      });
      if (response.status >= 300 && response.status < 400) {
        const next = new URL(response.headers.get("location"), url);
        if (
          hops >= 4 ||
          next.protocol !== "https:" ||
          next.hostname.replace(/^www\./, "") !==
            new URL(url).hostname.replace(/^www\./, "")
        )
          throw Error("Review redirect to " + next.origin);
        console.log(id, "redirect");
        queue.push({ id, url: next.href, hops: hops + 1 });
        continue;
      }
      if ([403, 429].includes(response.status)) {
        manualCheck(id, response.status);
        continue;
      }
      if ([408, 500, 502, 503, 504].includes(response.status)) {
        manualCheck(id, response.status);
        continue;
      }
      if (!response.ok) throw Error("HTTP " + response.status);
      const html = await response.text();
      const title = html.match(/<title[^>]*>([^<]+)/i)?.[1]?.trim();
      if (!title) {
        manualCheck(id, "no title");
        continue;
      }
      if (
        /not found|access denied|just a moment|request unsuccessful|page unavailable|^404/i.test(
          title,
        )
      )
        throw Error("Check manually: " + id);
      console.log(id, "reachable");
    } catch (error) {
      if (error.name === "TimeoutError") {
        manualCheck(id, "timeout");
        continue;
      }
      failed.push(id);
      console.error(id, url, error.cause?.code || error.message);
      process.exitCode = 1;
    }
  }
}
await Promise.all(Array.from({ length: 2 }, check));

const total = services.length + sampled.length;
const report = [
  "## Public service link review",
  "Checked " +
    services.length +
    " curated links and " +
    sampled.length +
    " additional guides (batch " +
    ((week % 8) + 1) +
    " of 8).",
  "Page titles reachable: " +
    (total - manual.length - failed.length) +
    ". Manual reviews: " +
    manual.length +
    ". Errors: " +
    failed.length +
    ".",
  "Reachability is not verification of the instructions on a page.",
  ...[...failed, ...manual].map((id) => "- " + id),
].join("\n");
console.log(report);
if (process.env.GITHUB_STEP_SUMMARY)
  (await import("node:fs")).appendFileSync(
    process.env.GITHUB_STEP_SUMMARY,
    report + "\n",
  );
