import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { emergencyGuidance } from "./priorities.js";
import { find } from "./search.js";
import { guides, services } from "./services.js";

export function makeServer() {
  const server = new McpServer(
    { name: "ask-aotearoa", version: "0.3.1" },
    {
      instructions:
        emergencyGuidance +
        " Independent navigation for public services in Aotearoa New Zealand. Not a government service. Use short public service terms only. Never send personal details or whakapapa. Cite the organisation’s own link. Do not determine eligibility or submit applications. Do not assume a person’s ethnicity or iwi affiliation. Write te reo Māori with macrons and use each organisation’s own name.",
    },
  );
  const annotations = {
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  };
  const reply = (data) => ({
    content: [{ type: "text", text: JSON.stringify(data) }],
  });
  server.registerTool(
    "find_nz_service",
    {
      title: "Find a New Zealand service",
      description:
        'Find the right public service in Aotearoa New Zealand, including kaupapa Māori services, iwi contacts and Māori land matters. Use a short topic like "Whānau Ora", "bond refund" or "IRD number". Keep words that describe urgency or access, such as "tonight", "NZSL" or "in person". Use the response question if ambiguous. Open the link and follow the relevant official action before advising. No names, IDs, addresses or case details. Returns curated links and next steps, not live policy.',
      inputSchema: {
        topic: z
          .string()
          .trim()
          .min(2)
          .max(90)
          .regex(/^[\p{L}\p{M} ’'&?-]+$/u),
      },
      annotations,
    },
    async ({ topic }) => reply(find(topic)),
  );
  server.registerTool(
    "list_nz_services",
    {
      title: "Browse New Zealand services",
      description:
        "Browse curated NZ service routes, or provide a Govt.nz section slug to list indexed guide links. Without a section, returns the main directory and section names.",
      inputSchema: {
        section: z
          .enum([...new Set(guides.map((g) => g.id.split("/")[1]))])
          .optional(),
      },
      annotations,
    },
    async ({ section }) =>
      reply({
        sections: [...new Set(guides.map((g) => g.id.split("/")[1]))],
        routes: (section
          ? guides.filter((g) => g.id.split("/")[1] === section)
          : services
        ).map(({ id, title, url }) => ({ id, title, url })),
      }),
  );
  return server;
}
