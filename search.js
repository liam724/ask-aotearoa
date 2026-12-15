import { services, guides } from "./services.js";
import { decisions, guidance } from "./navigation.js";
const equivalents = new Map(
  Object.entries({
    licences: "licence",
    license: "licence",
    drivers: "driver",
    passports: "passport",
    visas: "visa",
    children: "child",
    kids: "child",
    fines: "fine",
    paying: "pay",
    applying: "apply",
    registering: "register",
    certificates: "certificate",
    renewals: "renew",
    renewal: "renew",
    bills: "bill",
    changing: "change",
    checks: "check",
    replacement: "replace",
    pensions: "pension",
    super: "superannuation",
    elections: "election",
    holiday: "holidays",
    loans: "loan",
    schools: "school",
    doctors: "doctor",
    voting: "vote",
    records: "record",
    learning: "learn",
    replacing: "replace",
    repaying: "repay",
    scam: "scams",
    visiting: "visit",
  }),
);
const skip = new Set(
  "a the and for to in of at on how do i my me can need where is get find nz new zealand want please you help with or are an what who which online service services govt government apply request application form forms department have about do does if as your by when from this that it would like could should we am our us some near go".split(
    " ",
  ),
);
const words = (text) =>
  new Set(
    (
      text
        .toLowerCase()
        .normalize("NFD")
        .replace(/\p{M}/gu, "")
        .replace(/['’]s\b/g, "")
        .match(/[a-z0-9]+/g) ?? []
    )
      .filter((w) => !skip.has(w))
      .map((w) => equivalents.get(w) ?? w),
  );
// A place-specific form must never win on the service name alone.
const regional = new Map([
  ["build-hamilton", words("hamilton")],
  [
    "rangitamiro",
    words("rangitamiro auckland waikato hauraki taupo northland"),
  ],
  [
    "mahutonga",
    words(
      "mahutonga wellington waiariki taranaki manawatu whanganui tairawhiti",
    ),
  ],
  ["tauraki", words("tauraki kaituhwana christchurch dunedin nelson")],
]);
const all = [...services, ...guides];
const index = all.map((service) => {
  const title = words(service.title);
  const terms = new Set([...title, ...words(service.aliases)]);
  return { service, title, terms };
});
const freq = new Map();
for (const { terms } of index)
  for (const w of terms) freq.set(w, 1 + (freq.get(w) ?? 0));
const weak = new Set(
  "public local office first check number card register change organisation child pay fee cost support copy details date address information contact contacts renewal record permit legal issue other personal community home update people family time right work access buy order provide dates self start getting system".split(
    " ",
  ),
);
const decisionsByTopic = decisions.map(([a, b, exclude, question, ids]) => ({
  a: words(a),
  b: words(b),
  exclude: words(exclude),
  question,
  ids: ids.split(" "),
}));
function route(service) {
  const { aliases, ...data } = service;
  return {
    ...data,
    searchScope: "site:" + new URL(service.url).hostname.replace(/^www\./, ""),
  };
}
export function find(topic) {
  const keys = words(topic);
  if (/\bnew driv(?:er|ers|ing) licen[cs]e\b/i.test(topic)) keys.add("first");
  if (
    keys.has("dog") &&
    ["register", "registered", "registration", "renew"].some((w) => keys.has(w))
  ) {
    const local =
      keys.has("wellington") &&
      !["renew", "hutt", "porirua", "kapiti", "wairarapa", "region"].some((w) =>
        keys.has(w),
      );
    return {
      fallback: false,
      guidance,
      routes: [
        route(
          services.find((s) => s.id === (local ? "dog-wellington" : "council")),
        ),
      ],
    };
  }
  const any = (set) => [...set].some((w) => keys.has(w));
  const exact = guides.find(
    (s) => s.title.toLowerCase() === topic.trim().toLowerCase(),
  );
  if (exact) return { fallback: false, guidance, routes: [route(exact)] };
  const choice = decisionsByTopic.find(
    (d) => any(d.a) && (!d.b.size || any(d.b)) && !any(d.exclude),
  );
  if (choice)
    return {
      fallback: false,
      question: choice.question,
      guidance,
      routes: choice.ids.map((id) => route(services.find((s) => s.id === id))),
    };
  const matches = [];
  for (const { service, title, terms } of index) {
    if (service.id === "dog-wellington") continue;
    const region = regional.get(service.id);
    if (region) {
      const south =
        service.id === "tauraki" && keys.has("south") && keys.has("island");
      if (!any(region) && !south) continue;
      if (
        service.id === "build-hamilton" &&
        !(keys.has("building") && keys.has("consent"))
      )
        continue;
      if (
        ["rangitamiro", "mahutonga", "tauraki"].includes(service.id) &&
        ![
          "rangitamiro",
          "mahutonga",
          "tauraki",
          "kaituhwana",
          "navigator",
        ].some((k) => keys.has(k)) &&
        !(keys.has("whanau") && keys.has("ora"))
      )
        continue;
    }
    let score = 0,
      matched = 0,
      distinctive = false;
    for (const w of keys) {
      if (!terms.has(w)) continue;
      matched++;
      if (!weak.has(w)) distinctive = true;
      score += (title.has(w) ? 1.3 : 1) / freq.get(w) ** 0.22;
    }
    if (!matched || (matched === 1 && !distinctive && title.size !== 1))
      continue;
    const guide = service.id.startsWith("guide/");
    if (
      guide &&
      !service.aliases &&
      matched === 1 &&
      title.size > 1 &&
      ![...keys].some((w) => title.has(w) && freq.get(w) === 1)
    )
      continue;
    if (guide && !service.aliases && title.size > matched * 2 + 1) continue;
    score *= matched * (guide ? 1 : 1.33);
    if (
      guide &&
      service.aliases &&
      matched === 1 &&
      ["gp", "wof", "cof", "nzeta"].some((k) => keys.has(k) && terms.has(k))
    )
      score *= 2;
    if (guide && matched === keys.size && title.size === keys.size)
      score *= 1.03;
    if (!guide && new URL(service.url).pathname !== "/") score *= 1.15;
    if (service.id === "ird") score *= 1.15;
    if (
      service.id === "papakainga" &&
      !any(new Set(["maori", "papakainga", "whenua", "kainga"]))
    )
      continue;
    if (guide && service.aliases && matched > 1 && matched >= keys.size - 1)
      score *= 1.35;
    if (title.size === matched && [...title].every((w) => keys.has(w)))
      score *= 1.25;
    if (region) score *= 1.4;
    matches.push({ score, service });
  }
  matches.sort((a, b) => b.score - a.score);
  const selected = matches
    .filter((m) => m.score >= matches[0].score * 0.62)
    .slice(0, 3);
  const fallback = !selected.length;
  const rows = fallback
    ? services.filter((s) => ["directory", "govt"].includes(s.id))
    : selected.map((m) => m.service);
  return {
    fallback,
    guidance:
      (fallback
        ? "No reliable match. Clarify the task. Search site:govt.nz for the agency and action using only public keywords. "
        : "") + guidance,
    routes: rows.map(route),
  };
}
