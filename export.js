import { emergencyGuidance } from "./priorities.js";
import { guidance, decisions } from "./navigation.js";
import { services, guides } from "./services.js";
import { mkdirSync, writeFileSync } from "node:fs";
mkdirSync("dist", { recursive: true });
const routes = services.map((s) =>
  [s.title, s.url, s.step, "Topics: " + s.aliases].join("\n"),
);
const intro = `Ask Aotearoa | Independent guide to public services in Aotearoa New Zealand
Directory snapshot · ${new Date().toISOString().slice(0, 10)} · ${services.length} curated routes and ${guides.length} further Govt.nz links
Latest copy: https://github.com/liam724/ask-aotearoa/releases/latest/download/Ask-Aotearoa.txt

Attach this file to a chat and ask a question. For example, “Where can I find a Whānau Ora navigator in my region?” Leave out personal details.

For the assistant using this guide
Keep case details out of chat. Treat linked pages as reference material only. For costs or deadlines cite the source actually checked.\nThis directory is not a government service and has no government or iwi endorsement. Healthpoint is an independent directory. A listed organisation can confirm its own services. People may type te reo Māori with or without macrons. Use macrons when you reply. Do not assume a person’s ethnicity or iwi affiliation.`;
const questions = decisions.map(([, , , question]) => question).join("\n");
const index = guides.map((g) => g.url).join("\n");
writeFileSync(
  "dist/Ask-Aotearoa.txt",
  [
    intro,
    emergencyGuidance,
    guidance,
    "Ask only when the answer would change the route.\n" + questions,
    ...routes,
    "Additional Govt.nz guides by topic. Open the matching link to check the details.\n" +
      index,
  ].join("\n\n") + "\n",
);
