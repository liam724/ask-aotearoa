// Discovery is deliberately offline. Only static public terms and domains
// selected from the checked-in directory can reach a suggested web search.
import { matchCouncils } from "./councils.js";

const waterOutage =
  /\b(no (running |tap )?water|water (supply )?((has |is )?(stopped|off|out|outage|interrupted|cut off))|taps? (are )?dry|water not running)\b/;
const skipPermit =
  /\b(skip|skip bin|skip bins)\b.*\b(road|footpath|street|berm)\b/;
const localTasks = [
  [waterOutage, "water supply outage report water fault"],
  [skipPermit, "skip bin road occupation permit"],
  [
    /\b(resident|residents|residential) parking (permit|permits|zone)\b/,
    "resident parking permit",
  ],
  [
    /\b(sprinklers?|water restrictions|water alert|watering ban)\b/,
    "current water restrictions garden watering",
  ],
  [
    /\b(dogs?|pets?)\b.*\b(beach|lead|leash|exercise area)\b/,
    "dog exercise areas and leash rules",
  ],
  [
    /\blibrary\b.*\b(delivered|housebound|delivery|home)\b/,
    "home delivery library service",
  ],
  [
    /\b(dog|dogs)\b.*\b(renew|renewal|annual|re register)\b|\b(renew|renewal|annual|re register)\w*\b.*\bdogs?\b/,
    "dog registration renewal",
  ],
  [
    /\bdogs?\b.*\b(register|registration|rego)\b|\b(register|registration|rego)\b.*\bdogs?\b/,
    "register a dog",
  ],
  [
    /\b(dumped rubbish|illegal dumping|fly tipping)\b/,
    "report illegal dumping",
  ],
  [
    /\b(rubbish|recycling|bin|bins|waste)\b.*\b(missed|not collected|not emptied)\b|\b(missed|skipped|unemptied|uncollected)\b.*\b(collection|rubbish|bin|bins|recycling)\b/,
    "report missed rubbish or recycling collection",
  ],
  [
    /\b(replacement|replace|broken|damaged|lost)\b.*\b(bins?|crates?)\b/,
    "replace damaged or missing bin",
  ],
  [
    /\b(rubbish|recycling|bins?|waste collection)\b/,
    "rubbish recycling collection day",
  ],
  [/\b(rates rebate|rebate on (?:my )?rates)\b/, "rates rebate application"],
  [
    /\b(stormwater|broken drain|blocked drain|storm drain|blocked drains)\b/,
    "report blocked stormwater drain",
  ],
  [
    /\b(library card|join (?:the |a )?library|library membership)\b/,
    "join library membership",
  ],
  [
    /\b(council rates|rates bill|rates payment|pay (?:my )?rates|property rates|rates notice)\b/,
    "pay property rates",
  ],
  [/\b(building consent|building consents)\b/, "apply for building consent"],
  [
    /\b(lim|land information memorandum)\b/,
    "order land information memorandum",
  ],
  [/\b(resource consent|resource consents)\b/, "resource consent application"],
  [
    /\b(potholes?|road damage|street light|streetlight)\b/,
    "report a road fault",
  ],
  [
    /\b(parking ticket|parking fine|parking infringement)\b/,
    "parking infringement pay or dispute",
  ],
  [
    /\b(noise control|noise complaints?|excessive noise|report noise|loud music|noisy neighbours?)\b/,
    "report excessive noise",
  ],
  [
    /\b(bus timetable|public transport|regional bus)\b/,
    "public transport timetables",
    true,
  ],
  [
    /\b(river pollution|pollution hotline|water pollution|polluted river|pollution report)\b/,
    "report pollution",
    true,
  ],
  [/\b(water leak|burst water main|water pipe)\b/, "report water fault"],
  [
    /\bcouncil\b.*\bcomplain\w*|\bcomplain\w*\b.*\bcouncil\b/,
    "make a complaint",
  ],
  [/\bcouncil\b/, "contact council"],
];
const agencyTopics = [
  [/\b(mymsd|my msd|work and income|winz|msd)\b/, "mymsd", "Work and Income"],
  [/\b(ird|myir|my ir|inland revenue)\b/, "tax", "Inland Revenue"],
  [/\b(nzta|waka kotahi)\b/, "vehicle", "NZTA"],
  [/\b(immigration|inz)\b/, "immigration", "Immigration New Zealand"],
  [/\b(studylink|study link)\b/, "study", "StudyLink"],
  [/\b(tenancy services)\b/, "tenancy", "Tenancy Services"],
  [/\b(acc|myacc)\b/, "acc", "ACC"],
  [/\b(realme)\b/, "identity", "RealMe"],
  [/\b(kainga ora)\b/, "housing", "Kāinga Ora"],
  [/\b(ministry of justice)\b/, "justice", "Ministry of Justice"],
  [/\b(ministry of education)\b/, "education", "Ministry of Education"],
];
const intents = [
  [/\b(appeal|challenge|dispute|disagree|review)\b/, "review a decision"],
  [/\b(complain|complaint|complaints)\b/, "make a complaint"],
  [
    /\b(continue|saved|submitted|pending|status|progress|track)\b/,
    "check application status",
  ],
  [/\b(replace|replacement|lost|missing|damaged)\b/, "replacement"],
  [/\b(stop|cancel|cancellation|withdraw)\b/, "cancel or withdraw"],
  [/\b(change|update|correct|amend)\b/, "change details"],
  [/\b(appointment|book|booking)\b/, "book appointment"],
  [/\b(locked|login|password|cannot access|sign in)\b/, "login help"],
  [/\b(renew|renewal)\b/, "renewal"],
  [/\b(eligibility|eligible|qualify)\b/, "eligibility"],
  [
    /\b(interpreter|nzsl|language|accessible|braille|easy read)\b/,
    "accessibility help",
  ],
  [/\b(apply|application)\b/, "how to apply"],
  [/\b(contact|call|office|email|phone)\b/, "contact"],
];
function searchPlan(route, terms) {
  const scope = "site:" + new URL(route.url).hostname.replace(/^www\./, "");
  return {
    query: scope + " " + terms,
    check:
      "Check the organisation, the service area and the action on the public page. Link to that step. If browsing is unavailable, label this as a starting point.",
  };
}
function firstIsSpecific(lead) {
  return (
    ![
      "council",
      "directory",
      "govt",
      "building",
      "rates",
      "tpk",
      "vehicle",
      "park",
      "scams",
      "birth",
      "whakapapa",
      "complaint",
      "car",
      "road",
      "dog",
      "rego",
      "housing",
    ].includes(lead) && !lead?.startsWith("guide/")
  );
}
function local(t, result, direct) {
  const task = localTasks.find(([pattern]) => pattern.test(t));
  if (
    !task ||
    /\b(state highway|state highways|food safety|health and safety|emergency|urgent|mymsd|winz|benefit|police|tenant|landlord|tenancy|stolen|dog attack)\b/.test(
      t,
    )
  )
    return;
  const lead = result.routes[0]?.id;
  if (firstIsSpecific(lead) && !(lead === "toll" && task[0] === skipPermit))
    return;
  if (
    task[1] === "contact council" &&
    !result.fallback &&
    !["council", "directory", "govt"].includes(lead) &&
    !lead?.startsWith("guide/")
  )
    return;
  if (result.question && lead === "council" && !/\bcomplain\w*\b/.test(t))
    return;

  const [, terms, regional] = task;
  const area = Boolean(
    regional ||
    /\b(regional council|regional rates|greater wellington)\b/.test(t),
  );
  const matches = matchCouncils(t, area);
  if (matches.length !== 1) {
    if (lead === "rates" || lead === "building") return;
    return {
      ...direct("council"),
      question: area
        ? "Which region or regional council should I check?"
        : "Which town or district should I check? No street address needed.",
    };
  }
  const { id, title, url } = matches[0];
  const plan = searchPlan({ url }, terms);
  const route = {
    id,
    title,
    url,
    step:
      "Search the council site for “" +
      terms +
      "”. Confirm the service area before using a form. Only give your address on the official site.",
    searchScope: plan.query.split(" ")[0],
    sourceReviewed: "2026-12-15",
  };
  const base = direct("council");
  base.routes =
    lead === "rates" || lead === "building"
      ? [result.routes[0], route]
      : [route];
  base.discovery = plan;
  return base;
}
export function protectRoute(id) {
  return /^(emergency|gas-leak|child-safety|safe-housing|civil-defence|health-advice|food|power-disconnection|urgent-costs|tenancy-ending-notice|hb-tsunami|police-|stolen-|passport-urgent)/.test(
    id,
  );
}
export function discover(topic, result, direct) {
  const first = result.routes[0];
  if (result.fallback && result.routes.some((r) => r.id === "govt")) {
    result.question = /\b(payment|benefit|how much)\b/i.test(topic)
      ? "Which payment or support are you asking about?"
      : "Which service or application do you need help with? A topic or agency name is enough.";
  }
  if (
    !first ||
    (result.fallback && !result.routes.some((r) => r.id === "govt"))
  )
    return result;
  if (protectRoute(first.id)) return result;
  const t = topic
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/-/g, " ");
  if (
    waterOutage.test(t) &&
    !/\b(bill|afford|cost|payment|rent|hot water)\b/.test(t) &&
    ["power", "council", "govt", "directory", "watercare"].includes(first.id)
  ) {
    const r = local(t, direct("council"), direct) ?? direct("council");
    r.routes[0].step =
      "Report a loss of supply to the local water supplier and check current outages. If unsure who supplies the area, ask the council. Tell the supplier if anyone urgently needs drinking water and ask about an alternative supply.";
    r.guidance =
      "If anyone is in immediate danger, call 111 now. " + r.guidance;
    return r;
  }
  if (first.id === "power") return result;
  const council = local(t, result, direct);
  if (council) return council;
  if (
    result.question &&
    !result.fallback &&
    !agencyTopics.some(
      ([pattern]) => pattern.test(t) && first.id === "directory",
    )
  )
    return result;
  const agency = agencyTopics.find(([pattern]) => pattern.test(t));
  const intent = intents.find(([pattern]) => pattern.test(t))?.[1];
  if (
    agency &&
    intent &&
    ["make a complaint", "review a decision"].includes(intent) &&
    [
      "ird",
      "tax",
      "mymsd",
      "acc",
      "study",
      "vehicle",
      "immigration",
      "identity",
      "directory",
      "complaint",
    ].includes(first.id)
  ) {
    const official = direct(agency[1]);
    official.discovery = searchPlan(
      official.routes[0],
      agency[2] + " " + intent,
    );
    official.routes[0].step =
      "On the organisation’s own website look for “" +
      intent +
      "”. Confirm that the process matches the issue. Check time limits with the agency.";
    return official;
  }
  if (
    agency &&
    (result.fallback ||
      first.id.startsWith("guide/") ||
      first.id === agency[1] ||
      first.id === "directory")
  ) {
    // A curated Govt.nz guide may still be the best result for a named task.
    const base =
      result.fallback || first.id === "directory" ? direct(agency[1]) : result;
    const official = direct(agency[1]).routes[0];
    base.discovery = searchPlan(
      official,
      agency[2] + " " + (intent ?? "services"),
    );
    if (result.fallback) {
      base.fallback = true;
      base.guidance =
        "No exact match. Use the named agency as a starting point. " +
        base.guidance;
    }
    return base;
  }
  if (result.fallback)
    result.discovery = searchPlan(
      result.routes.at(-1),
      intent ?? "government organisations and services",
    );
  else if (
    first.id.startsWith("guide/") ||
    (intent && new URL(first.url).pathname === "/")
  )
    result.discovery = searchPlan(first, first.title + " " + (intent ?? ""));
  return result;
}
