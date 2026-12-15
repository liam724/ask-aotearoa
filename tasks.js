import { additional } from "./additional.js";
import { followUp } from "./followup.js";
// Only explicit task rules may select these. Keep changing policy at the source.
// The last field is a small content check for the weekly source review.
export const tasks = [
  ...additional,
  [
    "inz-help",
    "Help with an application · Immigration New Zealand",
    "www.immigration.govt.nz/contact-us/",
    "visa correction technical issue interpreter Immigration contact",
    "Use the contact options for an existing application. Ask Immigration New Zealand how to correct or supply information securely. For language help, request an interpreter. Keep references, documents and letters out of chat.",
    "application",
  ],
  [
    "visa-expiry",
    "Visa expiry · Immigration New Zealand",
    "www.immigration.govt.nz/process-to-apply/once-you-have-a-visa/if-you-stay-in-new-zealand-after-your-visa-expires/",
    "visa ends expiry expires expired",
    "If expiry is close or has passed, contact Immigration New Zealand now. Check the official expiry guidance for your situation. Do not assume an application or technical problem extends a visa.",
    "visa expires",
  ],
  [
    "study-contact",
    "Contact StudyLink online · StudyLink",
    "studylink.govt.nz/online_forms/studylink_contact_us_form/new",
    "write StudyLink email contact support mobile",
    "Use the online enquiry form for a reply by email. For a course change, ask how it affects your existing application before applying again. Check the current response time for urgent requests.",
    "contact studylink",
  ],
  [
    "study-dates",
    "Changed study dates · StudyLink",
    "www.studylink.govt.nz/in-study/study-details/change-study-dates.html",
    "change course dates study dates loan",
    "Check the section for your new start date. Tell StudyLink about the changed dates and check whether you need a returning application.",
    "study dates",
  ],
  [
    "public-housing-update",
    "Changes while waiting for public housing · Work and Income",
    "www.workandincome.govt.nz/housing/find-a-house/waiting-for-public-housing.html",
    "update housing application household change",
    "Use the change of circumstances instructions. Tell Work and Income if someone joins or leaves the household and ask them to confirm the application was updated.",
    "situation changes",
  ],
  [
    "citizenship-contact",
    "Current application enquiries · Citizenship Office",
    "www.govt.nz/organisations/department-of-internal-affairs/citizenship-contact-information/contact-the-citizenship-office/",
    "citizenship application documents correction",
    "Use the contact option for an existing application. Ask how to correct the submitted information or send replacement evidence securely. Do not include documents in chat.",
    "current application",
  ],
  [
    "citizenship-ceremony",
    "Citizenship ceremonies · Govt.nz",
    "www.govt.nz/browse/passports-citizenship-and-identity/nz-citizenship/how-to-apply-for-nz-citizenship/citizenship-ceremonies/",
    "citizenship ceremony oath affirmation te reo",
    "Check the section on the oath or affirmation in te reo Māori. Ask the ceremony organiser about language arrangements for the rest of the event.",
    "affirmation",
  ],
  [
    "bdm-contact",
    "Contact Births, Deaths and Marriages · Govt.nz",
    "www.govt.nz/organisations/births-deaths-and-marriages/births-deaths-marriages-offices/in-new-zealand/",
    "certificate order missing tracking delay BDM",
    "For a missing certificate, check with the BDM contact centre before ordering again. Have the order confirmation ready for BDM. Use the overseas contact options if needed.",
    "contact centre",
  ],
  [
    "ird-bank",
    "Update bank account details · Inland Revenue",
    "www.ird.govt.nz/managing-my-tax/updating-my-details/update-my-bank-account-details",
    "myIR working for families bank account",
    "In myIR choose the relevant account or payment type. Read the specific requirements for Working for Families if applicable. Enter bank details only in myIR.",
    "bank account",
  ],
  [
    "acc-contact",
    "Get help with a claim · ACC",
    "www.acc.co.nz/contact",
    "ACC claim documents trouble upload contact",
    "Choose claim enquiries. For an upload problem, ask ACC to confirm what arrived and which secure alternative to use. Keep documents and claim details out of chat.",
    "claim enquiries",
  ],
  [
    "hospital-support",
    "Support during a hospital stay · Health New Zealand",
    "www.healthnz.govt.nz/hospitals-services/services-support/public-hospitals/your-stay-in-hospital",
    "hospital Maori support cultural liaison patient whānau",
    "Ask the ward team for Māori health or whānau support, or an interpreter if needed. Services vary. Ask which hospital only to find the local team, never for medical details.",
    "support",
  ],
  [
    "te-reo-course",
    "Learn te reo Māori online · Te Wānanga o Raukawa",
    "www.wananga.com/courses/poupou-huia-te-reo-1",
    "learn te reo Māori beginner study adult",
    "For an online option check Poupou Huia Te Reo, the level, next intake and enrolment requirements. For in-person classes ask for a town or region.",
    "language",
  ],
  [
    "medicine-cost",
    "Help with prescription costs · Work and Income",
    "www.workandincome.govt.nz/eligibility/health-and-disability/prescriptions-and-gp-costs",
    "prescription pharmacy costs medication",
    "Check the prescription cost options and how to apply. If medicine is needed today, ask a pharmacist or an after-hours health service for help now. Do not wait for a funding decision for urgent care.",
    "prescription",
  ],
  [
    "consent-check",
    "Check if building consent is needed · Building Performance",
    "buildit.codehub.building.govt.nz/",
    "shed exemption building consent check",
    "Use the official tool for the type of work and read its exclusions. Confirm local planning requirements and anything the tool does not cover with the council before starting.",
    "building consent",
  ],
  [
    "test-id",
    "Identification at a driving test · NZTA",
    "www.nzta.govt.nz/driver-licences/apply-for-a-car-licence/identification",
    "driving test identity lost licence ID",
    "Read the practical test ID rules, including the section for a temporary licence. If your licence is missing and the test is soon, contact the testing agent now about ID or rebooking.",
    "practical driving test",
  ],
  [
    "vehicle-privacy",
    "Registered person and ownership · NZTA",
    "www.nzta.govt.nz/vehicles/the-motor-vehicle-register/your-responsibilities-as-the-registered-person",
    "owner vehicle privacy registered person",
    "A registration record does not prove ownership. Do not identify a private individual or request a plate in chat. For a parking or safety problem, use the appropriate reporting service.",
    "registered person",
  ],
  [
    "lost-pet",
    "LostPet · Companion Animal Register, independent service",
    "www.animalregister.co.nz/lostpet-info/",
    "report lost pet cat dog missing",
    "Use LostPet to check listings or report a lost animal. Ask the local council or a nearby shelter as well. This directory cannot locate a pet in real time.",
    "lostpet",
  ],
  [
    "passport-nz",
    "Contact NZ Passports in New Zealand",
    "www.passports.govt.nz/contactus/in-new-zealand",
    "passport application support in NZ",
    "In New Zealand, call NZ Passports on 0800 22 50 50 to ask about a paper form or a stalled application. If calling is difficult, check the email and appointment options.",
    "0800 22 50 50",
  ],

  [
    "winz-complaint",
    "Make a complaint about service · Work and Income",
    "www.workandincome.govt.nz/about-work-and-income/feedback-and-complaints/making-a-complaint.html",
    "WINZ complaint staff service feedback",
    "For a problem with service, open How to make a complaint. Choose a contact method or the online form. To challenge a decision about support, check the separate review process.",
    "how to make a complaint",
  ],
  [
    "winz-appointment",
    "Book, change or cancel an appointment · Work and Income",
    "www.workandincome.govt.nz/about-work-and-income/our-services/appointments.html",
    "WINZ appointment change reschedule",
    "Open Appointments and check the contact options for booking, changing or cancelling a time. If you cannot attend, ask about alternatives and check what to bring.",
    "appointment",
  ],
  [
    "visa-declined",
    "Options after a visa decision · Immigration New Zealand",
    "www.immigration.govt.nz/process-to-apply/if-your-visa-is-declined/",
    "declined visa challenge appeal review",
    "Choose temporary or residence visa. Check the current conditions and time limits for that decision on the agency page. Do not assume you qualify for review.",
    "declined",
  ],
  [
    "tax-code",
    "Choose a tax code · Inland Revenue",
    "www.ird.govt.nz/income-tax/income-tax-for-individuals/tax-codes-and-tax-rates-for-individuals/what-tax-code-should-i-use",
    "IRD tax code check tool",
    "Use Inland Revenue’s tax code tool. Enter income details only on the official site. Check with Inland Revenue if you are unsure which situation fits.",
    "tax code",
  ],
  [
    "study-address",
    "Update your address or contact details · StudyLink",
    "studylink.govt.nz/in-study/change-in-circumstances/address-and-contact-details.html",
    "update MyStudyLink address phone",
    "Choose the section for the support you get. For online updates open Personal details in MyStudyLink. Check separately how to report housing costs.",
    "personal details",
  ],
  [
    "ird-relay",
    "Contact Inland Revenue through NZ Relay",
    "www.ird.govt.nz/contact-us/general/language-and-accessibility/deaf-and-hearing-impaired",
    "hearing speech Deaf NZ Relay",
    "Open Contact us through NZ Relay for accessible contact options. Keep tax and identity information out of chat.",
    "nz relay",
  ],
  [
    "foodbank-directory",
    "Find a foodbank · Foodbank New Zealand, independent directory",
    "www.foodbank.co.nz/foodbanks",
    "local food bank directory food parcel",
    "Use the directory for the area already supplied. Contact the provider to confirm availability, referrals and what to bring before travelling. Do not assume it covers every town.",
    "foodbank",
  ],
  [
    "passport-contact",
    "Get help with a passport application · NZ Passports",
    "www.passports.govt.nz/contactus",
    "passport problems contact office",
    "Choose your country or location to get the right passport office. For New Zealand check email or an in-person appointment if a phone call is difficult.",
    "contact",
  ],

  [
    "ird-sites",
    "Find an Inland Revenue office · Inland Revenue",
    "www.ird.govt.nz/locations",
    "IRD walk in office customer sites",
    "Select your island and town. Check the local opening hours and walk-in or appointment options before travelling.",
    "walk in",
  ],
  [
    "te-arawa",
    "Te Arawa Whānau Ora · Rotorua",
    "tearawawhanauora.org.nz/self-referral/",
    "whānau ora kaiārahi navigator Rotorua Te Arawa",
    "Check the provider’s contact details to ask about navigation in your area. For self-referral, check consent first. Give personal details only to the provider, never in chat.",
    "self referral",
  ],
  [
    "tatou",
    "Tātou Collective · Pacific Whānau Ora providers",
    "tatoucollective.nz/for-whanau/find-a-service/",
    "Pasifika Pacific Whānau Ora services",
    "Find a provider by region and check coverage. Ask the provider about access and languages. No need to give a family history to the chat.",
    "service provider",
  ],
  [
    "ngapuhi",
    "Iwi registration · Ngāpuhi",
    "ngapuhi.iwi.nz/iwi-registration-2025/registration/",
    "Ngāpuhi registration enrolment rēhita",
    "Read the preparation section and choose online or the downloadable form. Share whakapapa only with the iwi through its own process.",
    "register online",
  ],
  [
    "waikato-tainui",
    "Tribal register · Waikato-Tainui",
    "waikatotainui.com/register/",
    "Waikato Tainui tribal registration membership",
    "Choose a new registration or an update to an existing record. Check the iwi’s own requirements and provide whakapapa only to the iwi.",
    "tribal register",
  ],
  [
    "mymsd-login",
    "Trouble signing in to MyMSD · Work and Income",
    "www.workandincome.govt.nz/online-services/help/problems-logging-in.html",
    "MyMSD sign in login password code",
    "Choose the issue that matches your sign-in method. If the code goes to an old phone, use the contact option for that method. Never share codes or answers in chat.",
    "log in",
  ],
  [
    "mymsd-application",
    "Find a saved or submitted form · Work and Income",
    "www.workandincome.govt.nz/online-services/help/cant-find-your-application",
    "MyMSD application saved submitted continue change",
    "For a submitted form, open Current applications in MyMSD. For a saved form, open Apply and choose the option to continue. If you need to correct a submitted form, follow the contact instructions instead of starting another one.",
    "submitted",
  ],
  [
    "ird-message",
    "Send a secure message · Inland Revenue",
    "www.ird.govt.nz/myir-help/what-you-can-do/send-a-web-message",
    "myIR write message without calling",
    "If you can sign in to myIR, open Messages and select Send a message. Choose the relevant topic. Put private details only in myIR.",
    "send a message",
  ],
  [
    "ird-address",
    "Update your main address · Inland Revenue",
    "www.ird.govt.nz/managing-my-tax/updating-my-details/update-my-main-address",
    "change IRD address",
    "Follow the main address steps in myIR. Check the instructions for other address types before making a change.",
    "main address",
  ],
  [
    "ird-contact-update",
    "Update a phone number or email · Inland Revenue",
    "www.ird.govt.nz/managing-my-tax/updating-my-details/update-my-phone-number-or-email-address",
    "IRD change contact details phone email",
    "Choose phone or email on the update page. Check the separate instructions for two-step verification if you use that contact for sign-in codes.",
    "phone number",
  ],
  [
    "passport-progress",
    "Continue or track a passport application · NZ Passports",
    "www.passports.govt.nz/continue-or-check-your-application",
    "passport tracking status saved application",
    "For an online application, open the application dashboard and check the status or continue a saved application. Keep application details on the official site.",
    "dashboard",
  ],
  [
    "passport-missing",
    "Lost, stolen or damaged passport · NZ Passports",
    "www.passports.govt.nz/lost-stolen-passport",
    "passport lost stolen damaged",
    "Choose the section for what happened and follow the reporting instructions before applying for a replacement. Check the separate steps for urgent travel.",
    "lost",
  ],
  [
    "rego-missing",
    "Rego or RUC label has not arrived · NZTA",
    "nzta.govt.nz/contact-us/email-us/i-havent-received-my-ruc-or-rego-label",
    "missing rego sticker RUC label",
    "Check the delivery time and address guidance first. If it is overdue, follow Order replacement motor vehicle and RUC labels. Do not pay for another renewal just to get a label.",
    "order replacement",
  ],
  [
    "phone",
    "Update the address for a vehicle · NZTA",
    "www.nzta.govt.nz/do-it-online/change-your-vehicle-address",
    "change vehicle address",
    "Choose the option for someone with or without a New Zealand driver licence, or for an organisation. Enter the new address only on the NZTA site.",
    "address",
  ],
  [
    "driving-test",
    "Book, change or cancel a practical driving test · NZTA",
    "www.nzta.govt.nz/driver-licences/sit-a-driving-test/practical-tests",
    "practical driving test booking reschedule cancel",
    "For an existing test, open Changing or cancelling your test and choose online or a driver licensing agent. For a new test use the booking section. Check current conditions before confirming.",
    "changing or cancelling",
  ],
  [
    "visa-status",
    "Check a visa application · Immigration New Zealand",
    "www.immigration.govt.nz/process-to-apply/waiting-for-a-visa/check-your-application-progress/",
    "immigration visa application status tracking",
    "Choose how you applied and follow the instructions for that system. For Immigration Online check the status of submitted applications. Keep reference numbers out of chat.",
    "application status",
  ],
  [
    "acc-status",
    "Check a claim or payment · ACC",
    "www.acc.co.nz/im-injured/myacc/get-tips-for-using-myacc",
    "myACC status claim payments",
    "Open the MyACC guide and choose claims or payments. Sign in only through ACC and keep claim information private.",
    "claim",
  ],
  [
    "acc-review",
    "Request a review · ACC",
    "www.acc.co.nz/im-injured/resolve-an-issue/apply-for-a-review-acc33",
    "ACC decision challenge review",
    "Check the review instructions and time limit on the ACC page. Have the decision handy and enter information only with ACC.",
    "review",
  ],
  [
    "tenancy-tribunal",
    "How to apply to the Tenancy Tribunal · Tenancy Services",
    "www.tenancy.govt.nz/disputes/tribunal/making-an-application/",
    "tenancy tribunal application dispute",
    "Check which tribunal handles the issue. Use the checklist for the application, evidence and current fee before opening the application tool.",
    "tribunal",
  ],
  [
    "hutt-missed",
    "Report a missed bin or crate · Hutt City Council",
    "my.huttcity.govt.nz/rubbish-recycling/not-emptied",
    "Lower Hutt missed bin recycling collection",
    "If the bin was out for collection and was skipped, select the bin or crate in the council form. Enter the collection address only there.",
    "emptied",
  ],
  [
    "renew-dog-dunedin",
    "Renew dog registration · Dunedin City Council",
    "www.dunedin.govt.nz/do-it-online/pay-online/dog-reregistration",
    "Dunedin dog registration renewal",
    "If you already have a dog registration account for this renewal, use the council payment option. Enter account details only with the council.",
    "renewal",
  ],
  [
    "realme-help",
    "Help signing in · RealMe",
    "www.realme.govt.nz/en-nz/help/",
    "RealMe forgot password username code",
    "Choose the sign-in issue in Help. For a forgotten username or password, follow the recovery link on the RealMe login page. Never share codes in chat.",
    "password",
  ],
];
export const reviewedOn = "2026-12-15";
export const taskChecks = new Map(
  tasks.map(([id, , , , , phrase]) => [id, phrase]),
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
      "work-income-meeting-agent",
      "winz-appointment",
      "winz-complaint",
    ].includes(first.id)
  ) {
    if (/\b(deaf|nzsl|hearing|relay|speech)\b/.test(t)) add("access-msd-nzsl");
    else if (/\b(interpreter|translation|language)\b/.test(t))
      add("access-msd-interpreter");
    else if (noCall.test(t) || offline.test(t) || noPaper.test(t))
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
