import index from "./data/agency-index.json" with { type: "json" };
import { maps, readMap } from "./sitemaps.js";
import { find } from "./search.js";
import { protectRoute } from "./discovery.js";
import { sourceGuidance } from "./source-search.js";
import { emergencyGuidance } from "./priorities.js";

export const liveIndexes = [...maps.keys()].filter(
  (k) => k !== "conservation" && index[k].paths.length,
);
const ignored = new Set(
  "are a an and at as by can do for from get have help how i in is it me my need new nz of on or please the to us what where which who with you your zealand".split(
    " ",
  ),
);
const normalize = (s) =>
  s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/\bfamily boost\b/g, "familyboost")
    .replace(/\bverification\b/g, "verified")
    .replace(/\bbecome\b/g, "becoming")
    .replace(
      /\b(?:switch|switching|compare|comparing|change|changing) (?:my |our )?(?:power|electricity) (?:compan(?:y|ies)|providers?|suppliers?|retailers?)\b/g,
      "compare switch",
    );
const words = (s) => [
  ...new Set(
    (normalize(s).match(/[a-z]{2,}/g) ?? []).filter((w) => !ignored.has(w)),
  ),
];
const byMap = Object.entries(index).map(([key, data]) => ({ key, ...data }));
const agencyWords = new Map(
  [...maps].map(([key, m]) => [key, new Set(words(m.name + " " + m.agency))]),
);
const extra = new Set([
  "apply",
  "application",
  "find",
  "online",
  "form",
  "contact",
  "service",
  "services",
  "about",
  "check",
  "information",
  "claim",
]);
const root = (w) => (w.length > 4 ? w.replace(/([^s])s$/, "$1") : w);

// Filter on the longest useful term before splitting URLs.
// Publisher names disambiguate e.g. "Disputes Tribunal apply online".
export function rank(keywords, sources = byMap, preferredUrl) {
  const query = words(keywords);
  if (!query.length) return [];
  // A secondary mention can look like an authoritative service. Defer
  // these topics to the existing specialist routes unless scoped further.
  if (
    query.includes("visa") ||
    query.includes("acc") ||
    query.join(" ") === "health"
  )
    return [];
  const best = [];
  const chosen = new Set();
  for (const { key, paths, indexedOn } of sources) {
    const map = maps.get(key);
    const brand = agencyWords.get(key);
    const topic = query.filter((w) => !brand.has(w));
    const brandHits = query.length - topic.length;
    const core = topic.filter((w) => !extra.has(w));
    const terms = (core.length ? core : topic.length ? topic : query).map(root);
    const longest = terms.reduce((a, b) => (a.length > b.length ? a : b));
    if (longest.length < 3 && terms.length === 1) continue;
    for (const path of paths) {
      if (!path.includes(longest)) continue;
      if (
        path.startsWith("contact-us/find-us/") &&
        !query.some(
          (w) =>
            path.split("/")[2]?.split("-").includes(w) &&
            ![
              "court",
              "family",
              "tribunal",
              "maori",
              "land",
              "district",
              "disputes",
            ].includes(w),
        )
      )
        continue;
      const clean = path.replace(/\/$|\.html$/, "");
      const last = clean.lastIndexOf("/");
      const title = clean.slice(last + 1);
      if (!brandHits && !topic.some((w) => title.includes(root(w)))) continue;
      if (
        !query.includes("privacy") &&
        /(?:^|\/)(privacy|terms-use)\//.test(path)
      )
        continue;
      if (
        path.startsWith("languages-alternate-formats/") &&
        !query.some((w) => path.split("/")[2]?.split("-").includes(w))
      )
        continue;
      const leaf = title.split("-").map(root);
      const near = clean
        .slice(clean.lastIndexOf("/", last - 1) + 1)
        .split(/[-/]/)
        .map(root);
      if (!terms.every((w) => near.includes(w))) continue;
      const titleHits = terms.filter((w) => leaf.includes(w)).length;
      if (
        !titleHits &&
        !brandHits &&
        !topic.some((w) => leaf.includes(root(w)))
      )
        continue;
      if (!core.length && !brandHits) continue;
      const hits = topic.filter((w) => leaf.includes(root(w))).length;
      const exactTitle = leaf.join(" ") === terms.join(" ");
      // Agency names can also be part of the task. Prefer "business plan"
      // over a financial plan, and NZBN itself over a passing mention.
      const brandInTitle = query.filter(
        (w) => brand.has(w) && leaf.includes(root(w)),
      ).length;
      const url = "https://" + (map.destination ?? map.host) + "/" + path;
      const score =
        (preferredUrl === url ? 12 : 0) +
        brandHits * 3 +
        brandInTitle * 6 +
        hits * 6 +
        titleHits * 2 +
        (exactTitle ? 4 : 0) -
        leaf.length * 0.16 -
        clean.length * 0.008 +
        (path.startsWith("products/a-z-benefits/") && exactTitle ? 3 : 0) -
        (path.includes("re-apply/") && !query.includes("again") ? 5 : 0);
      if ((best.length === 5 && score <= best[4].score) || chosen.has(url))
        continue;
      chosen.add(url);
      best.push({
        score,
        publisher: map.name,
        url,
        indexedOn,
        liveIndex: liveIndexes.includes(key) ? key : undefined,
      });
      best.sort((a, b) => b.score - a.score);
      if (best.length > 5) chosen.delete(best.pop().url);
    }
  }
  return best.map(({ score, ...lead }) => lead);
}

