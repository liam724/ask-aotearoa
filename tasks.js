import registry from "./data/services.json" with { type: "json" };
import { followUp } from "./followup.js";
export const taskChecks = new Map(
  registry.filter((r) => r.check).map((r) => [r.id, r.check]),
);

// Called after immediate safety, crisis and specialist routes. Do not lose an
// urgent need in favour of a routine task or send a confused user to a login.
function plain(topic) {
  return topic
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/['’]/g, "")
    .replace(/-/g, " ");
}
const noPaper =
  /\b(?:no|without|cant use|cannot use|cant open|cannot open|dont have|unable to open) (?:a |the )?(?:printer|pdfs?|printing)\b|\b(?:cant|cannot|unable to) print\b/;
const offline =
  /\b(no|without|cant use|cannot use|dont have|do not have|dont have access to) (a |an |the )?(internet|computer|smartphone|online access|wifi)\b/;
const noCall =
  /\b(?:cant|cannot|unable to|without|no|dont have|not able to) (?:(?:use|access|talk on|speak on|make) )?(?:the |a )?(?:phone|call|ring|voice call|phoning|calling)\b/;
const stuck =
  /\b(?:locked out|forgot|forgotten|reset|password|username|code|pin|signing in|log(?:ging)? in|login|sign in|cant get (?:in|into)|cannot get (?:in|into)|cant access|cannot access|wont let me in|unable to access|cant open|cannot open)\b/;
const progress =
  /\b(?:status|progress|track|tracking|submitted|saved|waiting|where is|wheres|check my application|continue|already applied|how is my)\b/;
export function resolveTask(topic, has, direct, msd, urgent) {
  const t = plain(topic);
  if (urgent.length) return;
  const existing = followUp(t, has, direct);
  if (existing) return existing;
  if (/\bwarmer kiwi homes?\b/.test(t)) return direct("warmer-homes");
  if (/\bfair trading act\b/.test(t)) return direct("fair-trading");
  if (has("nzroa") || /\brecord of achievement\b/.test(t))
    return direct("nzqa-record");
  if (/\baccessibility charter\b/.test(t))
    return direct("accessibility-charter");
  if (
    has("power", "electricity") &&
    has(
      "compare",
      "compared",
      "comparing",
      "switch",
      "switching",
      "change",
      "changing",
    ) &&
    /\b(providers?|suppliers?|companies|company|retailers?|plans?|prices?|rates?)\b/.test(
      t,
    ) &&
    !has("attorney", "disconnected", "disconnection", "outage", "cut", "off")
  )
    return direct("compare-power");
  if (
    /\b(nzbn|new zealand business number)\b/.test(t) &&
    !/\b(manage|update|change|search|lookup|look up|find|check|lost|cancel)\b/.test(
      t,
    )
  )
    return direct("get-nzbn");
  if (
    /\b(become|becoming|apply to be|register as) (?:an? )?(?:oranga tamariki )?(?:caregiver|foster parent)\b/.test(
      t,
    ) &&
    !has("allowance", "benefit", "subsidy", "payment")
  ) {
    if (
      has(
        "adult",
        "elderly",
        "partner",
        "mum",
        "dad",
        "parent",
        "mother",
        "father",
        "disabled",
        "sick",
        "ill",
        "grandparent",
      ) &&
      !has("foster", "tamariki")
    )
      return direct("care-health");
    if (has("foster", "tamariki", "child")) return direct("become-caregiver");
    return {
      ...direct("become-caregiver", "care-health"),
      question:
        "Do you mean fostering a child or caring for someone with a health condition?",
    };
  }
  if (
    /\bbusiness (?:plan|planning)\b/.test(t) &&
    !has("visa", "disaster", "emergency", "continuity")
  )
    return direct("business-plan");
  if (
    has("tax") &&
    has("code", "codes") &&
    !has("login", "verification", "security")
  )
    return direct("tax-code");
  if (has("studylink", "mystudylink") || /\bstudy link\b/.test(t)) {
    if (
      has("address", "moved", "moving", "phone", "email", "contact") &&
      has("change", "update", "moving", "moved", "correct")
    )
      return direct("study-address");
  }
  if (has("tax", "myir", "ird")) {
    if (has("speech", "relay", "hearing"))
      return direct("ird-relay", "ird-accessibility");
    if (/\b(te reo|samoan|tongan|mandarin|hindi)\b/.test(t))
      return direct("ird-other-languages");
    if (
      /\b(large print|easy read|screen reader|accessible|braille|paper copy)\b/.test(
        t,
      )
    )
      return direct("ird-accessibility", "ird-sites");
  }
  if (
    (msd || has("benefit", "benefits")) &&
    has("stopped", "suspended", "cancelled", "cut") &&
    !has("appointment")
  )
    return;
  if (
    msd ||
    (has("benefit", "benefits") && !has("ird", "myir", "acc", "tax"))
  ) {
    if (
      has("complain", "complaint", "complaints", "feedback") &&
      !has("review", "appeal")
    )
      return has("decision", "refused", "declined")
        ? direct("msd-review", "winz-complaint")
        : direct("winz-complaint");
    if (
      !has("appeal", "review", "stopped") &&
      (has("agent", "advocate") || /\bsupport person\b/.test(t))
    )
      return direct("work-income-meeting-agent");
    if (
      has("appointment", "appointments") &&
      !has("review", "appeal", "stopped")
    )
      return direct("winz-appointment");
    if (has("blind", "vision", "screen") && !has("review", "appeal"))
      return direct("msd-formats");
    if (
      /\b(help me|someone|assistance)\b/.test(t) &&
      /\b(forms?|fill in|fill out)\b/.test(t) &&
      !has("review", "appeal")
    )
      return direct("msd-centre", "community-help");
    if (
      stuck.test(t) &&
      noCall.test(t) &&
      !has("deaf", "nzsl", "relay", "hearing")
    )
      return direct(
        /cannot travel|cant travel/.test(t) ? "community-help" : "msd-centre",
      );
    if (stuck.test(t) && !has("appeal", "review", "food", "housing", "power"))
      return direct("mymsd-login");
    if (
      has("letters", "letter") &&
      has(
        "braille",
        "easyread",
        "print",
        "format",
        "formats",
        "accessible",
        "easy",
      )
    )
      return direct("msd-formats");
    if (
      (has("letters", "letter") ||
        (msd &&
          has("notifications", "notification", "alerts", "alert") &&
          !has("benefits", "eligible", "qualify"))) &&
      !has(
        "declined",
        "refused",
        "appeal",
        "review",
        "disagree",
        "debt",
        "dispute",
        "decision",
      )
    )
      return direct("msd-letters");
    if (
      has("declined", "denied", "refused", "rejected") &&
      (msd || /\b(application|benefits?|jobseeker|decision)\b/.test(t)) &&
      !has("review", "challenge", "appeal", "dispute")
    )
      return direct(has("medical") ? "msd-review-medical" : "msd-review");
    if (
      has("save", "pause", "unfinished") &&
      /\b(application|form|applying)\b/.test(t)
    )
      return direct("benefit-apply", "mymsd-application");
    if (
      progress.test(t) &&
      !has("declined", "denied", "refused", "appeal", "review", "challenge") &&
      /\b(application|form|applied|applications|forms)\b/.test(t)
    )
      return direct("mymsd-application");
    if (
      /\b(behalf|representative|represent me|act for|speak for|someone to help me deal with)\b/.test(
        t,
      )
    )
      return direct("work-income-meeting-agent");
    if (
      /\b(no|without|without a) (fixed |permanent |postal )?address\b/.test(t)
    )
      return direct("msd-centre", "community-help");
  }
  if (
    has("ird", "myir") ||
    (has("tax") && (noCall.test(t) || offline.test(t)))
  ) {
    if (stuck.test(t) && !has("tax", "return", "refund", "gst"))
      return direct("myir-login");
    if (has("update", "change", "moved", "moving", "correct", "edit")) {
      if (has("address") && !has("email")) return direct("ird-address");
      if (has("phone", "mobile", "email")) return direct("ird-contact-update");
    }
    if (
      offline.test(t) ||
      has("visit", "office", "branch", "offices") ||
      /\b(in person|walk in)\b/.test(t)
    )
      return direct("ird-sites");
    if (
      noCall.test(t) ||
      has("message", "email", "write", "text", "contact", "phone")
    )
      return direct("ird-message", "ird-sites");
  }
  if (has("realme") && stuck.test(t)) return direct("realme-help");
  if (has("passport", "uruwhenua")) {
    if (has("lost", "stolen", "damaged", "missing", "stole"))
      return direct("passport-missing", "passport");
    if (
      /\b(failed|stuck|not working|problem|broken|error|contact|cannot upload|cant upload)\b/.test(
        t,
      ) ||
      noCall.test(t)
    )
      return direct("passport-contact");
    if (progress.test(t) || /\b(not|hasnt|never) (yet )?arrived\b/.test(t))
      return direct("passport-progress", "passport-contact");
  }
  if (
    has("visa", "immigration") &&
    has(
      "refused",
      "declined",
      "rejected",
      "review",
      "appeal",
      "refusal",
      "challenge",
    )
  )
    return direct("visa-declined");
  if (
    has("visa", "immigration") &&
    (progress.test(t) || has("accepted", "processed", "processing", "approved"))
  )
    return direct("visa-status");
  if (has("acc", "myacc")) {
    if (
      has(
        "review",
        "dispute",
        "challenge",
        "appeal",
        "disagree",
        "rejected",
        "declined",
      )
    )
      return direct("acc-review");
    if (
      progress.test(t) ||
      has("myacc") ||
      (has("check") && has("claim", "payment", "payments"))
    )
      return direct("acc-status");
  }
  if (
    has("rego", "ruc", "licensing") &&
    has(
      "label",
      "sticker",
      "arrived",
      "arrive",
      "received",
      "receive",
      "delivered",
    ) &&
    !has("dog") &&
    /\b(missing|never|didnt|hasnt|not|havent|no|still|waiting|did not|wheres|where is)\b/.test(
      t,
    )
  )
    return direct("rego-missing");
  if (
    has("address") &&
    has("car", "vehicle", "rego", "nzta") &&
    has("change", "update", "moving", "moved")
  )
    return direct("phone");
  if (
    has("driving", "driver", "licence", "restricted", "nzta") &&
    has("test", "booking") &&
    !has("theory", "learner", "eyesight") &&
    has(
      "practical",
      "book",
      "booking",
      "change",
      "cancel",
      "move",
      "rebook",
      "reschedule",
      "postpone",
    )
  )
    return direct("driving-test");
  if (has("tenancy", "rental", "landlord", "tenant") && has("tribunal"))
    return direct("tenancy-tribunal");
  if (has("dog") && has("dunedin") && has("annual", "renew") && !has("first"))
    return direct("renew-dog-dunedin");
  if (
    has("lower") &&
    has("hutt") &&
    !has("upper") &&
    has("rubbish", "bin", "bins", "crate", "recycling") &&
    has(
      "missed",
      "skipped",
      "emptied",
      "collected",
      "uncollected",
      "miss",
      "unemptied",
    )
  )
    return direct("hutt-missed");
  if (has("whanau") && has("ora")) {
    if (has("pacific", "pasifika", "pasefika", "tatou"))
      return direct("tatou", "whanau-ora");
    if (has("rotorua") || /\bte arawa\b/.test(t))
      return direct("te-arawa", "whanau-ora");
  }
  if (
    has(
      "register",
      "join",
      "rehita",
      "membership",
      "enrol",
      "registration",
      "whakapapa",
    )
  ) {
    if (has("ngapuhi") || /\bnga puhi\b/.test(t))
      return direct("ngapuhi", "iwi");
    if (has("waikato") && has("tainui")) return direct("waikato-tainui", "iwi");
  }
  if (
    has("whenua", "land") &&
    has("maori", "whenua", "court") &&
    has(
      "succession",
      "inherit",
      "inherited",
      "inheritance",
      "succeed",
      "whakakapi",
    )
  )
    return direct("succession", "whenua");
}

// Return only curated values. Never echo the topic into a search or output.
export function enrich(topic, result, direct) {
  if (result.fallback || result.routes.length === 0) return result;
  const t = plain(topic);
  const first = result.routes[0];
  const add = (id) => {
    if (!result.routes.some((r) => r.id === id))
      result.routes.push(direct(id).routes[0]);
  };
  if (
    first.id === "bond" &&
    /\b(refuse|refused|refuses|dispute|disagree|wont|will not|cant agree|cannot agree|not signing)\b/.test(
      t,
    )
  ) {
    first.step =
      "Read Cannot agree on the bond refund. If there is a dispute, check the Tenancy Tribunal application guidance. If someone is simply unreachable, check the separate contact instructions with Tenancy Services.";
    add("tenancy-tribunal");
  }
  if (
    first.id === "succession" &&
    (noPaper.test(t) || offline.test(t) || noCall.test(t))
  ) {
    first.step =
      "Use the succession checklist. Ask the Māori Land Court district office about an accessible way to get or submit the form. Keep whakapapa and documents out of chat.";
    add("mlc-rotorua");
  }
  if (
    first.id === "passport-urgent" &&
    /\b(lost|stolen|missing|damaged)\b/.test(t)
  )
    add("passport-missing");
  if (
    [
      "mymsd-login",
      "mymsd-application",
      "benefit-apply",
      "msd-letters",
      "msd-review",
      "msd-review-medical",
      "work-income-meeting-agent",
      "winz-appointment",
      "winz-complaint",
    ].includes(first.id)
  ) {
    if (/\b(braille|large print|easy read|accessible format)\b/.test(t))
      add("msd-formats");
    if (/\b(deaf|nzsl|hearing|relay|speech)\b/.test(t)) add("access-msd-nzsl");
    else if (/\b(interpreter|translation|language)\b/.test(t))
      add("access-msd-interpreter");
    else if (
      noCall.test(t) ||
      offline.test(t) ||
      (noPaper.test(t) && !first.id.startsWith("msd-review"))
    )
      add("msd-centre");
  }
  if (
    ["passport-paper", "passport", "tenancy-tribunal", "acc-review"].includes(
      first.id,
    ) &&
    noPaper.test(t)
  ) {
    first.step =
      "Look for the online or contact option on the linked page. Ask for help obtaining the form in a usable format before travelling.";
    add("community-help");
  }
  if (first.id === "passport-paper" && (noPaper.test(t) || offline.test(t))) {
    if (noCall.test(t) || /\b(overseas|abroad|australia|london)\b/.test(t))
      add("passport-contact");
    else add("passport-nz");
    if (offline.test(t))
      first.step =
        "Ask NZ Passports for a paper application and how to return it. Use the contact alternative below if you cannot download the form.";
  }
  if (
    first.id === "dunedin-fault" &&
    /\b(cost|who pays|pay|responsible)\b/.test(t)
  ) {
    first.step =
      "Report the leak and ask the council to confirm responsibility before arranging paid work. Check whether the leak is at the meter, on the street or on private property.";
  }
  return result;
}
