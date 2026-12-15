import applications from "./data/applications.json" with { type: "json" };
import forms from "./data/forms.json" with { type: "json" };
import { services } from "./services.js";
import { emergencyGuidance } from "./priorities.js";

export const programmes = Object.keys(applications);
export const formCodes = Object.keys(forms);
const immediate = {
  "emergency-housing": ["emergency-housing"],
  food: ["food"],
  "power-disconnection": ["power-disconnection", "power"],
  power: ["power"],
  "school-costs": ["msd-school-uniforms"],
  "dental-costs": ["dental-costs"],
};
export const needs = [
  ...Object.keys(immediate),
  ...new Set(programmes.flatMap((k) => applications[k].needs)),
].sort();
const channels = {
  nzsl: ["access-msd-nzsl", "ird-relay"],
  interpreter: ["access-msd-interpreter", "ird-other-languages"],
  office: ["msd-centre", "ird-sites"],
  accessible: ["msd-formats", "ird-accessibility"],
};
export const accessOptions = [...Object.keys(channels), "whanau-ora"];
function route(id) {
  const { title, url, step } = services.find((s) => s.id === id);
  return { title, url, step };
}
function contacts(ids, access, includeMsd = false) {
  const types = new Set(
    ids.map((k) =>
      applications[k].url.startsWith("https://www.ird.") ? 1 : 0,
    ),
  );
  if (includeMsd) types.add(0);
  const links = [];
  if (types.has(0) && !access) links.push(route("msd"));
  if (access === "whanau-ora") links.push(route("whanau-ora"));
  else if (access)
    for (const i of types) links.push(route(channels[access][i]));
  return links;
}

const caution =
  "Independent starting points only. Ask the agency to confirm eligibility, deadlines, current forms and evidence. Keep amounts, medical details, identity numbers, documents and answers out of chat. Do not delay urgent contact to gather evidence.";
export function explore({ needs: selected, access }) {
  const options = programmes.filter((k) =>
    applications[k].needs.some((n) => selected.includes(n)),
  );
  const first = [
    ...new Set(
      Object.entries(immediate)
        .filter(([key]) => selected.includes(key))
        .flatMap(([, ids]) => ids),
    ),
  ].map(route);
  const checks = [route("support")];
  if (selected.includes("study")) checks.push(route("study"));
  if (options.includes("working-for-families"))
    checks.push(route("wff-estimate"));
  return {
    guidance:
      emergencyGuidance +
      " " +
      caution +
      " Give firstSteps before any checker. Show one option per need first. Explain why it might be worth checking. Ask which to prepare. Use the programme key in prepare_nz_application.",
    firstSteps: first,
    checks,
    options: options.map((programme) => {
      const { title, url, why, needs, reviewedOn } = applications[programme];
      return {
        programme,
        title,
        url,
        why,
        forNeeds: needs.filter((n) => selected.includes(n)),
        reviewedOn,
      };
    }),
    help: contacts(options, access, first.length > 0),
  };
}

export function prepare({ programme, form, question, access }) {
  const {
    title,
    url,
    register,
    reviewedOn,
    checklist,
    forms: codes = [],
  } = applications[programme];
  const related = codes.map((code) => {
    const { edition, url, questions } = forms[code];
    return {
      code,
      edition,
      url,
      coveredQuestions: Object.keys(questions).map(Number),
    };
  });
  const result = {
    title,
    url,
    register,
    reviewedOn,
    guidance:
      caution +
      " Start at the linked instructions. Check the form code and edition there before using question numbers. This is a preparation guide and may not cover every document.",
    checklist,
    forms: related,
    help: contacts([programme], access),
  };
  if (checklist.some((s) => s.includes("MyMSD")))
    result.online = route("benefit-apply");
  if (form && !codes.includes(form))
    return {
      ...result,
      clarify:
        "That form is not linked to this programme. Check the code on the official page before proceeding.",
    };
  const chosen = form ?? (codes.length === 1 ? codes[0] : undefined);
  if (question && !chosen)
    result.clarify = codes.length
      ? "Which printed form code and edition are you using? Do not share your completed form."
      : "No numbered guidance for this programme. Check the linked instructions.";
  if (chosen) {
    const { edition, questions, url } = forms[chosen];
    const explanation = question ? questions[question] : undefined;
    result.formGuide = {
      code: chosen,
      edition,
      url,
      ...(question ? { question, explanation } : { questions }),
    };
    if (question && !explanation)
      result.clarify =
        "This question has not been reviewed. Use the help printed beside it or ask the agency. Do not guess.";
  }
  return result;
}
