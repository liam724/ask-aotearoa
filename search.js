import { services, guides } from "./services.js";
import { decisions, guidance } from "./navigation.js";
const equivalents = new Map(
  Object.entries({
    dogs: "dog",
    licences: "licence",
    license: "licence",
    drivers: "driver",
    passports: "passport",
    visas: "visa",
    children: "child",
    kids: "child",
    kid: "child",
    passprot: "passport",
    pasport: "passport",
    lisence: "licence",
    interpreters: "interpreter",
    centres: "centre",
    center: "centre",
    fines: "fine",
    paying: "pay",
    applying: "apply",
    registering: "register",
    certificates: "certificate",
    renewing: "renew",
    returns: "return",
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
        .replace(/\bmy ir\b/g, "myir")
        .replace(/\btamaki makaurau\b/g, "auckland")
        .replace(/\botautahi\b/g, "christchurch")
        .replace(/\botepoti\b/g, "dunedin")
        .replace(/\bte waipounamu\b/g, "south island")
        .replace(/\bre-?regist(?:er(?:ing)?|ration)\b/g, "renew")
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
// Never suggest these on a loose match such as “urgent”, “stolen” or “password”.
const specific = new Set([
  "dog-wellington",
  "renew-dog-wellington",
  "food",
  "emergency-housing",
  "stolen-vehicle",
  "stolen-property",
  "tax-return",
  "gst-return",
  "myir-login",
  "public-interpreters",
  "nzsl-interpreters",
  "access-msd-nzsl",
  "access-msd-interpreter",
  "msd-formats",
  "msd-centre",
  "msd-review",
  "msd-review-medical",
]);
const all = [...services.filter((s) => !specific.has(s.id)), ...guides];
const index = all.map((service) => {
  const title = words(service.title);
  const terms = new Set([...title, ...words(service.aliases)]);
  return { service, title, terms };
});
const freq = new Map();
for (const { terms } of index)
  for (const w of terms) freq.set(w, 1 + (freq.get(w) ?? 0));
const weak = new Set(
  "public local office first check number card register change organisation child pay fee cost support copy details date address information contact contacts renew record permit legal issue other personal community home update people family time right work access buy order provide dates self start getting system".split(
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
function direct(...ids) {
  return {
    fallback: false,
    guidance,
    routes: ids.map((id) => route(services.find((s) => s.id === id))),
  };
}

// Keep contact needs alongside the task. An interpreter request must not
// displace the urgent housing or food route or send other agencies to MSD.
function workAndIncomeOptions(has, topic) {
  const options = [];
  const plain = has("plain") && has("language");
  const noPhone =
    /\b(no|without a|without|cannot|can't|can’t|don't have a|don’t have a) (phone|call|voice call)\b/i.test(
      topic,
    );
  const offline =
    /\b(no|without|without a|don't have|don't have a|don’t have|don’t have a) (internet|computer|smartphone|email)\b/i.test(
      topic,
    );
  const visit =
    has("centre", "office", "branch") ||
    /\b(in[ -]person|face[ -]to[ -]face)\b/i.test(topic);
  if (
    has("nzsl", "relay", "deaf", "hearing", "speech") ||
    (has("sign") && has("language")) ||
    /\bwithout (a )?voice call\b/i.test(topic)
  )
    options.push("access-msd-nzsl");
  else if (
    !plain &&
    has(
      "interpreter",
      "translation",
      "translate",
      "language",
      "languages",
      "reo",
      "samoan",
      "tongan",
      "mandarin",
      "cantonese",
      "hindi",
      "punjabi",
      "korean",
      "arabic",
      "khmer",
      "farsi",
    )
  )
    options.push("access-msd-interpreter");
  if (
    plain ||
    has("easyread", "braille") ||
    (has("easy") && has("read")) ||
    (has("large") && has("print")) ||
    (has("alternate", "alternative", "accessible") && has("formats", "format"))
  )
    options.push("msd-formats");
  if (offline && !noPhone && !visit && !options.length) options.push("msd");
  if (visit || offline || (noPhone && !options.length))
    options.push("msd-centre");
  return options;
}

export function find(topic) {
  const keys = words(topic);
  if (/\bnew driv(?:er|ers|ing) licen[cs]e\b/i.test(topic)) keys.add("first");
  const has = (...terms) => terms.some((w) => keys.has(w));
  if (
    keys.has("dog") &&
    has("register", "registered", "registration", "renew", "rego")
  ) {
    const local =
      keys.has("wellington") &&
      !has(
        "hutt",
        "porirua",
        "kapiti",
        "wairarapa",
        "masterton",
        "carterton",
        "region",
        "regional",
      );
    const renewal = has("renew", "annual");
    if (local) {
      if (renewal) return direct("renew-dog-wellington");
      if (
        has("first", "puppy", "moving", "moved") ||
        /\bnew dog\b/i.test(topic)
      )
        return direct("dog-wellington");
      return {
        ...direct("dog-wellington", "renew-dog-wellington"),
        question:
          "Is this a first registration in Wellington City or a renewal?",
      };
    }
    const result = direct("council");
    if (renewal) {
      result.routes[0].step =
        "Confirm the town or district and open its council website from the directory. Search the council site for dog registration renewal. Skip first-time registration forms.";
    }
    return result;
  }
  const any = (set) => [...set].some((w) => keys.has(w));
  const exact = guides.find(
    (s) => s.title.toLowerCase() === topic.trim().toLowerCase(),
  );
  if (exact) return { fallback: false, guidance, routes: [route(exact)] };

  // A single search can include both immediate needs.
  const shelter = has("stay", "sleep", "shelter", "accommodation", "housing");
  const urgentHousing =
    has("homeless", "homelessness") ||
    (shelter &&
      has("emergency", "urgent", "tonight", "nowhere") &&
      !has("repairs", "maintenance")) ||
    (has("no") && has("place", "somewhere") && has("stay", "sleep"));
  const food =
    has("food", "groceries", "kai") &&
    (has(
      "assistance",
      "support",
      "grant",
      "grants",
      "pay",
      "afford",
      "urgent",
      "emergency",
      "money",
      "no",
      "winz",
      "msd",
    ) ||
      /\b(help|need|ran out of|run out of|not enough)\b/i.test(topic) ||
      /\b(?:food|kai|groceries) for (?:my |our |the )?(?:kids|child|children|family)\b/i.test(
        topic,
      ) ||
      (keys.has("food") && keys.size === 1)) &&
    !has(
      "safety",
      "poisoning",
      "registration",
      "business",
      "licence",
      "recall",
      "hygiene",
    );
  const msd = has("winz", "msd", "mymsd") || (has("work") && has("income"));
  const urgent = [];
  if (urgentHousing) urgent.push("emergency-housing");
  if (food) urgent.push("food");
  if (urgent.length || msd) {
    const access = workAndIncomeOptions(has, topic);
    if (urgent.length) return direct(...urgent, ...access);
    if (
      has("decision", "decisions", "refusal", "declined") &&
      has("challenge", "review", "appeal", "disagree", "dispute", "reconsider")
    )
      return direct(
        has("medical") ? "msd-review-medical" : "msd-review",
        ...access,
      );
    if (access.length) {
      if (
        has("power", "electricity", "heating") ||
        (has("bill") && has("gas", "water"))
      )
        return direct("power", ...access);
      if (has("public", "social", "state") && has("housing"))
        return direct("social", ...access);
      return direct(...access);
    }
  }

  if (
    has("interpreter") &&
    !has("become", "job", "jobs", "training", "course")
  ) {
    if (has("nzsl") || (has("sign") && has("language")))
      return direct("nzsl-interpreters");
    return direct("public-interpreters");
  }

  if (has("stolen", "stole", "theft")) {
    const vehicle = has("car", "vehicle", "van", "truck", "motorcycle");
    const contents =
      /\b(?:from|out of|inside) (?:a |the |my |our )?(?:car|vehicle|van|truck)\b/i.test(
        topic,
      );
    if (has("plate", "plates")) return direct("stolen-property");
    if (!has("licence", "passport", "identity", "driver", "uruwhenua")) {
      if (
        vehicle &&
        !contents &&
        !has("keys", "wallet", "items", "phone", "bag")
      )
        return direct("stolen-vehicle");
      return direct("stolen-property");
    }
  }
  if (
    has("myir", "ird") &&
    (has("password", "username", "locked", "login", "signin", "reset") ||
      /\b(?:sign|log|logging) (?:in|into)\b/i.test(topic))
  )
    return direct("myir-login");
  if (has("return") && has("tax", "gst")) {
    if (has("gst")) return direct("gst-return");
    if (has("company", "business", "trust", "partnership"))
      return direct("tax");
    if (has("individual", "personal")) return direct("tax-return");
  }
  const choice = decisionsByTopic.find(
    (d) => any(d.a) && (!d.b.size || any(d.b)) && !any(d.exclude),
  );
  if (choice) return { ...direct(...choice.ids), question: choice.question };
  const matches = [];
  for (const { service, title, terms } of index) {
    if (
      service.id === "identity" &&
      has("password", "reset", "login") &&
      !has("realme", "identity")
    )
      continue;
    if (service.id === "lost" && !has("driver", "driving", "licence")) continue;
    if (
      service.id === "power" &&
      !has("power", "gas", "water", "heating", "electricity")
    )
      continue;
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
