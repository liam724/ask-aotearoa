// Maintenance only. Never execute remote data or grant this job write access.
// A failed publisher retains its previous snapshot and its original date.
import { createHash } from "node:crypto";
import { writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { maps, readMap } from "./sitemaps.js";
import index from "./data/agency-index.json" with { type: "json" };
import forms from "./data/forms.json" with { type: "json" };
import applications from "./data/applications.json" with { type: "json" };

export async function refreshDirectories(
  request = fetch,
  previous = index,
  report = console.warn,
) {
  const result = { ...previous };
  // One outstanding request per publisher and at most four publishers at a time.
  const queue = [
    ...new Set(Object.keys(previous).map((k) => maps.get(k).agency)),
  ];
  async function processAgency() {
    while (queue.length) {
      const agency = queue.shift();
      const keys = Object.keys(previous).filter(
        (k) => maps.get(k).agency === agency,
      );
      const batch = {};
      try {
        let total = 0;
        for (const k of keys) {
          const paths = await readMap(k, request, true);
          total += paths.length;
          batch[k] = {
            indexedOn: new Date().toISOString().slice(0, 10),
            paths,
          };
        }
        const before = new Set(keys.flatMap((k) => previous[k].paths));
        const after = new Set(keys.flatMap((k) => batch[k].paths));
        const removed = before.difference(after).size;
        const added = after.difference(before).size;
        if (
          !total ||
          removed > before.size * 0.2 ||
          total > before.size * 2 + 30
        )
          throw Error("Review sitemap coverage");
        if (removed || added)
          report(
            "::warning::Review " +
              agency +
              " (" +
              added +
              " new, " +
              removed +
              " removed)",
          );
        Object.assign(result, batch);
      } catch {
        report(
          "::warning::Keeping previous " +
            agency +
            " directory. Check sitemap structure and access.",
        );
      }
    }
  }
  await Promise.all(Array.from({ length: 4 }, processAgency));
  return result;
}

async function download(url) {
  try {
    return await readOnce(url);
  } catch {
    return await readOnce(url);
  }
}
async function readOnce(url) {
  const response = await fetch(url, {
    redirect: "error",
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) {
    await response.body?.cancel();
    throw Error("Unavailable");
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of response.body) {
    if ((size += chunk.byteLength) > 5_000_000) throw Error("Oversize");
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}
export async function checkGuidance(get = download) {
  const issues = [];
  for (const [id, row] of Object.entries(applications)) {
    try {
      const html = (await get(row.url)).toString();
      if (row.updated) {
        const date = html.match(
          /Updated on\s*<time[^>]*>([^<]+)<\/time>/i,
        )?.[1];
        if (
          date !== row.updated ||
          row.forms?.some((k) => !html.includes(new URL(forms[k].url).pathname))
        )
          issues.push(id);
      } else {
        for (const page of [html, (await get(row.register)).toString()]) {
          const date = page
            .replace(/<[^>]+>/g, " ")
            .match(/last updated\s*:?\s*(\d{1,2} [A-Za-z]+ \d{4})/i)?.[1];
          if (
            !date ||
            !Number.isFinite(Date.parse(date)) ||
            Date.parse(date + " UTC") > Date.parse(row.reviewedOn)
          )
            issues.push(id);
        }
      }
    } catch {
      issues.push(id);
    }
  }
  for (const [code, form] of Object.entries(forms)) {
    try {
      const hash = createHash("sha256")
        .update(await get(form.url))
        .digest("hex");
      if (hash !== form.sha256) issues.push(code);
    } catch {
      issues.push(code);
    }
  }
  return [...new Set(issues)];
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  if (process.argv.includes("--guidance")) {
    const issues = await checkGuidance();
    for (const id of issues)
      console.warn(
        "::warning::Check changed or inaccessible instructions for " + id,
      );
    if (issues.length) process.exitCode = 1;
  } else
    await writeFile(
      "data/agency-index.json",
      JSON.stringify(await refreshDirectories(), null, 2) + "\n",
    );
}
