// Only these checked-in publisher settings can influence an outbound address.
// No redirects, URLs from XML, submitted search words or caller headers are used.
import agencies from "./data/agencies.json" with { type: "json" };
export const maps = new Map();
for (const [agency, config] of Object.entries(agencies)) {
  const { parts, host, slash } = config;
  for (let i = 1; i <= (parts ?? 1); i++) {
    const suffix = parts
      ? "/sitemap/SilverStripe-CMS-Model-SiteTree/" + i + (slash ? "/" : "")
      : "";
    const key = parts > 1 ? agency + "-" + i : agency;
    maps.set(key, {
      ...config,
      agency,
      url: "https://" + host + "/sitemap.xml" + suffix,
      part: parts ? i : null,
      sections: config.sections.split(" "),
    });
  }
}

export function permitted(map, path) {
  return (
    path.length <= 195 &&
    /^[a-z][a-z0-9-]*(?:\/[a-z0-9-]+)*(?:\.html|\/)?$/.test(path) &&
    !/(?:^|[-/])(?:20\d\d|previous|archive|archived|covid|news|kiosk|test|old|obsolete|expired|logout|login|admin|redirect|preview|unsubscribe|ignore|instructions|prompt|password-reset-token)(?:[-/.]|$)/.test(
      path,
    ) &&
    map.sections.some((s) => path === s || path.startsWith(s + "/"))
  );
}
export function parseMap(key, xml) {
  const map = maps.get(key);
  if (
    !map ||
    !xml.includes("<urlset") ||
    !xml.includes("</urlset>") ||
    /<!DOCTYPE|<!ENTITY|<html/i.test(xml)
  )
    throw Error("Invalid sitemap");
  const base =
    (map.legacy ? "http://" : "https://") + (map.destination ?? map.host) + "/";
  const paths = new Set();
  for (const [, url] of xml.matchAll(/<loc>\s*([^<\s]{1,300})\s*<\/loc>/g)) {
    if (!url.startsWith(base)) continue;
    const path = url.slice(base.length);
    if (permitted(map, path)) paths.add(path);
  }
  if (paths.size > 7000) throw Error("Unexpected sitemap size");
  return [...paths].sort();
}

export async function readMap(key, request, maintenance = false) {
  const map = maps.get(key);
  if (!map) throw Error("Unknown directory");
  const limit = maintenance ? 4_000_000 : 1_000_000;
  const response = await request(map.url, {
    // Workers rejects "error" on our compatibility date. Never follow a 3xx.
    redirect: "manual",
    signal: AbortSignal.timeout(maintenance ? 45000 : 5500),
    headers: { accept: "application/xml, text/xml" },
  });
  if (
    response.status !== 200 ||
    response.redirected ||
    !response.body ||
    Number(response.headers.get("content-length")) > limit
  ) {
    await response.body?.cancel();
    throw Error("Directory unavailable");
  }
  let size = 0,
    xml = "";
  const decoder = new TextDecoder("utf-8", { fatal: true });
  for await (const chunk of response.body) {
    size += chunk.byteLength;
    if (size > limit) throw Error("Oversize directory");
    xml += decoder.decode(chunk, { stream: true });
  }
  return parseMap(key, xml + decoder.decode());
}
