import rail from "./data/rail.json" with { type: "json" };
import plans from "./data/plans.json" with { type: "json" };

const includesAny = (text, phrases) => {
  const words = " " + text.replace(/[^a-z]+/g, " ") + " ";
  return phrases.some((phrase) => words.includes(" " + phrase + " "));
};

// Keep location and operator information in the registry. Never guess the
// right operator when more than one city pair could explain the request.
export function travel(t, direct) {
  const has = (phrases) => includesAny(t, phrases);
  const at = (place) => has(rail.places[place]);
  if (at("wellington") && has(["total mobility"]))
    return direct("metlink-mobility");
  const named = rail.intercity.filter((line) => has(line.names));
  const trip =
    has(["train", "trains", "rail", "railway", "tereina"]) &&
    !has([
      "train as",
      "train to be",
      "train my",
      "train a dog",
      "train while",
      "train for a job",
      "apprentice",
      "career",
      "job training",
      "freight",
      "level crossing",
    ]);
  const alerts = has([
    "alert",
    "alerts",
    "disruption",
    "disruptions",
    "notification",
    "notifications",
    "delay",
    "delays",
  ]);
  if (
    !named.length &&
    !trip &&
    !(alerts && has(["bus", "ferry", "metlink", "at mobile"]))
  )
    return;
  const lines = named.length
    ? named
    : rail.intercity.filter((line) => line.ends.every(at));
  if (lines.length === 1) {
    const line = lines[0];
    const access =
      line.access &&
      has([
        "accessibility",
        "accessible",
        "wheelchair",
        "disability",
        "mobility",
        "assistance",
      ]);
    const result = access
      ? direct(line.access, line.route)
      : direct(line.route);
    result.routes.at(-1).serviceName = line.name;
    return result;
  }
  const local = rail.local.filter(
    (area) =>
      has(area.terms) ||
      (at(area.city) &&
        (alerts || has(["local", "commute", "suburban", "metro"]))),
  );
  if (!lines.length && local.length === 1)
    return direct(alerts ? local[0].alerts : local[0].route);
  return {
    ...direct("directory"),
    question:
      "Which towns or stations are you travelling between, and is it a local or scenic train? No address or travel documents needed.",
  };
}

// Plans are ordered source references. Never embed a second copy of a form's
// instructions in the matcher. A question mark means "only if already relevant".
export function withPlan(topic, result, direct) {
  if (result.fallback || result.question || !result.routes.length)
    return result;
  const first = result.routes[0].id;
  const spec = plans.find((p) => p.start.includes(first));
  if (!spec || includesAny(topic.toLowerCase(), spec.skip || [])) return result;
  const plan = [];
  for (const ref of spec.steps) {
    const id = ref === "current" ? first : ref.replace(/^\?/, "");
    if (!result.routes.some((r) => r.id === id)) {
      if (ref.startsWith("?")) continue;
      result.routes.push(direct(id).routes[0]);
    }
    plan.push({ source: id });
  }
  result.plan = plan;
  result.guidance =
    "Use the ordered source references as a starting point. Check each relevant provider page for the current action, including offline alternatives. Give only the steps still needed. Never claim a transaction was completed. " +
    result.guidance;
  return result;
}
