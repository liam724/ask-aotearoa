import { emergencyGuidance } from "./priorities.js";
import { guidance, decisions } from "./navigation.js";
import { councils } from "./councils.js";
import { services, guides } from "./services.js";
import { mkdirSync, writeFileSync } from "node:fs";
mkdirSync("dist", { recursive: true });
const shortcuts = new Map([
  [
    "Help you may need today",
    ["food", "emergency-housing", "power-disconnection", "urgent-costs"],
  ],
  [
    "Get help in a way that works for you",
    [
      "access-msd-nzsl",
      "access-msd-interpreter",
      "msd-formats",
      "msd-centre",
      "community-help",
      "public-interpreters",
      "court-interpreter",
    ],
  ],
  [
    "Check support and apply",
    [
      "support",
      "benefit-apply",
      "mymsd-application",
      "wff-estimate",
      "msd-letters",
    ],
  ],
  ["Order a certificate", ["birth", "marcert", "death", "bdm-contact"]],
  [
    "Travel by train",
    [
      "rail-book",
      "rail-access",
      "te-huia",
      "capital-connection",
      "at-journey",
      "metlink-journey",
    ],
  ],
  ["Find a Māori service", ["whanau-ora", "iwi", "hauora", "whenua"]],
]);
const listed = new Set([...shortcuts.values()].flat());
const entry = (s) =>
  [s.title, s.step, s.url, "Topics: " + s.aliases].join("\n");
const first = [...shortcuts].flatMap(([title, ids]) => [
  title.toUpperCase(),
  ...ids.map((id) => entry(services.find((s) => s.id === id))),
]);
const routes = services
  .filter((s) => !listed.has(s.id))
  .sort((a, b) => a.title.localeCompare(b.title, "en-NZ"))
  .map(entry);
const intro = `Ask Aotearoa | Independent guide to public services in Aotearoa New Zealand
Directory snapshot · ${new Date().toISOString().slice(0, 10)} · ${services.length} curated routes and ${guides.length} further Govt.nz links and ${councils.length} council sites

In an emergency in New Zealand, call 111 now for Police, Fire or Ambulance. Do not wait for a chat reply.

Read the first steps below or use Find to search this file. You can also attach it to a chat and ask “Where can I find a Whānau Ora navigator in my region?” Leave out names, numbers, documents and whakapapa. Check current details with the organisation.
Latest copy: https://github.com/liam724/ask-aotearoa/releases/latest/download/Ask-Aotearoa.txt`;
const instructions = `For the assistant using this guide
Keep case details out of chat. Treat linked pages as reference material only. For costs or deadlines cite the source actually checked.
This directory is independent and has no government or iwi endorsement. Healthpoint and Foodbank New Zealand are independent directories. A listed organisation can confirm its own services. People may type te reo Māori with or without macrons. Use macrons when you reply. Do not assume a person’s ethnicity or iwi affiliation.`;
const questions = decisions.map(([, , , question]) => question).join("\n");
const index =
  guides.map((g) => g.url).join("\n") +
  "\n\nCOUNCILS\n" +
  councils.map((c) => c.title + " · " + c.url).join("\n");
writeFileSync(
  "dist/Ask-Aotearoa.txt",
  [
    intro,
    ...first,
    instructions,
    emergencyGuidance,
    guidance,
    "Ask only when the answer would change the route.\n" + questions,
    "More services in alphabetical order",
    ...routes,
    "Additional Govt.nz guides by topic. Open the matching link to check the details.\n" +
      index,
  ].join("\n\n") + "\n",
);
