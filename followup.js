import { travel } from "./journeys.js";
// Existing applications and contact problems need a route back to the right
// organisation. Never imply an application, payment or change has been made.
export function followUp(t, has, direct) {
  const mentions = (re) => re.test(t);
  if (
    has("hospital") &&
    (has("discharge", "discharged", "leaving", "leave", "discharging") ||
      mentions(/\b(going home|transport home|home help)\b/))
  )
    return direct("leaving-hospital");
  if (has("towed", "towing") && has("car", "van", "vehicle")) {
    const pickup =
      has("school", "daycare", "kindergarten") &&
      has("child", "daughter", "son", "tamariki");
    const r = direct("council", "private-towing");
    if (pickup)
      r.guidance =
        "First contact the school or caregiver and arrange safe collection. " +
        r.guidance;
    r.question =
      "Was the vehicle on a public road or private property, and in which town?";
    r.routes[0].step =
      "For a public road, check the local council or transport authority for towed vehicles.";
    return r;
  }
  if (
    has("birth") &&
    has("registration", "register", "registered") &&
    has("already", "sent", "submitted", "registered") &&
    has("add", "parent", "correct", "amend", "change", "wrong")
  ) {
    const r = direct("bdm-contact");
    r.routes[0].step =
      "Ask Births, Deaths and Marriages how to amend a submitted registration or add a parent and what evidence is required. Do not register the same birth again.";
    return r;
  }
  if (
    has("visa") &&
    has("number") &&
    has("tax", "ird") &&
    !has("expiry", "expires", "declined", "expired", "status")
  ) {
    const r = direct("immigration", "ird");
    if (has("work", "job", "employment"))
      r.routes[0].step =
        "Check the work visa options for your job offer. Confirm the requirements directly with Immigration New Zealand.";
    return r;
  }
  if (
    has("place", "places", "geographic", "town") &&
    has("name", "names") &&
    has("maori", "official", "gazetteer")
  )
    return direct("place-name");
  if (has("gazetteer")) return direct("place-name");
  if (
    has("citizenship") &&
    mentions(/\b(easy read|easyread|braille|large print|accessible format)\b/)
  ) {
    const r = direct("citizenship-contact");
    r.routes[0].step =
      "Ask the Citizenship Office for Easy Read or your preferred format. Ask how they can explain the information if that format is unavailable.";
    return r;
  }
  if (
    has("bond", "tenancy") &&
    mentions(/\b(hear|hearing|deaf|speech|relay)\b/) &&
    !has("tribunal", "court", "eviction")
  ) {
    const r = direct("tenancy-language-support");
    r.routes[0].step =
      "Open the Deaf or hearing-impaired contact section for Video Relay, or use the written enquiry option. Select the bond topic for a lodgement or refund.";
    return r;
  }
  if (
    has("ird", "tax", "myir") &&
    mentions(
      /\b(self employed|self employment|working for myself|sole trader)\b/,
    ) &&
    !has("return", "gst", "loan", "payment")
  )
    return direct("self-employed", "ird-message");
  if (
    has("kohanga") &&
    has("funding", "fund", "grants", "grant", "finance", "putea")
  )
    return {
      ...direct("kohanga-trust"),
      question:
        "What is the funding for, such as running costs, property or a new kōhanga reo?",
    };
  if (
    (has("wff") &&
      !has(
        "complaint",
        "review",
        "declined",
        "change",
        "cancel",
        "update",
        "debt",
        "payments",
        "payment",
        "contact",
      )) ||
    (mentions(/\bworking for families\b/) &&
      has(
        "estimate",
        "calculator",
        "amount",
        "calculate",
        "eligible",
        "qualify",
      ))
  )
    return direct("wff-estimate");
  if (
    has("family", "families", "whanau", "parents") &&
    !has(
      "ora",
      "court",
      "leave",
      "violence",
      "emergency",
      "staying",
      "home",
      "adoption",
      "school",
      "immigration",
    ) &&
    (has("financial", "benefits") ||
      mentions(/\bfamily assistance\b/) ||
      (has("claim") &&
        !has("injury", "injured", "accident", "insurance", "compensation"))) &&
    !has(
      "childcare",
      "supporting",
      "leave",
      "visa",
      "tax",
      "immigration",
      "acc",
      "decision",
      "appeal",
      "stopped",
      "contact",
      "review",
      "working",
      "deaf",
      "interpreter",
      "nzsl",
      "speech",
    )
  )
    return direct("support", "wff-estimate");
  if (
    has("benefits", "benefit") &&
    has("notified", "notifications", "alerts", "alert") &&
    !has("letter", "letters", "mymsd", "winz", "msd")
  ) {
    const r = direct("support");
    r.guidance =
      "I cannot monitor entitlements or send reminders. Check possible support on the official site. MyMSD letter notifications are separate. " +
      r.guidance;
    return r;
  }
  const trip = travel(t, direct);
  if (trip) return trip;
  if (has("scams") && has("report", "reporting", "reported"))
    return direct("report-scams");
  if (has("nzroa") || /\brecord of achievement\b/.test(t))
    return direct("nzqa-record");
  if (
    has("record") &&
    !has(
      "police",
      "medical",
      "criminal",
      "court",
      "health",
      "land",
      "education",
      "school",
      "tax",
      "birth",
      "military",
      "war",
      "service",
    ) &&
    mentions(/\b(my|own|copy of) records?\b/)
  )
    return {
      ...direct("directory"),
      question:
        "What kind of record do you need, or which organisation holds it? A general topic is enough.",
    };
  if (
    mentions(/\b(owe money|owe them money|debt letter)\b/) &&
    !has("ird", "tax", "winz", "msd", "fine", "studylink", "acc")
  )
    return {
      ...direct("directory"),
      question:
        "Which organisation does the letter name? Check its contact details independently before paying. Do not share the letter or a reference number.",
    };
  if (
    has("claim", "compensation") &&
    mentions(/\bclaim compensation\b/) &&
    !has("injury", "acc", "flight", "damage", "insurance", "work")
  )
    return {
      ...direct("directory"),
      question:
        "What is the claim about, such as an injury, a purchase or a service? No personal details needed.",
    };
  if (
    has("food") &&
    has(
      "stall",
      "market",
      "permit",
      "licence",
      "vendor",
      "selling",
      "sell",
      "trading",
    )
  )
    return direct("food-trading", "council");
  if (
    has("wahi") &&
    has("tapu") &&
    has("damage", "damaged", "harm", "report", "contact", "destroyed")
  )
    return direct("heritage", "iwi");
  if (
    has(
      "certify",
      "witnessed",
      "certified",
      "certification",
      "authenticated",
    ) &&
    has("documents", "document", "copy", "copies", "paperwork")
  )
    return direct("certify");
  if (
    has("school", "schools") &&
    has("complain", "concerns", "complaints", "complaint")
  )
    return direct("education-complaint");
  if (
    has("school", "teacher", "student", "child") &&
    mentions(/\blearning support\b/)
  )
    return direct("learning-support");
  if (
    (has("legal", "lawyer") &&
      has("advice", "lawyer", "childcare", "separation")) ||
    mentions(/\blegal help\b/)
  )
    return has("childcare")
      ? direct("childcare", "legal-help")
      : direct("legal-help");
  if (
    has("myir", "ird") &&
    has("return", "file", "filing") &&
    mentions(/\b(log in|sign in|login|for me)\b/)
  ) {
    const r = direct("tax-return", "myir-login");
    r.guidance =
      "I cannot log in or file on your behalf. Do not share credentials. Check the return type first. " +
      r.guidance;
    return r;
  }
  if (
    has("ird") &&
    has("number") &&
    has("bank", "banking") &&
    has("account") &&
    !has("update", "change", "correct")
  )
    return direct("ird", "open-account");
  if (
    has("child") &&
    has("support") &&
    has("income", "assessment", "assessed", "earnings", "estimate") &&
    !has("winz", "work", "learning")
  )
    return direct("child-support-change");
  if (
    has("student", "studylink") &&
    has("allowance") &&
    has(
      "income",
      "earning",
      "earnings",
      "wages",
      "pay",
      "shifts",
      "work",
      "job",
      "stopped",
    )
  )
    return direct("student-earnings", "study-contact");
  if (
    has("fine") &&
    has("paid", "reminder", "balance", "receipt") &&
    !has("parking", "council")
  )
    return direct("justice-enquiry");
  if (has("acc") && has("earnings", "weekly", "compensation", "wrong")) {
    const r = direct("acc-contact", "acc-review");
    r.routes[0].step =
      "Contact ACC about the claim and ask which earnings were used and how to supply a correction. For a formal decision check the review option and current deadline.";
    return r;
  }
  if (
    has("wedding", "marriage") &&
    has("venue", "location", "amend", "correction", "change")
  ) {
    const r = direct("bdm-contact", "marriage");
    r.routes[0].step =
      "Contact Births, Deaths and Marriages about amending an existing licence or application. Confirm any venue change with your celebrant before the ceremony.";
    return r;
  }
  if (
    has("passport") &&
    mentions(/\b(cannot|cant|unable to) sign\b/) &&
    !mentions(/\bsign in\b/)
  ) {
    const r = direct("passport-contact");
    r.routes[0].step =
      "Ask NZ Passports about alternatives to a handwritten signature before submitting the application. Choose the contact option for your location.";
    return r;
  }
  if (
    has("enrolment", "electoral", "voter", "vote") &&
    has(
      "misspelt",
      "spelling",
      "spelt",
      "wrong",
      "correct",
      "update",
      "typo",
    ) &&
    !has("school")
  )
    return direct("enrol-update");
  if (
    has("vote", "election", "electoral", "voter") &&
    has("access", "accessible", "wheelchair", "mobility", "disability")
  ) {
    const r = direct("vote");
    r.routes[0].step =
      "Use the voting place finder for the current election. Check wheelchair access and available assistance for that venue with the Electoral Commission before travelling.";
    return r;
  }
  if (
    has("benefit", "winz", "superannuation", "pension", "msd") &&
    (has("overseas", "abroad", "australia") ||
      (has("superannuation", "pension") &&
        has("travel", "travelling") &&
        has("dates", "date", "plans")))
  )
    return direct(
      "benefit-travel",
      ...(has("tax", "ird") ? ["tax-leaving"] : []),
    );
  if (
    has("tax", "ird") &&
    has("leaving", "moving", "move") &&
    has("overseas", "australia", "abroad")
  )
    return direct("tax-leaving");
  const visa = has("immigration", "visa", "inz");
  if (
    visa &&
    has(
      "expire",
      "expires",
      "expiring",
      "expiry",
      "expired",
      "ends",
      "runs",
      "ending",
    )
  )
    return direct("visa-expiry", "inz-help");
  if (
    visa &&
    (has(
      "wrong",
      "correct",
      "correction",
      "mistake",
      "error",
      "update",
      "upload",
      "interpreter",
      "translator",
      "letter",
      "support",
      "contact",
      "stuck",
      "trouble",
      "technical",
      "login",
      "password",
      "approve",
      "access",
      "amend",
      "appointment",
      "fix",
    ) ||
      mentions(/\b(chang\w*|address)\b.*\bapplication\b/))
  ) {
    const r = direct("inz-help");
    if (has("approve"))
      r.guidance =
        "Only Immigration New Zealand can decide this. The assistant cannot approve, lodge or expedite applications. " +
        r.guidance;
    if (has("appointment"))
      r.routes[0].step =
        "Ask Immigration New Zealand in advance whether you can bring a support person or arrange an interpreter for that appointment. Do not assume permission.";
    if (has("letter", "read"))
      r.routes[0].step =
        "Use the contact option for an existing application. Ask for an interpreter or for the letter to be explained in an accessible format. Do not upload the letter to chat.";
    return r;
  }
  if (has("citizenship")) {
    if (has("ceremony", "ceremonies", "oath", "affirmation"))
      return direct("citizenship-ceremony", "citizenship-contact");
    if (
      has(
        "update",
        "amend",
        "wrong",
        "document",
        "documents",
        "evidence",
        "correction",
        "sent",
        "submitted",
        "contact",
        "progress",
        "status",
        "waiting",
      )
    )
      return direct("citizenship-contact");
  }
  if (
    has("birth", "death", "marriage") &&
    has("certificate", "order") &&
    (has(
      "delayed",
      "overdue",
      "arrived",
      "tracking",
      "trace",
      "delivery",
      "ordered",
      "waiting",
      "received",
    ) ||
      mentions(/\b(didnt|not|never) (arrive|receive)\b/))
  )
    return direct("bdm-contact");
  if (
    has("birth", "baby", "pepi") &&
    has("register", "registration") &&
    has("maori", "name", "macron", "macrons")
  ) {
    const r = direct("register-birth", "bdm-contact");
    r.routes[0].step =
      "Use SmartStart to register the birth. Check spelling and macrons carefully. For any problem entering the name, ask Births, Deaths and Marriages before submitting.";
    return r;
  }
  if (
    has("hospital", "ward") &&
    has("maori", "kaiawhina", "cultural", "whanau", "liaison", "support")
  )
    return direct("hospital-support");
  if (
    has("reo") &&
    has(
      "learn",
      "ako",
      "course",
      "courses",
      "classes",
      "study",
      "beginner",
      "lessons",
    ) &&
    !has("school", "kura", "kohanga")
  )
    return direct("te-reo-course");
  if (has("tax", "ird", "myir") || mentions(/\bworking for families\b/)) {
    if (
      has("bank", "banking") &&
      has("account", "details", "update", "change", "correct")
    )
      return direct("ird-bank");
  }
  if (
    has("acc", "myacc") &&
    has(
      "upload",
      "evidence",
      "support",
      "document",
      "documents",
      "contact",
      "advocate",
      "talk",
      "speak",
      "representative",
    ) &&
    !has("review", "appeal", "challenge")
  )
    return direct("acc-contact");
  if (
    has("studylink", "mystudylink") ||
    mentions(/\b(study link|student (loan|allowance))\b/)
  ) {
    if (
      has("course", "programme", "study") &&
      has("change", "switch", "transfer", "changed", "changing", "different")
    )
      return has("dates", "date")
        ? direct("study-dates", "study-contact")
        : direct("study-contact");
    if (has("contact", "email", "message", "phone", "write", "credit", "call"))
      return direct("study-contact");
  }
  if (
    has("housing", "house") &&
    (has("waiting", "list", "register", "public", "state", "social") ||
      /\bapplication\b/.test(t)) &&
    has(
      "add",
      "remove",
      "update",
      "changed",
      "change",
      "correct",
      "moved",
      "pregnant",
    )
  )
    return direct("public-housing-update");
  if (
    has("winz", "mymsd", "benefit", "msd") &&
    mentions(/\bapplication\b/) &&
    has("cancel", "withdraw", "stop", "withdrawal")
  ) {
    const r = direct("mymsd-application", "msd-centre");
    r.routes[0].step =
      "Check if the application is saved or submitted in MyMSD. Ask Work and Income to confirm how to withdraw it and confirm the outcome. Do not assume closing the form cancels it.";
    return r;
  }
  if (
    has("passport") &&
    has(
      "froze",
      "frozen",
      "crashed",
      "paid",
      "payment",
      "charged",
      "failed",
      "stuck",
      "error",
    )
  ) {
    const r = direct("passport-contact", "passport-progress");
    r.routes[0].step =
      "Check your application dashboard. If a payment or submission might have gone through, ask NZ Passports to confirm before paying or applying again. Keep receipts private.";
    return r;
  }
  if (
    has("driving", "driver", "licence") &&
    has("test") &&
    has("lost", "missing", "stolen", "temporary", "identification")
  )
    return direct("test-id", "lost", "driving-test");
  if (
    has("consent", "consents", "permit") &&
    has("shed", "carport", "pergola", "deck", "fence", "exempt", "exemption")
  )
    return direct("consent-check", "council");
  if (
    has("car", "vehicle") &&
    mentions(
      /\b(who owns|find (?:the )?owner|owners? name|whose car|identify (?:the )?owner)\b/,
    )
  )
    return direct("vehicle-privacy");
  if (
    has("cat", "dog", "pet") &&
    has("missing", "lost", "lostpet") &&
    !has("registration", "tag", "rego")
  )
    return direct("lost-pet");
}
