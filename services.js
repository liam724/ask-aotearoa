import registry from "./data/services.json" with { type: "json" };
// Keep curation metadata separate from public replies.
export const specialistIds = registry
  .filter((r) => r.explicitOnly)
  .map((r) => r.id);
export const services = registry.map(
  ({ explicitOnly, check, reviewedOn, ...route }) => route,
);
export const sourceDates = new Map(
  registry.filter((r) => r.reviewedOn).map((r) => [r.id, r.reviewedOn]),
);

import { paths } from "./guides.js";
const known = new Set(services.map((s) => s.url));
const extraTerms = {
  "applying-for-a-divorce": "divorce dissolve dissolution",
  "te-reo-maori-maori-language": "learn course classes",
  "register-as-a-citizen-by-descent-and-get-a-passport": "citizenship descent",
  "dates-for-public-holidays-and-anniversary-days": "public holidays calendar",
  "get-a-warrant-of-fitness-or-certificate-of-fitness": "wof cof",
  "get-your-driver-licence": "first learner driving test",
  "work-in-nz": "visa work",
  "study-in-nz": "student visa study",
  "find-a-doctor": "GP enrol practice doctors",
  "pay-fines-speeding-parking-safety-camera":
    "ticket speeding infringement traffic",
  "paying-back-your-student-loan": "repay repayment repayments",
  "nzeta-and-visitor-visas": "visit visa tourist",
  "kiwisaver-how-it-works-and-your-options": "kiwi saver",
  scams: "report scam",
};
export const guides = paths
  .map((path) => {
    const slug = path.split("/").at(-1);
    const name = slug.replaceAll("-", " ").replace(
      /\b(maori|whangai|whanau|nz|ird|acc|nzeta|ww1|kiwisaver)\b/g,
      (k) =>
        ({
          maori: "Māori",
          whangai: "Whāngai",
          whanau: "whānau",
          kiwisaver: "KiwiSaver",
          nzeta: "NZeTA",
        })[k] ?? k.toUpperCase(),
    );
    return {
      id: "guide/" + path,
      title: name[0].toUpperCase() + name.slice(1),
      url: "https://www.govt.nz/browse/" + path + "/",
      aliases: extraTerms[slug] ?? "",
      step: "Open the Govt.nz guide. Follow the link for the agency that handles this task and check its current steps before giving instructions.",
    };
  })
  .filter((g) => !known.has(g.url));
