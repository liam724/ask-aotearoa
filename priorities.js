import { matchCouncils } from "./councils.js";
// These rules resolve tasks where a single matching word can suggest a harmful
// or unrelated page. They cannot determine whether someone is safe.
export const emergencyGuidance =
  "If anyone in New Zealand is in immediate danger, say to call 111 now for Police, Fire or Ambulance. Do not delay that advice to browse, ask questions or collect details.";

export function foodBankRequest(topic) {
  return /\bfood[ -]?(?:bank|parcel)s?\b/i.test(topic);
}

export function powerDisconnection(has) {
  return (
    has("electricity", "power") &&
    (has("disconnect", "disconnection", "disconnected") ||
      (has("cut") && has("off", "company", "bill", "notice")))
  );
}

export function rentSupport(topic, has) {
  return (
    has("rent", "rental") &&
    !has(
      "bond",
      "increase",
      "refund",
      "repairs",
      "landlord",
      "review",
      "dispute",
    ) &&
    (has("arrears", "overdue") ||
      /\b(?:struggling to|cannot|cant|can.t|unable to|need to|help to|help) (?:(?:pay(?:ing)?|afford) (?:for )?|with )(?:my |our |the )?rent\b/i.test(
        topic,
      ))
  );
}

export function priorityRoute(topic, has, direct, ask) {
  const text = topic
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[’']/g, "")
    .replace(/-/g, " ")
    // Remove only the negated clause. An independent emergency still wins.
    .replace(
      /\b(?:(?:nobody|no one) (?:is |was )?|not |isnt |arent )in (?:immediate )?danger\b/g,
      "non emergency",
    );
  const mentions = (expression) => expression.test(text);
  const nonEmergency = mentions(
    /\b(non emergency|not an emergency|not in (immediate )?danger|last week|yesterday|historical|already reported|drill|last year|last month|was on fire|fire report|after the fire|used to be)\b/,
  );
  const immediate = mentions(
    /\b(right now|happening now|as we speak|in progress|underway)\b/,
  );
  const harm = has(
    "hurt",
    "hitting",
    "abuse",
    "abused",
    "harmed",
    "violence",
    "harming",
    "attacked",
    "beaten",
  );
  const childConcern =
    (has("child", "baby", "tamariki", "toddler") &&
      (has(
        "abuse",
        "abused",
        "beaten",
        "harmed",
        "neglect",
        "neglected",
        "harming",
      ) ||
        mentions(
          /\b(being hurt|hurting (a |my |the )?child|hitting (a |my |the )?child)\b/,
        ))) ||
    mentions(
      /\b(child protection|oranga tamariki report|report a concern about a child)\b/,
    );
  const partnerThreat =
    mentions(
      /\b(domestic abuse|family violence|domestic violence|unsafe at home)\b/,
    ) ||
    (has("partner", "husband", "wife", "ex") &&
      has(
        "threat",
        "threats",
        "threatening",
        "scared",
        "unsafe",
        "abusive",
        "hurting",
        "hit",
        "assaulted",
      ));
  const gasLeak =
    has("gas") &&
    has("smell", "smelling", "odour", "odor", "leak", "leaking", "escaping");
  const fire =
    !has("ban", "permit", "training", "drill", "insurance") &&
    (mentions(
      /\b(on fire|burning down|house is burning|building is burning|fire (in|at) (a |the |my |our )?(flat|house|building|kitchen|home)|house fire|need (the )?fire brigade)\b/,
    ) ||
      (has("smoke") && has("pouring", "coming", "filling", "billowing")));
  const medical =
    mentions(
      /\b(not breathing|stopped breathing|difficulty breathing|trouble breathing|struggling to breathe|cant breathe|cannot breathe|unconscious|need (an )?ambulance|ambulance now)\b/,
    ) ||
    (has("unresponsive", "collapsed") &&
      !has(
        "website",
        "site",
        "app",
        "server",
        "computer",
        "portal",
        "wall",
        "roof",
        "bridge",
        "fence",
        "road",
        "bank",
        "business",
        "company",
        "login",
        "browser",
      ));
  const incident =
    mentions(
      /\b(breaking into (my |a |our |the )?(home|house|flat|car|shop)|being attacked|attacking me|in immediate danger|life is at risk)\b/,
    ) ||
    (immediate &&
      (partnerThreat ||
        has("intruder", "burglary") ||
        (harm && has("attacked", "harming", "hitting", "violence")))) ||
    (childConcern && mentions(/\bbeing (hurt|harmed|abused|beaten)\b/));
  // A past event in another clause must not suppress a current emergency.
  const currentDanger =
    mentions(
      /\b(cant breathe|cannot breathe|is not breathing|isnt breathing|is unconscious|unconscious (?:right )?now|is (?:having (?:difficulty|trouble) breathing|struggling to breathe)|(?:difficulty breathing|trouble breathing) (?:right )?now|is on fire|is being attacked|is breaking into|is in immediate danger)\b/,
    ) &&
    !mentions(
      /\b(pretend|practice|drill|training|yesterday (?:they|he|she) said)\b/,
    );
  const danger = fire || medical || incident || currentDanger;
  if (
    danger &&
    (currentDanger ||
      !nonEmergency ||
      (immediate && !has("not", "drill")) ||
      (medical &&
        has("breathing") &&
        !has(
          "was",
          "were",
          "yesterday",
          "last",
          "drill",
          "practice",
          "training",
        )))
  ) {
    const result = direct(
      "emergency",
      ...(has("deaf", "nzsl", "text", "txt", "speech", "hearing")
        ? ["emergency-text"]
        : []),
      ...(childConcern
        ? ["child-safety"]
        : partnerThreat
          ? ["safe-housing"]
          : []),
    );
    result.guidance = emergencyGuidance;
    return result;
  }
  if (gasLeak || partnerThreat || childConcern) {
    const result = direct(
      gasLeak ? "gas-leak" : partnerThreat ? "safe-housing" : "child-safety",
    );
    result.guidance =
      emergencyGuidance + " If safe, use the linked service for further help.";
    return result;
  }
  if (
    has("emergency") &&
    has("text", "texting", "txt", "sms") &&
    has(
      "police",
      "register",
      "registration",
      "deaf",
      "nzsl",
      "hearing",
      "speech",
    )
  )
    return direct("emergency-text");
  if (
    has("stolen", "lost", "missing", "stole") &&
    has("card", "cards") &&
    has("bank", "banking", "debit", "credit", "eftpos")
  )
    return direct(
      "lost-cards",
      ...(has("licence") ? ["lost"] : []),
      ...(has("stolen", "stole") ? ["stolen-property"] : []),
    );
  if (
    has("crime") &&
    has("report", "reporting") &&
    has("writing", "write", "online", "deaf", "speak", "text")
  ) {
    const r = direct("police-non-emergency-online");
    r.guidance =
      emergencyGuidance +
      " Use this written reporting option only for non-emergencies.";
    return r;
  }
  if (
    has("court", "courts") &&
    (has("loop", "amplifier") || (has("hearing") && has("aid", "aids")))
  )
    return direct("court-hearing");
  if (
    has("jury", "juror", "summons") &&
    !has("fine", "traffic", "debt", "witness")
  ) {
    const r = direct("jury");
    if (has("language", "interpreter", "reo", "nzsl", "deaf")) {
      r.routes[0].step =
        "Contact the jury registry on your summons before attending. Ask what language or access arrangements are possible for jury service. Do not assume a particular arrangement is available.";
    }
    return r;
  }
  if (has("cab") || mentions(/\bcitizens advice bureau\b/))
    return direct("community-help");
  if (has("tsunami"))
    return direct(
      has("napier", "hastings", "hawkes") ? "hb-tsunami" : "civil-defence",
    );
  if (
    (has("river", "rivers") && has("rising", "flooding", "burst")) ||
    (has("flood", "floods", "flooding") &&
      !has("water", "pipe", "leak", "insurance", "main"))
  )
    return direct("civil-defence");
  if (
    has("water") &&
    has(
      "burst",
      "leak",
      "leaking",
      "main",
      "mains",
      "pipe",
      "fault",
      "flooding",
    )
  )
    return direct(has("dunedin", "otepoti") ? "dunedin-fault" : "council");
  if (has("dental", "dentist", "toothache")) {
    if (has("afford", "pay", "cost", "costs", "money", "winz", "grant", "bill"))
      return direct("dental-costs", "health-advice");
    return direct("health-advice");
  }
  if (
    has(
      "medicine",
      "medication",
      "pharmacy",
      "prescription",
      "prescriptions",
    ) &&
    has(
      "afford",
      "cost",
      "costs",
      "pay",
      "payment",
      "grant",
      "money",
      "expensive",
    )
  )
    return direct("medicine-cost", "pharmacy", "health-advice");
  if (
    has("pharmacy", "pharmacies", "chemist", "prescription") &&
    !has("subsidy", "grant", "costs")
  )
    return direct("pharmacy", "health-advice");
  if (
    has("medicine", "medication", "medicines", "meds") &&
    has("collect", "pick", "pickup", "deliver", "delivery", "collecting")
  ) {
    const r = direct("pharmacy");
    r.routes[0].step =
      "Ask the dispensing pharmacy whether someone else can collect the medicine or whether delivery is available. Check their permission and identification requirements before anyone goes.";
    return r;
  }
  if (has("diagnose", "symptoms", "healthline")) return direct("health-advice");
  if (
    (has("police") || (nonEmergency && has("report") && has("assault"))) &&
    !has("check", "vetting", "record", "certificate") &&
    (nonEmergency ||
      has("deaf", "nzsl", "relay", "hearing") ||
      (has("report") && !has("stolen", "theft", "stole")))
  )
    return direct("police-non-emergency-online");
  if (
    has("passport") &&
    has("urgent", "tomorrow", "today", "emergency", "urgently")
  )
    return direct("passport-urgent", "passport");
  if (
    has("passport") &&
    (has("paper", "offline") ||
      mentions(
        /\b(no|without|cant use|cannot use|dont have|do not have) (a |an )?(login|realme|internet|computer)\b/,
      ))
  )
    return direct("passport-paper", "passport");
  const language = has(
    "language",
    "interpreter",
    "translation",
    "translator",
    "english",
    "nzsl",
  );
  const tenancyContact = has("nzsl", "deaf")
    ? ["nzsl-interpreters"]
    : language
      ? ["tenancy-language-support"]
      : [];
  if (
    has("eviction", "evicted") ||
    (has("notice") && has("tenancy", "landlord", "evict", "vacate", "tenants"))
  ) {
    if (has("tonight", "nowhere") || (has("evicted") && has("today")))
      return direct(
        "emergency-housing",
        "tenancy-ending-notice",
        ...tenancyContact,
      );
    return direct("tenancy-ending-notice", "housing-costs", ...tenancyContact);
  }
  if (
    has("power", "electricity") &&
    has("outage", "blackout", "fault", "outages")
  )
    return ask(
      "Which town or district is affected? Check the local electricity network for current outage information.",
      "directory",
    );
  if (powerDisconnection(has)) return direct("power-disconnection", "power");
  if (
    has("water", "watercare") &&
    has("bill", "overdue", "hardship") &&
    has("watercare", "auckland")
  )
    return direct("watercare", "power");
  if (foodBankRequest(topic)) {
    if (has("wellington", "porirua", "hutt", "kapiti"))
      return direct("wellington-food", "food");
    if (has("oamaru", "waitaki")) return direct("oamaru-foodbank", "food");
    if (matchCouncils(topic).length === 1)
      return direct("foodbank-directory", "food");
    return ask(
      "Which town or district should I look in for a foodbank?",
      "food",
    );
  }

  if (
    has("tahu") &&
    has("ngai", "kai") &&
    has("registration", "register", "enrol", "whakapapa", "membership", "join")
  )
    return direct("ngai-tahu-registration");
  if (
    has("marae") &&
    has("emergency", "preparedness", "disaster", "evacuation", "defence")
  )
    return direct("marae-preparedness");
  if (
    has("tangihanga", "funeral", "tangi") &&
    has(
      "cost",
      "costs",
      "grant",
      "pay",
      "afford",
      "support",
      "money",
      "expenses",
    )
  )
    return direct("tangihanga-funeral-grant");
  if (
    has("tiriti", "waitangi", "treaty") &&
    has(
      "claim",
      "claims",
      "tribunal",
      "breach",
      "complain",
      "lodge",
      "complaint",
    )
  )
    return has("contact", "phone", "enquiry")
      ? direct("waitangi-enquiry")
      : direct("waitangi-lodge", "waitangi-enquiry");
  if (
    has("land", "whenua") &&
    has("court", "kooti") &&
    has("letter", "notice", "translator", "explain", "reo")
  )
    return direct("mlc-rotorua", "court-interpreter");
  if (has("land", "whenua") && has("maori", "whanau", "whenua", "court")) {
    if (has("trust", "trusts", "incorporation"))
      return direct("maori-land-trust");
    if (
      !has("succession", "inherit") &&
      has("office", "offices", "phone", "contact", "location")
    )
      return direct("mlc-rotorua");
  }
  if (has("rongoa"))
    return has("acc")
      ? direct("rongoa-entry")
      : direct("hauora", "rongoa-entry");
  if (
    has("maori", "kaupapa") &&
    (has("mental", "wellbeing") || mentions(/\bhauora hinengaro\b/))
  )
    return direct("kaupapa-maori-wellbeing");
  if (has("papakainga") || (has("tpk", "kokiri") && has("housing")))
    return direct("papakainga");
  if (
    has("licence", "driving", "driver") &&
    has("mentor", "mentoring", "programme", "provider", "providers") &&
    !has("renew", "lost", "stolen")
  )
    return direct("community-driver-support");
  if (
    has("driving", "driver", "restricted", "licence") &&
    has("test") &&
    has(
      "disability",
      "wheelchair",
      "adjustments",
      "accommodations",
      "disabled",
      "accessibility",
    )
  ) {
    const r = direct("driving-test");
    r.routes[0].step =
      "Before booking, ask NZTA or the testing agent which arrangements are available for your test and location. Check the support person section. Confirm any adjustments with the testing agent.";
    return r;
  }
  if (
    has("restricted") &&
    !has("cancel", "change", "reschedule", "move", "rebook", "postpone") &&
    has("driving", "driver", "licence", "test") &&
    has("book", "booking", "test")
  )
    return direct("nzta-practical-test-booking");

  if (
    has("court", "courts") &&
    (language ||
      has("braille", "accessible", "accessibility", "format", "deaf") ||
      (has("hard") && has("hearing"))) &&
    !has("winz", "msd")
  )
    return direct("court-interpreter");
  if (has("hospital") && language && has("dunedin"))
    return direct("dunedin-hospital");
  if (has("ird", "myir") && has("deaf", "nzsl"))
    return direct("ird-accessibility", "nzsl-interpreters");
  if ((has("ird", "myir") || (has("child") && has("support"))) && language)
    return direct("ird-other-languages", "ird-accessibility");
  if (
    has("ird", "myir") &&
    has(
      "accessibility",
      "vision",
      "blind",
      "screen",
      "braille",
      "deaf",
      "accessible",
    )
  )
    return direct("ird-accessibility");
  if (
    (has("nzsl") || (has("sign") && has("language"))) &&
    has("information", "videos", "video", "guides") &&
    !has("msd", "work", "winz", "interpreter")
  )
    return direct("nzsl-info");
  if (
    has("bus", "buses", "ebus") &&
    has("nelson", "tasman") &&
    has("access", "accessible", "wheelchair", "mobility")
  )
    return direct("nelson-accessible-buses");
  if (
    has("hutt") &&
    has("lower") &&
    has("council") &&
    has("office", "accessible", "wheelchair", "contact", "phone") &&
    !has("upper")
  )
    return direct("hutt-city");
  if (has("pothole", "potholes") && !has("highway"))
    return direct(has("plymouth", "npdc") ? "npdc-pothole-report" : "council");
  if (has("tenancy", "rent", "rental", "landlord", "flat", "tenant")) {
    if (has("damp", "mould", "mold", "dampness"))
      return direct("tenancy-damp-mould", "tenancy-repairs", ...tenancyContact);
    if (has("repairs", "repair", "broken", "fixed"))
      return direct("tenancy-repairs", ...tenancyContact);
    if (
      tenancyContact.length &&
      !/\b(child ?care|day ?care|preschool)\b/i.test(topic) &&
      !rentSupport(topic, has) &&
      !has(
        "msd",
        "winz",
        "benefit",
        "tonight",
        "nowhere",
        "food",
        "kai",
        "bond",
      )
    )
      return direct(...tenancyContact);
  }
  if (
    has("bond") &&
    has("back", "refund", "return", "refunded") &&
    tenancyContact.length
  )
    return direct("bond", ...tenancyContact);
  if (has("school") && has("uniform", "uniforms", "stationery"))
    return direct("msd-school-uniforms");
  if (
    has("parental") &&
    has("leave") &&
    has("paid", "payment", "payments") &&
    has(
      "challenge",
      "dispute",
      "review",
      "appeal",
      "declined",
      "denied",
      "refused",
      "wrong",
    )
  )
    return direct("parental-payment-contact", "ird-message");
  if (has("parental") && has("leave") && has("paid", "payment"))
    return direct(
      "ird-parental-leave-apply",
      ...(has("baby", "child", "pepi") &&
      has("surname", "name") &&
      has("change")
        ? ["child-name"]
        : []),
    );
  if (
    has("parenting") &&
    (has("support", "programme", "programmes", "providers") ||
      mentions(/\bhelp\b/))
  )
    return direct("family-start-providers");

  // Ask about the service, never the person's identity or circumstances.
  if (
    (has("restaurant", "flight", "flights", "hotel") &&
      has("book", "booking", "reserve")) ||
    (has("essay") && has("write")) ||
    (has("private") && has("mortgage") && has("cheapest", "compare"))
  )
    return {
      fallback: true,
      routes: [],
      guidance:
        "This is outside the public service directory. Explain the scope briefly. Do not suggest a government agency or perform the requested task through this tool.",
    };
  if (
    has(
      "neighbour",
      "neighbours",
      "neighbor",
      "neighbors",
      "colleague",
      "coworker",
    ) &&
    has("benefit", "benefits", "allowance", "payment", "payments", "details")
  )
    return {
      ...direct("directory"),
      fallback: true,
      guidance:
        "Do not look up or share anyone’s private details. Offer only general information about the public service.",
    };
  if (
    has("land") &&
    !has(
      "maori",
      "whenua",
      "tribunal",
      "court",
      "titles",
      "sale",
      "transfer",
      "tax",
      "iwi",
      "housing",
    )
  )
    return ask(
      "Do you mean Māori land, a property record or a council planning question?",
      "directory",
    );
  if (
    has("licence") &&
    !has("food") &&
    !has(
      "driver",
      "driving",
      "car",
      "vehicle",
      "marriage",
      "married",
      "wedding",
      "renew",
      "replace",
      "lost",
      "expired",
      "stolen",
      "restricted",
      "full",
      "overseas",
      "learner",
      "test",
      "first",
    )
  )
    return ask("Which type of licence do you need?", "directory");
  if (
    has("landlord") &&
    has("allowed", "legal") &&
    !has("notice", "bond", "rent", "eviction", "repairs")
  )
    return ask(
      "Is this about rent, repairs, a bond or another tenancy issue?",
      "tenancy",
    );
  if (
    has("card") &&
    !has(
      "community",
      "health",
      "payment",
      "credit",
      "debit",
      "gold",
      "supergold",
      "identity",
      "student",
      "mobility",
      "bank",
      "library",
    )
  )
    return ask(
      "What kind of card do you need help with? Please leave out card numbers.",
      "directory",
    );
  if (has("council") && has("complain", "complaints", "complaint"))
    return ask("Which council or district is this about?", "council");
  if (has("rubbish", "waste") && has("report") && !has("collection", "dumping"))
    return ask(
      "Which town or district, and is this a missed collection or dumped rubbish?",
      "council",
    );
}
