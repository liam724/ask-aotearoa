import { services } from "./services.js";

const words = (text) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/['’]s\b/g, "")
    .match(/[a-z]+/g) ?? [];
const skip = new Set(
  words(
    "a the and for to in of at on how do i my me can need where is get find nz new zealand want please you help with or are an my what who which online service services government apply for",
  ),
);
const index = services.map((service) => {
  const title = new Set(words(service.title));
  const terms = new Set([...title, ...words(service.aliases)]);
  return { service, title, terms };
});
const frequency = new Map();
for (const { terms } of index)
  for (const word of terms) frequency.set(word, (frequency.get(word) ?? 0) + 1);

export function find(topic) {
  const keys = [...new Set(words(topic).filter((w) => !skip.has(w)))];
  const matches = index
    .map(({ service, title, terms }) => {
      let score = 0;
      for (const key of keys) {
        if (!terms.has(key)) continue;
        score += (title.has(key) ? 2 : 1) / Math.sqrt(frequency.get(key));
      }
      if (keys.length > 1 && keys.every((k) => terms.has(k))) score *= 2.5;
      return { service, score };
    })
    .sort((a, b) => b.score - a.score);
  const selected = matches
    .filter((m) => m.score > 0 && m.score >= matches[0].score * 0.35)
    .slice(0, 4);
  const fallback = !selected.length;
  const rows = fallback
    ? services.filter((s) => ["directory", "govt"].includes(s.id))
    : selected.map((m) => m.service);
  return {
    fallback,
    guidance: fallback
      ? "No specific match. Ask which service or council the person needs and search site:govt.nz with public topic words only."
      : "Choose the closest route. Ask a clarifying question if ambiguous. These are starting points. Open the source or search its domain for current instructions before citing changing details. If browsing is unavailable, give the link and say what remains unverified.",
    routes: rows.map(({ aliases, ...s }) => ({
      ...s,
      searchScope: "site:" + new URL(s.url).hostname.replace(/^www\./, ""),
    })),
  };
}
