import {
  priorityRoute,
  foodBankRequest,
  powerDisconnection,
  rentSupport,
} from "./priorities.js";
import {
  sourceSearch,
  sourceGuidance,
  namedProduct,
  assistedSection,
} from "./source-search.js";
import { withPlan } from "./journeys.js";
import { discover } from "./discovery.js";
import { resolveTask, enrich } from "./tasks.js";
import { services, guides, specialistIds, sourceDates } from "./services.js";
import { decisions, guidance } from "./navigation.js";
const equivalents = new Map(
  Object.entries({
    myird: "ird",
    dogs: "dog",
    licences: "licence",
    license: "licence",
    drivers: "driver",
    passports: "passport",
    visas: "visa",
    children: "child",
    kids: "child",
    kid: "child",
    challenging: "challenge",
    appealing: "appeal",
    reviewed: "review",
    reviewing: "review",
    appealed: "appeal",
    disputing: "dispute",
    beneft: "benefit",
    wanganui: "whanganui",
    goverment: "government",
    scammed: "scams",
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
        .replace(/\bfamily[ -]boost\b/g, "familyboost")
        .replace(/\bmy ir\b/g, "myir")
        .replace(/\bmy msd\b/g, "mymsd")
        .replace(/\binland revenue\b/g, "ird")
        .replace(/\btamaki makaurau\b/g, "auckland")
        .replace(/\botautahi\b/g, "christchurch")
        .replace(/\bmurihiku\b/g, "southland")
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
    words(
      "rangitamiro auckland waikato hauraki taupo northland whangarei hamilton kirikiriroa",
    ),
  ],
  [
    "mahutonga",
    words(
      "mahutonga wellington waiariki taranaki manawatu whanganui tairawhiti gisborne porirua napier hastings heretaunga poneke",
    ),
  ],
  [
    "tauraki",
    words(
      "tauraki kaituhwana christchurch dunedin nelson invercargill southland otago canterbury timaru whakatu queenstown wanaka kaikoura oamaru marlborough blenheim greymouth",
    ),
  ],
]);
// Never suggest these on a loose match such as “urgent”, “stolen” or “password”.
const specific = new Set([
  ...specialistIds,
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
  "cannot cant couldnt could would please enough need sort kids visit call step someone person register sell buy public local office first check number card register change organisation child pay fee cost support copy details date address information contact contacts renew record permit legal issue other personal community home update people family time right work access buy order provide dates self start getting system status back".split(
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
  const { aliases, requiresAny, ...data } = service;
  return {
    ...data,
    ...(sourceDates.has(service.id)
      ? { sourceReviewed: sourceDates.get(service.id) }
      : {}),
    searchScope: "site:" + new URL(service.url).hostname.replace(/^www\./, ""),
  };
}
function direct(...ids) {
  const routes = ids.map((id) => route(services.find((s) => s.id === id)));
  // Avoid contradicting an alternative contact with a voice-only instruction.
  const contact = ids.find((id) =>
    ["access-msd-nzsl", "access-msd-interpreter", "msd-centre"].includes(id),
  );
  if (contact) {
    const label = routes.find((r) => r.id === contact).title;
    for (const r of routes) {
      if (r.id === "food" || r.id === "power" || r.id === "msd-school-uniforms")
        r.step =
          "Open How to apply. For help with this application, use the accompanying link “" +
          label +
          "”. Keep personal details out of chat.";
    }
  }
  return {
    fallback: false,
    guidance,
    routes,
  };
}

const isOffline = (topic) =>
  /\b(no|without|don['’]?t have|do not have|can['’]?t use|cannot use|unable to use|no access to) (?:a |an |the )?(internet|computer|smartphone|email|online access)\b/i.test(
    topic,
  );

// Keep contact needs alongside the task. An interpreter request must not
// displace the urgent housing or food route or send other agencies to MSD.
function workAndIncomeOptions(has, topic) {
  const options = [];
  const plain = has("plain") && has("language");
  const cannotTravel =
    /\b(cannot|can.t|unable to) (?:(?:phone|call) or )?(travel|visit|come in|get to)\b/i.test(
      topic,
    );
  const noVoice =
    /\b(cannot|can.t|unable to) (?:travel (?:or|and) )?(use|talk on|speak on|hear on) (the |a )?phone\b/i.test(
      topic,
    );
  const noPhone =
    /\b(no|without a|without|cannot|can't|can’t|don't have a|don’t have a) (phone|call|voice call)\b/i.test(
      topic,
    );
  const offline = isOffline(topic);
  const lockedOut =
    /\b(locked out|no login|without (a )?login|(?:cannot|can.t|unable to) (?:log ?in|sign ?in|use mymsd))\b/i.test(
      topic,
    );
  const visit =
    has("centre", "office", "branch") ||
    /\b(in[ -]person|face[ -]to[ -]face)\b/i.test(topic);
  if (
    noVoice ||
    has("nzsl", "relay", "deaf", "speech") ||
    (has("hearing") && !has("review", "appeal", "decision")) ||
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
    /reading is hard|trouble reading|hard to read/i.test(topic) ||
    has("easyread", "braille") ||
    (has("easy") && has("read")) ||
    (has("large") && has("print")) ||
    (has("alternate", "alternative", "accessible") && has("formats", "format"))
  )
    options.push("msd-formats");
  if ((offline || lockedOut) && !noPhone && !visit && !options.length)
    options.push("msd");
  if (cannotTravel) {
    if (options.length) return options;
    if (noPhone) return lockedOut || offline ? ["community-help"] : ["mymsd"];
    return ["msd", "mymsd"];
  }
  if (visit || offline || lockedOut || (noPhone && !options.length))
    options.push("msd-centre");
  return options;
}

function accessOptions(topic, has, contacts) {
  const options = new Set();
  const cannotVisit =
    /\b(cannot|can.t|unable to) (travel|visit|come in|get to)\b/i.test(topic);
  const cannotCall =
    /\b(cannot|can.t|unable to|without|no) (?:use )?(?:a |the )?(phone|call|ring|voice call)\b/i.test(
      topic,
    );
  if (
    has("deaf", "nzsl", "relay", "speech", "hearing") ||
    (has("sign") && has("language"))
  )
    options.add(contacts.relay);
  else if (has("interpreter", "translation", "language", "reo") && !cannotCall)
    options.add(contacts.language);
  if (
    has("braille", "accessible", "easyread") ||
    (has("easy") && has("read")) ||
    (has("large") && has("print"))
  )
    options.add(contacts.format);
  if (
    isOffline(topic) ||
    /\b(in[ -]person|face[ -]to[ -]face|walk[ -]in|office)\b/i.test(topic)
  )
    options.add(cannotVisit ? contacts.format : contacts.office);
  if (cannotCall && !options.size) options.add(contacts.written);
  return [...options];
}

function ask(question, ...ids) {
  return { ...direct(...ids), question };
}

export function find(topic) {
  return withPlan(
    topic,
    discover(topic, enrich(topic, match(topic), direct), direct),
    direct,
  );
}
// Prefer a specific publisher page to a weak keyword guess. This runs only
// after the urgent, accessibility, scope and existing transaction checks.
function indexedResult(topic, leads = sourceSearch(topic, true)) {
  if (!leads.length) return;
  return {
    fallback: false,
    guidance: sourceGuidance + " " + guidance,
    routes: leads.map(({ publisher, url, indexedOn }) => ({
      id: "index/" + url.slice(8),
      title:
        publisher +
        " · " +
        new URL(url).pathname
          .split("/")
          .filter(Boolean)
          .at(-1)
          .replace(/[-]/g, " ")
          .replace(/\.html$/, ""),
      url,
      indexedOn,
      verified: false,
      step: "Check this page on the publisher’s site before using it. Its address matched the topic. It may cover a different action.",
    })),
  };
}
function match(topic) {
  const keys = words(topic);
  if (
    keys.has("ird") &&
    keys.has("number") &&
    ["baby", "newborn", "tamariki", "daughter", "son"].some((w) => keys.has(w))
  )
    keys.add("child");
  if (/\bnew driv(?:er|ers|ing) licen[cs]e\b/i.test(topic)) keys.add("first");
  const has = (...terms) => terms.some((w) => keys.has(w));
  // A single search can include both immediate needs.
  const shelter =
    has("stay", "sleep", "shelter", "accommodation", "housing") ||
    (has("safe") && has("somewhere", "nowhere", "place"));
  const urgentHousing =
    /\b(?:need|no|find) (?:a |some )?(?:safe )?place (?:for )?tonight\b/i.test(
      topic,
    ) ||
    /\b(sleeping rough|nowhere to go tonight|no roof over my head)\b/i.test(
      topic,
    ) ||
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
      "tonight",
      "now",
      "money",
      "no",
      "winz",
      "msd",
    ) ||
      /\b(help|need|needed|ran out of|run out of|has run out|ran out|not enough)\b/i.test(
        topic,
      ) ||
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
      "stall",
      "market",
      "permit",
      "selling",
      "sell",
      "festival",
      "trading",
      "vendor",
    ) &&
    !foodBankRequest(topic);
  const product = namedProduct(topic);
  const msdProduct =
    product &&
    product.every(
      (item) => new URL(item.url).hostname === "www.workandincome.govt.nz",
    ) &&
    !has("ird", "myir", "studylink", "acc");
  const msd =
    has("winz", "msd", "mymsd") ||
    (has("work") && has("income")) ||
    msdProduct ||
    /\bincome support\b/i.test(topic);
  const urgent = [];
  if (urgentHousing) urgent.push("emergency-housing");
  if (food) {
    urgent.push("food");
    if (
      has("benefit", "benefits", "jobseeker") &&
      /\b(apply|applying|application|start)\b/i.test(topic)
    )
      urgent.push("mymsd");
  }

  if (rentSupport(topic,has)) urgent.push("housing-costs");

  if (
    urgent.length &&
    (has("bill", "afford", "pay", "costs") ||
      /\b(?:food|kai|groceries) and (?:power|electricity|heating)\b/i.test(
        topic,
      )) &&
    !has("attorney", "attorneys", "tool", "tools") &&
    has("power", "electricity", "heating") &&
    !powerDisconnection(has)
  )
    urgent.push("power");

  // Keep an accessible contact alongside specialised Work and Income routes.
  const withContact = (...ids) => {
    if (
      !ids.some((id) =>
        [
          "power",
          "food",
          "msd-school-uniforms",
          "medicine-cost",
          "dental-costs",
          "tangihanga-funeral-grant",
          "emergency-housing",
          "tenancy-ending-notice",
        ].includes(id),
      )
    )
      return direct(...ids);
    const options = workAndIncomeOptions(has, topic);
    // Preserve urgent costs alongside an eviction, disconnection or grant.
    // Never add unrelated help to emergency, safety or general results.
    const needs =
      powerDisconnection(has) && !ids.includes("power-disconnection")
        ? [...urgent, "power-disconnection", "power"]
        : urgent;
    const extra = needs.filter((id) => !ids.includes(id));
    const ordered =
      ids[0] === "emergency-housing" || ids[0] === "power-disconnection"
        ? [ids[0], ...extra, ...ids.slice(1)]
        : [...extra, ...ids];
    return direct(...new Set([...ordered, ...options]));
  };
  const priority = priorityRoute(topic, has, withContact, ask);
  const assisted =
    !urgent.length &&
    !msd &&
    !has("studylink", "myacc", "acc", "tenancy", "court", "immigration")
      ? assistedSection(topic)
      : undefined;
  // Preserve specialist routes. A generic access page for this same
  // publisher can be narrowed to the named service and contact method.
  const genericContact =
    assisted &&
    priority &&
    Object.values(assisted.contacts).includes(priority.routes[0]?.id);
  if (priority && !genericContact) return priority;
  if (assisted) {
    const contact = accessOptions(topic, has, assisted.contacts);
    if (contact.length) {
      const result = direct(...contact);
      const page = indexedResult(topic, [assisted.lead]);
      result.routes.push(...page.routes);
      result.guidance = "Start with the accessible contact. " + page.guidance;
      return result;
    }
  }
  if (priority) return priority;
  const resolved = resolveTask(topic, has, direct, msd, urgent);
  if (resolved) return resolved;
  // Keep all the costs in a short support query. Don't send a change,
  // review or named payment back to the start of the application.
  const careCosts =
    !product &&
    /\b(day ?care|child ?care|preschool|pre school)\b/i.test(topic) &&
    (has(
      "afford",
      "cost",
      "costs",
      "pay",
      "fees",
      "fee",
      "rent",
      "nzsl",
      "interpreter",
      "deaf",
    ) ||
      /\bhelp (?:with|paying)\b/i.test(topic)) &&
    !has(
      "school",
      "oscar",
      "familyboost",
      "ird",
      "complaint",
      "decision",
      "review",
      "appeal",
      "declined",
      "stopped",
      "change",
      "update",
      "status",
      "cancel",
      "application",
      "subsidy",
      "overpayment",
      "landlord",
      "bond",
      "dispute",
    );
  if (careCosts && urgent.length === 0) {
    const result = direct(
      "childcare",
      ...(has("rent") ? ["housing-costs"] : []),
      ...workAndIncomeOptions(has, topic),
    );
    result.guidance +=
      " Use explore_nz_support for early-childcare and any other costs mentioned, such as rent. Use only the relevant broad categories.";
    return result;
  }
  if (
    !urgent.length &&
    has("redundant", "redundancy") &&
    !msdProduct &&
    !has(
      "tax",
      "ird",
      "kiwisaver",
      "visa",
      "insurance",
      "benefit",
      "appeal",
      "review",
    )
  ) {
    const employmentFirst =
      has(
        "rights",
        "employer",
        "process",
        "unfair",
        "notice",
        "legal",
        "compensation",
        "dismissal",
      ) || !has("redundant", "support", "help", "winz", "msd");
    const ids = ["redundancy-support", "redundancy-process"];
    return direct(
      ...(employmentFirst ? ids.reverse() : ids),
      ...workAndIncomeOptions(has, topic),
    );
  }
  if (
    assisted?.lead.url.endsWith("/apply") &&
    /\b(apply|applying|register)\b/i.test(topic) &&
    !has(
      "review",
      "appeal",
      "declined",
      "status",
      "existing",
      "already",
      "cancel",
      "update",
      "change",
      "decision",
    )
  )
    return indexedResult(topic, [assisted.lead]);
  if (!urgent.length) {
    if (
      has("refund") &&
      !has(
        "bond",
        "tax",
        "ird",
        "myir",
        "gst",
        "tenancy",
        "rent",
        "rental",
        "flat",
        "tenant",
        "landlord",
        "student",
        "loan",
        "rego",
        "rates",
      )
    )
      return ask("What payment or service do you want refunded?", "directory");
    if (
      has("permit") &&
      !has(
        "food",
        "parking",
        "visa",
        "immigration",
        "work",
        "fire",
        "building",
        "mobility",
        "disability",
        "wildlife",
        "fishing",
        "trade",
      )
    )
      return ask(
        "What is the permit for, and in which town or district?",
        "directory",
      );
    if (
      has("fine") &&
      !has(
        "court",
        "police",
        "parking",
        "speeding",
        "ticket",
        "traffic",
        "infringement",
        "council",
      )
    )
      return ask(
        "Who issued the fine? I can find the payment page but cannot pay for you.",
        "justice",
      );
    if (
      has("landlord") &&
      has("report", "complain", "complaint", "dodgy", "bad")
    )
      return ask(
        "Is this about repairs, rent, your bond or another concern?",
        "tenancy-language-support",
        "tenancy",
      );
  }
  if (!urgent.length && has("whanau") && has("ora")) {
    const local = ["rangitamiro", "mahutonga", "tauraki"].filter(
      (id) =>
        [...regional.get(id)].some((k) => keys.has(k)) ||
        (id === "tauraki" && has("south") && has("island")),
    );
    if (local.length === 1) return direct(local[0], "whanau-ora");
    return direct("whanau-ora");
  }
  if (
    has("tax") &&
    keys.size <= 3 &&
    !has(
      "return",
      "ird",
      "myir",
      "student",
      "loan",
      "refund",
      "gst",
      "income",
      "number",
    )
  )
    return (
      indexedResult(topic) ??
      ask(
        "Are you looking for a refund, filing a return or asking about another tax service?",
        "tax",
      )
    );
  if (has("support") && has("number") && keys.size === 2)
    return ask("Which service do you need to contact?", "directory");
  if (
    has("money", "government") &&
    /\b(government|goverment)\b/i.test(topic) &&
    keys.size <= 3
  )
    return direct("support");
  if (
    has("child") &&
    /\b(talk|speak|someone)\b/i.test(topic) &&
    !has(
      "health",
      "support",
      "school",
      "safety",
      "passport",
      "benefit",
      "ird",
      "food",
      "housing",
    )
  )
    return ask(
      "Is this about parenting support, health, child safety or another service?",
      "directory",
    );

  if (
    has("housing") &&
    /\bforms?\b/i.test(topic) &&
    !has("emergency", "tonight", "nowhere", "public", "social")
  )
    return ask(
      "Is this a Work and Income housing form, a tenancy form or something else?",
      "community-help",
      "msd-centre",
      "tenancy",
    );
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
  const exact = [...guides, ...services].find(
    (s) => s.title.toLowerCase() === topic.trim().toLowerCase(),
  );
  if (exact) return { fallback: false, guidance, routes: [route(exact)] };

  const stopped =
    (msd || has("benefit", "benefits")) &&
    has("stopped", "suspended", "cancelled", "cut");
  const review =
    (msd || has("benefit", "benefits", "grant")) &&
    (stopped ||
      (msd && has("appeal")) ||
      (msd &&
        has("application", "submitted") &&
        has("declined", "denied", "refused")) ||
      has(
        "decision",
        "decisions",
        "refusal",
        "declined",
        "denied",
        "decided",
      )) &&
    has("challenge", "review", "appeal", "disagree", "dispute", "reconsider");
  if (urgent.length || msd || review || has("benefit", "benefits")) {
    const access = workAndIncomeOptions(has, topic);
    if (
      review ||
      (msdProduct &&
        has("challenge", "appeal", "denied", "refused", "rejected", "declined"))
    ) {
      const id = has("medical") ? "msd-review-medical" : "msd-review";
      return has("tonight", "nowhere")
        ? direct(...urgent, id, ...access)
        : direct(id, ...urgent, ...access);
    }
    if (urgent.length) {
      const result = direct(
        ...urgent,
        ...(careCosts ? ["childcare"] : []),
        ...access,
      );
      if (msdProduct && !stopped)
        result.routes.push(...indexedResult(topic, product).routes);
      return result;
    }
    if (stopped)
      return direct(
        "urgent-costs",
        ...(has("rent", "housing") ? ["housing-costs"] : []),
        ...(access.length ? access : ["msd"]),
        ...(has("mymsd") && has("code", "login", "password")
          ? ["mymsd-login"]
          : []),
      );

    if (msdProduct) {
      const result = indexedResult(topic, product);
      if (access.length) result.routes.push(...direct(...access).routes);
      return result;
    }
    if (
      /\b(apply|applying|application)\b/i.test(topic) &&
      has("benefit", "benefits", "jobseeker") &&
      !has(
        "declined",
        "decision",
        "appeal",
        "review",
        "change",
        "status",
        "pending",
        "food",
        "rent",
        "power",
        "housing",
        "eligibility",
        "eligible",
        "check",
        "qualify",
        "entitled",
        "contact",
        "appointment",
        "cancel",
        "submitted",
        "withdraw",
        "track",
        "progress",
        "login",
        "locked",
        "access",
        "stopped",
      )
    ) {
      if (access.length) return direct(...access, "benefit-apply");
      return direct("benefit-apply");
    }
    if (msd && has("whanganui") && !access.length && keys.size <= 2)
      return direct("msd-centre", "msd");
    if (access.length) {
      if (
        /\bincome support\b/i.test(topic) &&
        /\b(apply|applying|application)\b/i.test(topic)
      )
        return direct(...access, "benefit-apply");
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
    /\b(fill in|fill out|complete) (the |a |my )?forms?\b/i.test(topic) &&
    has("someone", "assistance", "reading")
  )
    return direct("community-help");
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
  if (choice)
    return (
      (choice.ids.includes("msd") && indexedResult(topic)) || {
        ...direct(...choice.ids),
        question: choice.question,
      }
    );
  const matches = [];
  for (const { service, title, terms } of index) {
    if (
      service.id === "identity" &&
      has("password", "reset", "login") &&
      !has("realme", "identity")
    )
      continue;
    if (
      service.id === "car" &&
      !has("vehicle", "car", "truck", "nzta", "ownership")
    )
      continue;
    if (service.requiresAny && !has(...service.requiresAny)) continue;
    if (service.id === "passport" && !has("passport", "uruwhenua")) continue;
    if (service.id === "ird" && !has("ird", "identification")) continue;
    if (
      service.id === "pataka" &&
      !has("maori", "whenua", "pataka", "maorilandcourt", "land")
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
    matches.push({ score, service, matched });
  }
  matches.sort((a, b) => b.score - a.score);
  if (!matches.length || matches[0].matched < keys.size) {
    const page = indexedResult(topic);
    if (page) return page;
  }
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
