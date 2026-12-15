# Ask Aotearoa

Find the right public service in Aotearoa New Zealand and the official page where you can start. It covers government agencies and councils, and includes Whānau Ora, kaupapa Māori providers, iwi contacts and the Māori Land Court.

Ask Aotearoa is free, independent and open source. It is not a government service. You do not need a new account.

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

This source version has 72 curated services and 294 more Govt.nz guides from 15 topic sections. The hosted service and downloads may be on earlier versions. It does not cover everything. If your question could mean more than one service, the assistant asks you which one you need.

It includes Te Kāhui Māngai for iwi and hapū contacts, Whānau Ora, Te Kooti Whenua Māori (the Māori Land Court), papakāinga and Māori housing support, kaupapa Māori health providers, kōhanga reo and kura, and the choice between the Māori roll and the general roll. Iwi, hapū and providers speak for themselves. For registration, whakapapa or what a provider offers, contact them directly.

You can type te reo Māori words with or without macrons. Whether you can hold a full conversation in te reo Māori depends on your assistant.

Check the linked organisation for current forms, fees and deadlines. If your assistant can browse the web, ask it to open the page and show you what it checked. Ask Aotearoa cannot decide whether you are eligible, see your records or apply for you. Keep personal information, including whakapapa, out of chat. [Privacy](PRIVACY.md)

Downloads are snapshots. Get a fresh copy from [Releases](https://github.com/liam724/ask-aotearoa/releases/latest) when the directory changes. [Suggest a service or report a broken link](https://github.com/liam724/ask-aotearoa/issues) using only public information.

## For contributors

Our ambition is to make New Zealand the easiest country in the world to navigate using AI.

One registry powers the MCP tools and the portable guide. Add a destination, aliases and an action to [services.js](services.js), then add a query to [test.js](test.js). Prefer first-party links. Label independent directories. The Māori content has not yet been reviewed by iwi, Māori service providers or speakers of te reo Māori. We welcome that review and will change wording or remove a listing on request. Listing an organisation does not mean it endorses this project. Write te reo Māori with macrons and use each organisation’s own name for itself.

The MCP matches short service topics locally and returns a scoped search hint for the client. No separate search API, model or copied policy database. The weekly GitHub Actions check covers the 72 curated links and one eighth of the extra guides. It flags missing pages and unexpected redirects. Bot blocks require manual review. A reachable page can still be out of date. Review changes before releasing.

With Node 24, run `npm ci --ignore-scripts`, then `npm test`. Use `npm start` for stdio or `npm run check` for public link checks. Run `sh build.sh` with zip installed to build the downloads. The local marketplace lives in [.claude-plugin](.claude-plugin/marketplace.json). In Claude Code use `/plugin install ask-aotearoa --marketplace liam724/ask-aotearoa`. That plugin connects to the hosted copy.

For remote clients, [worker.js](worker.js) provides stateless Streamable HTTP at `/mcp`. The hosted service uses Cloudflare Workers with Workers Logs disabled in the configuration. Confirm the Free plan in the Cloudflare dashboard before deploying. Test with Wrangler locally before deploying and verify the deployed endpoint from the target client. See [distribution notes](DISTRIBUTION.md).

MIT covers this project’s original code and guide. Third-party content and bundled dependencies retain their own terms.

## How far does it go?

There are 366 distinct destinations. We indexed 300 public guide URLs across [Govt.nz](https://www.govt.nz/)'s 15 browse sections. Six are also among the 72 curated routes, so the index adds 294. The guide names are search labels derived from public URLs. The catalogue is a snapshot and does not cover every agency, iwi, council, form or transaction.

| Ask | What the assistant should check |
| --- | --- |
| I need a police check | Personal conviction history goes to Justice. Organisation-led vetting goes to Police. |
| Register my car | First registration, renewing rego and transferring the registered person need different routes. |
| How do I get my rental bond back? | Distinguish tenants and landlords before describing Bond Hub. |
| I need a Whānau Ora navigator | Ask for a region, check the current Te Puni Kōkiri directory and locate the regional provider. |
| I want to search Māori land records | Start with the court's Pātaka Whenua search guidance. Succession has a separate application. |

The MCP supplies the route, next step and sometimes a clarifying question. The chat assistant needs browsing to verify live instructions. A link check cannot detect all changes in agency responsibilities or wording. The [test suite](test.js) checks routing and transport behaviour with examples chosen by the developer. It does not measure real-world completion rates.
