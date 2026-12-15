import { taskChecks } from "./tasks.js";
// Phrases observed in titles or main headings on 15 December 2026.
// A change prompts a review. A match cannot confirm current policy.
export const expectedTopics = new Map(
  Object.entries({
    emergency: "111 emergency services",
    "wellington-food": "social supermarket",
    "child-safety": "worried about a child",
    "safe-housing": "escaping family violence",
    "hb-tsunami": "tsunami hazards",
    "urgent-costs": "urgent or unexpected costs",
    "housing-costs": "housing costs",
    "dental-costs": "dental treatment",
    "health-advice": "which health service",
    "court-interpreter": "interpreters",
    "police-non-emergency-online": "non-emergency online reporting",
    "maori-land-trust": "set up a trust",
    "kaupapa-maori-wellbeing": "kaupapa māori wellbeing",
    "ird-other-languages": "services in other languages",
    "ird-accessibility": "language and accessibility",
    "msd-school-uniforms": "school uniforms",
    "tangihanga-funeral-grant": "funeral grant",
    "nzsl-info": "information in nzsl",
    "public-interpreters": "accessing interpreting services",
    "nzsl-interpreters": "nzsl interpreters",
    "access-msd-nzsl": "hard of hearing",
    "access-msd-interpreter": "other languages",
    "msd-formats": "alternate formats",
    "msd-centre": "service centre",
    "msd-review": "review of a decision",
    "msd-review-medical": "review of a medical decision",
    "renew-dog-wellington": "re-register your dog",
    food: "food",
    "emergency-housing": "emergency housing",
    social: "public housing",
    power: "power",
    "stolen-property": "steal property",
    "stolen-vehicle": "stolen car",
    police: "criminal record",
    vet: "vetting",
    "tax-return": "individual income tax return",
    "gst-return": "gst return",
    "myir-login": "logging into myir",
    rangitamiro: "providers",
    mahutonga: "providers",
    tauraki: "whānau ora",
    pataka: "pātaka whenua",
    succession: "succession",
    "whanau-ora": "for whānau",
    iwi: "te kāhui māngai",
    papakainga: "māori housing",
    hauora: "kaupapa māori",
  }),
);

function normalise(text) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/<[^>]*>|&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function inspectPage(id, code, html = "") {
  if ([403, 406, 429].includes(code))
    return { status: "blocked", reason: "HTTP " + code };
  if (code >= 500 || code === 408)
    return { status: "review", reason: "HTTP " + code };
  if (code < 200 || code >= 300)
    return { status: "failed", reason: "HTTP " + code };

  const title = normalise(html.match(/<title\b[^>]*>([^<]+)/i)?.[1] ?? "");
  if (
    /access denied|just a moment|request unsuccessful/i.test(title) ||
    (!title && html.includes("/_Incapsula_Resource"))
  ) {
    return {
      status: "blocked",
      reason: "Access check instead of service page",
    };
  }
  if (!title) return { status: "review", reason: "Missing page title" };
  if (/not found|page unavailable|^404/.test(title))
    return { status: "failed", reason: "Error page despite HTTP success" };

  const topic = expectedTopics.get(id);
  if (topic) {
    const heading = normalise(
      html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ?? "",
    );
    if (![title, heading].some((text) => text.includes(normalise(topic))))
      return {
        status: "review",
        reason: "Check for changed topic (" + topic + ")",
      };
  }
  const action = taskChecks.get(id);
  if (action) {
    const visible = normalise(
      html
        .replace(/<(script|style|template)\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
        .replace(/<title\b[^>]*>[\s\S]*?<\/title>/gi, " ")
        .replace(/<head\b[^>]*>[\s\S]*?<\/head>/gi, " "),
    );
    if (!visible.includes(normalise(action)))
      return {
        status: "review",
        reason: "Recheck the action on the page (" + action + ")",
      };
  }
  return { status: "reachable" };
}

export function reviewRedirect(url, location, hops) {
  if (!location?.trim() || hops >= 4)
    throw Error("Missing redirect destination or too many redirects");
  const source = new URL(url);
  const next = new URL(location, source);
  const host = (u) => u.host.replace(/^www\./, "");
  if (next.protocol !== "https:" || host(next) !== host(source))
    throw Error("Review change of site or protocol");
  if (source.pathname !== "/" && next.pathname === "/")
    throw Error("Service redirected to a home page");
  return next.href;
}

export function reviewReport(results) {
  const lines = [
    "## Public service link review",
    "Checked " +
      results.length +
      " pages. A reachable page can still have outdated instructions.",
  ];
  for (const [status, label] of [
    ["failed", "Failed checks"],
    ["review", "Needs review"],
    ["blocked", "Blocked or rate limited"],
    ["reachable", "Reachable"],
  ]) {
    const group = results.filter((r) => r.status === status);
    lines.push("", "### " + label + " (" + group.length + ")");
    if (status === "reachable") continue;
    group.sort((a, b) => a.url.localeCompare(b.url));
    for (const item of group)
      lines.push("- [" + item.title + "](" + item.url + ") · " + item.reason);
  }
  return lines.join("\n");
}
