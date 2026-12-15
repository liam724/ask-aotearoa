# Privacy

Ask Aotearoa is an independent, read-only directory. Send a short service topic such as “passport renewal”. Keep names, addresses, health information, whakapapa, login details, identifiers and documents out of requests.

The desktop extension and the downloadable plugin ZIP run on your computer. Their search code uses bundled data and makes no network calls. Your AI client processes your chat under its own policies and may browse websites separately. The project has no analytics, accounts, advertising, saved conversations or model training.

The Claude plugin installed from GitHub or a plugin directory, and the connector address, use the public hosted copy. It sends the short topic to that copy each time the assistant looks something up. The public hosted copy at `ask-aotearoa.ask-aotearoa-nz.workers.dev` is run by the repository owner on Cloudflare Workers. The published Worker configuration disables observability and declares no analytics or storage bindings. The hosting account settings must be checked separately. If you connect to a hosted copy, the operator and hosting provider receive tool inputs and connection metadata including your IP address. This server code processes inputs in memory during the request and writes no query logs. Hosting providers may keep their own operational records. Cloudflare handles that data under its own [privacy policy](https://www.cloudflare.com/privacypolicy/). For any other hosted copy, check the operator’s retention policy before connecting. Disconnect or uninstall to stop future calls. Use your AI provider’s controls to manage chat history.

The directory and application guidance use bundled public information. Maintenance checks public sitemaps, forms and instructions independently of user searches. Support tools send broad categories and optional form codes and question numbers to the hosted MCP. A category can still reveal a sensitive need. Use the local version for offline search.

The hosted search can optionally recheck one public sitemap. This requests a fixed directory address from the selected publisher, which can see connection metadata such as time and potentially an IP address. The server does not send search terms, case details, incoming headers or cookies to the publisher. Recent public sitemap data can be reused for up to 15 minutes in memory. Leave out liveIndex to search the bundled snapshot only.

When the exact page is missing, the service can suggest a search on an organisation’s domain. The suggested wording comes from the public directory and fixed task names. The MCP does not forward your question to a search engine. Your chat app may browse separately under its own settings.

Opening a link takes you to another organisation’s site. The scheduled link checker uses only the public directory and never receives chat data. To report a problem, use [GitHub Issues](https://github.com/liam724/ask-aotearoa/issues) with a public service name and no personal information.
