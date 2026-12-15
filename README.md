# Ask Aotearoa

Find the right New Zealand government or Māori service and the page where you can start. Free, independent and open source. No new account or API key.

## Try it in your usual chat

1. [Download the small service guide](https://github.com/liam724/ask-aotearoa/releases/latest/download/Ask-Aotearoa.txt).
2. Attach it to a new chat with the **+** or paperclip button. If your app cannot attach text files, open the guide and paste the text.
3. Ask **“Use this guide to help me get my bond back. Where do I start?”**

You can use the same guide in ChatGPT, Claude, Gemini, Copilot, Perplexity, Grok, DeepSeek and other chats that accept text. Pasting the guide works for that conversation. It does not install a plugin. Your app's usage limits still apply.

Try “How do I find a Whānau Ora navigator near Rotorua?”, “Where do I renew a driver licence?” or “Which court handles succession to Māori land?”

## Connect it once

Ask Aotearoa has a free hosted connector. Copy this address.

```
https://ask-aotearoa.ask-aotearoa-nz.workers.dev/mcp
```

* **Claude** on the web or desktop, any plan. Open **Customize → Connectors → Add custom connector**, paste the address and choose no sign-in. The Free plan allows one custom connector.
* **Mistral Le Chat**, including Free. Open **Connectors → Add connector → Custom MCP connector** and paste the address.

Then ask “Use Ask Aotearoa to find where I renew my passport.” The address was tested with a standard MCP client on 15 December 2026. It has not yet been tested inside each app, and menu names can change. Short topics you look up go to the hosted copy. Read the [privacy notice](PRIVACY.md) first.

ChatGPT, Gemini, Copilot and Perplexity have no free way to add it in New Zealand that we could confirm. Use the guide above.

## Install on Claude Desktop without the hosted copy

[Download Ask Aotearoa for Claude Desktop](https://github.com/liam724/ask-aotearoa/releases/latest/download/ask-aotearoa.mcpb). In Claude Desktop, open **Settings → Desktop app → Extensions → Manage → Advanced settings → Install Extension**. Choose the downloaded file and review the permissions. Some versions put Extensions directly under Settings. [Claude's instructions](https://support.claude.com/en/articles/10949351-getting-started-with-local-mcp-servers-on-claude-desktop)

If your Claude workspace supports plugin ZIP uploads, use the [complete plugin ZIP](https://github.com/liam724/ask-aotearoa/releases/latest/download/ask-aotearoa-plugin.zip). Install one version only. These are independent downloads that run on your computer. The project has no official marketplace approval yet.

## What to expect

The directory has 65 curated routes and 294 additional Govt.nz guide links from 15 topic sections. Coverage is partial. The assistant can ask a follow-up if your words point to different services. It includes Te Kāhui Māngai, Whānau Ora, the Māori Land Court, Māori housing, kaupapa Māori providers and the Māori electoral option. You can type Māori words with or without macrons. Full te reo Māori conversations depend on your assistant.

Check the linked organisation for current forms, fees and deadlines. If your assistant has web access, ask it to open the source and show you what it checked. Neither the download nor the plugin can decide eligibility, access your records or submit applications. Keep personal information out of chat. [Privacy](PRIVACY.md)

Downloads are snapshots. Get a fresh copy from [Releases](https://github.com/liam724/ask-aotearoa/releases/latest) when the directory changes. [Suggest a service or report a broken link](https://github.com/liam724/ask-aotearoa/issues) using only public information.

## For contributors

Our ambition is to make New Zealand the easiest country in the world to navigate using AI.

One registry powers the MCP tools and the portable guide. Add a destination, aliases and an action to [services.js](services.js), then add a query to [test.js](test.js). Prefer first-party links. Label independent directories. We welcome review from Māori service providers and speakers of te reo Māori. No endorsement is implied.

The MCP matches short service topics locally and returns a scoped search hint for the client. No separate search API, model or copied policy database. The weekly GitHub Actions check covers the 65 curated links and one eighth of the extra guides. It flags missing pages and unexpected redirects. Bot blocks require manual review. A reachable page can still be out of date. Review changes before releasing.

With Node 24, run `npm ci --ignore-scripts`, then `npm test`. Use `npm start` for stdio or `npm run check` for public link checks. Run `sh build.sh` with zip installed to build the downloads. The local marketplace lives in [.claude-plugin](.claude-plugin/marketplace.json). In Claude Code use `/plugin install ask-aotearoa --marketplace liam724/ask-aotearoa`. That plugin connects to the hosted copy.

For remote clients, [worker.js](worker.js) provides stateless Streamable HTTP at `/mcp`. The public copy runs on Cloudflare Workers Free with logging off. Test with Wrangler locally before deploying and verify the deployed endpoint from the target client. See [distribution notes](DISTRIBUTION.md).

MIT covers this project’s original code and guide. Third-party content and bundled dependencies retain their own terms.

## How far does it go?

There are 359 distinct destinations. We indexed 300 public guide URLs across [Govt.nz](https://www.govt.nz/)'s 15 browse sections. Six are also among the 65 curated routes, so the index adds 294. The guide names are search labels derived from public URLs. The catalogue is a snapshot and does not cover every agency, iwi, council, form or transaction.

| Ask | What the assistant should check |
| --- | --- |
| I need a police check | Personal conviction history goes to Justice. Organisation-led vetting goes to Police. |
| Register my car | First registration, renewing rego and transferring the registered person need different routes. |
| How do I get my rental bond back? | Distinguish tenants and landlords before describing Bond Hub. |
| I need a Whānau Ora navigator | Ask for a region, check the current Te Puni Kōkiri directory and locate the regional provider. |
| I want to search Māori land records | Start with the court's Pātaka Whenua search guidance. Succession has a separate application. |

The MCP supplies the route, next step and sometimes a clarifying question. The chat assistant needs browsing to verify live instructions. A link check cannot detect all changes in agency responsibilities or wording. The [test suite](test.js) checks routing and transport behaviour with examples chosen by the developer. It does not measure real-world completion rates.
