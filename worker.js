import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { makeServer } from "./server.js";

function privateResponse(response) {
  const headers = new Headers(response.headers);
  headers.set("Cache-Control", "no-store");
  if (typeof ASK_REVISION === "string")
    headers.set("X-Ask-Aotearoa-Revision", ASK_REVISION);
  headers.set("X-Content-Type-Options", "nosniff");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname != "/mcp")
      return privateResponse(new Response("Use /mcp", { status: 404 }));
    const origin = request.headers.get("origin");
    if (origin && origin !== url.origin)
      return privateResponse(new Response(null, { status: 403 }));
    if (request.method !== "POST")
      return privateResponse(
        new Response(null, { status: 405, headers: { Allow: "POST" } }),
      );
    const transport = new WebStandardStreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
      enableJsonResponse: true,
      maxRequestBodySize: 16384,
    });
    const server = makeServer((url, init) => fetch(url, init));
    try {
      await server.connect(transport);
      return privateResponse(await transport.handleRequest(request));
    } finally {
      await server.close();
    }
  },
};