// Isolate-local backoff and bounded cache of public paths only. Never retain
// a Request, search, result, visitor identifier, or cross-request promise.
const recent = new Map();
async function current(key, request, cache) {
  const now = Date.now();
  const previous = cache.get(key);
  if (previous?.until > now) {
    if (!previous.paths) throw Error("Check unavailable");
    return previous;
  }
  cache.set(key, { until: now + 60000 });
  const paths = await readMap(key, request);
  const snapshot = index[key].paths;
  if (
    paths.length < snapshot.length * 0.8 ||
    paths.length > snapshot.length * 2 + 30
  )
    throw Error("Unexpected directory size");
  const entry = {
    paths,
    until: now + 900000,
    checkedAt: new Date().toISOString(),
  };
  cache.set(key, entry);
  return entry;
}

export async function government(
  { keywords, liveIndex },
  request,
  cache = recent,
) {
  const result = find(keywords);
  const first = result.routes[0];
  if (
    !first ||
    protectRoute(first.id) ||
    (result.fallback && !result.routes.some((r) => r.id === "govt"))
  )
    return { ...result, leads: [] };
  const guidance =
    emergencyGuidance +
    " " +
    sourceGuidance +
    " Prefer exact task matches. If no leads match, check the suggested routes or use find_nz_service. Never infer iwi membership.";

  // A reviewed route can boost a URL only among matches actually present
  // in this directory. A missing path must stay missing on a live check.
  const preferred = first.sourceReviewed ? first.url : undefined;
  const lookup = (sources) => rank(keywords, sources, preferred);
  const leads = lookup();
  const hints = result.fallback
    ? {}
    : { routes: result.routes, question: result.question };
  if (
    !request ||
    !liveIndex ||
    !leads.some((row) => row.liveIndex === liveIndex)
  )
    return {
      guidance:
        guidance +
        (liveIndex
          ? " No live check was made. Use only an index returned for these words."
          : ""),
      ...hints,
      mode: "snapshot",
      leads,
    };
  const map = maps.get(liveIndex);
  const source = map.url;
  try {
    const { paths, checkedAt } = await current(liveIndex, request, cache);
    const leads = lookup([
      { key: liveIndex, paths, indexedOn: checkedAt.slice(0, 10) },
    ]);
    return {
      mode: "live-sitemap",
      source,
      checkedAt,
      ...hints,
      leads,
      guidance:
        guidance +
        " Only this sitemap segment was read. Results may be cached for up to 15 minutes. Absence does not mean a service ended. No page contents or policy were verified.",
    };
  } catch {
    return {
      mode: "unavailable",
      source,
      ...hints,
      guidance:
        guidance +
        " Live check unavailable. These are older snapshot results only.",
      leads: lookup([{ key: liveIndex, ...index[liveIndex] }]),
    };
  }
}
