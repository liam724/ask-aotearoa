import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { find } from "./search.js";
import { services } from "./services.js";

export function makeServer() {
  const server = new McpServer(
    { name: "ask-aotearoa", version: "0.1.0" },
    {
      instructions:
        "Independent navigation for Aotearoa New Zealand. Use short public service terms only. Never send personal details. Cite the agency link. Do not determine eligibility or submit applications.",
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
        'Find the right NZ agency, application route or Māori service. Use a short topic like "Whānau Ora", "bond refund" or "IRD number". No names, IDs, addresses or case details. Returns curated links and next steps, not live policy.',
      inputSchema: {
        topic: z
          .string()
          .trim()
          .min(2)
          .max(90)
          .regex(/^[\p{L}\p{M} ’'&-]+$/u),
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
        "List the available NZ service routes, including Māori services and council directories. Coverage is partial.",
      inputSchema: {},
      annotations,
    },
    async () =>
      reply(services.map(({ id, title, url }) => ({ id, title, url }))),
  );
  return server;
}
