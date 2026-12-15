// Maintenance only. No visitor input or server code is needed for a refresh.
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import publishers from "./data/publishers.json" with { type: "json" };

export function allowed(host, path) {
  return (
    Object.hasOwn(publishers, host) &&
    path.length < 195 &&
    /^[a-z][a-z0-9-]*(?:\/[a-z0-9-]+)*(?:\.html|\/)?$/.test(path) &&
    !/(?:^|[-/])(?:20\d\d|previous|archive|covid|news|kiosk|test|old|obsolete|expired)(?:[-/.]|$)/.test(
      path,
    ) &&
    publishers[host].sections.some(
      (s) => path === s || path.startsWith(s + "/"),
    )
  );
}
async function download(url) {
  const response = await fetch(url, {
    redirect: "error",
    signal: AbortSignal.timeout(25000),
  });
  if (!response.ok) throw Error("Unavailable sitemap: " + response.status);
  const parts = [];
  let size = 0;
  for await (const part of response.body) {
    if ((size += part.length) > 4_000_000) throw Error("Oversize sitemap");
    parts.push(part);
  }
  return Buffer.concat(parts).toString();
}
const locations = (xml) =>
  Array.from(xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g), (m) => m[1]);
export async function collect(host, get = download) {
  if (!Object.hasOwn(publishers, host) || !/^www\.[a-z]+\.govt\.nz$/.test(host))
    throw Error("Unknown publisher");
  const base = "https://" + host + "/";
  const root = await get(base + "sitemap.xml");
  const paths = new Set();
  function add(xml) {
    if (!xml.includes("<urlset") || !xml.includes("</urlset>"))
      throw Error("Incomplete sitemap");
    for (const url of locations(xml)) {
      if (!url.startsWith(base)) continue;
      const path = url.slice(base.length);
      if (allowed(host, path)) paths.add(path);
    }
  }
  if (root.includes("<sitemapindex")) {
    const children = locations(root);
    if (
      !root.includes("</sitemapindex>") ||
      !children.length ||
      children.length > 18
    )
      throw Error("Unexpected index");
    for (const url of children) {
      if (
        !url.startsWith(base) ||
        !/^sitemap\.xml\/sitemap\/[A-Za-z-]+\/[1-9]\d?$/.test(
          url.slice(base.length),
        )
      )
        throw Error("Unexpected sitemap location");
      add(await get(url));
    }
  } else add(root);
  if (!paths.size || paths.size > 3000)
    throw Error("Unexpected number of service links");
  return [...paths].sort();
}

export async function refresh(previous, get) {
  const next = {};
  for (const host of Object.keys(publishers)) {
    const paths = await collect(host, get);
    const before = new Set(previous[host]?.paths || []);
    const removed = [...before].filter((p) => !paths.includes(p));
    const added = paths.filter((p) => !before.has(p));
    if (before.size && removed.length > before.size * 0.2)
      throw Error("Large removal, review publisher changes first");
    if (paths.length < 100) throw Error("Too few service links");
    console.log(
      host,
      paths.length,
      "pages,",
      added.length,
      "added,",
      removed.length,
      "removed",
    );
    if (added.length || removed.length) {
      console.log("::warning::Review updated public service paths for " + host);
      for (const p of added.slice(0, 20)) console.log("+", p);
      for (const p of removed.slice(0, 20)) console.log("-", p);
    }
    next[host] = { indexedOn: new Date().toISOString().slice(0, 10), paths };
  }
  return next;
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const file = "data/source-index.json";
  const previous = JSON.parse(await readFile(file, "utf8"));
  const next = await refresh(previous);
  await writeFile(file, JSON.stringify(next, null, 2) + "\n");
}
