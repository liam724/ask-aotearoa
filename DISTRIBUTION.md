# Distribution and review

Checked 15 December 2026. Store rules change often. Reread the linked page before each submission.

## Status

**The hosted MCP is the release people use.** See the [successful v0.3.1 deployment](https://github.com/liam724/ask-aotearoa/actions/runs/49597281161) and [repeat deployment](https://github.com/liam724/ask-aotearoa/actions/runs/49597728775) on 15 December 2026. Downloads and MCP Registry versions have separate publication dates. Use the latest successful production job and the public revision header to identify what is live. Both publication workflows now check the public Worker before publishing. The [Deploy and verify MCP workflow](https://github.com/liam724/ask-aotearoa/actions/workflows/deploy.yml) runs on each push to main, including merged pull requests. Check the latest run for the live result.

The existing Claude plugin uses the same hosted URL and picks up server updates automatically. The optional skill ships separately with the plugin. No new plugin submission is needed to fix hosted search.


| Route | Status | Next action |
| --- | --- | --- |
| Text guide, MCPB and plugin ZIP on GitHub Releases | Working. To publish a new version, raise the version, merge, then run the **Publish release** workflow in Actions | Optional after hosted verification |
| Hosted endpoint `https://ask-aotearoa.ask-aotearoa-nz.workers.dev/mcp` | Updates on each merge to main. Check the revision in the production job | Confirm the Free plan in the dashboard. The deploy token cannot read billing |
| Claude custom connector, any plan | Endpoint ready. Custom setup on Claude Free remains untested | Add it on a Free account and run the review cases |
| Claude directory | [Plugin](https://claude.ai/customize/plugins/id/0c954713-c5db-42fd-abbd-d0d54d6f08e5%40anthropic-plugin-directory?via=directory) listed in Anthropic’s directory. Verified install and connection in Claude Code on 15 December 2026. | Check installation in ordinary Claude chat on Free, including mobile. Separate connector listing unconfirmed. |
| ChatGPT plugin directory | Not submitted. Needs a verified OpenAI Platform identity | Owner verifies identity, then submits |
| Official MCP Registry | Published as `io.github.liam724/ask-aotearoa`. The public record showed version 0.2.4 as latest on 15 December 2026. The registry does no review | After a deploy, verify the hosted version before running the registry workflow |
| Mistral Vibe, Grok | No store submission exists. People can paste the endpoint URL | Test on free accounts |
| Gemini app, Copilot, Perplexity Free, DeepSeek, Meta AI | No confirmed free route in New Zealand | Keep the text guide |

## Verify a release

Run `npm ci --ignore-scripts` and `npm test`. After deploying, run `npm run verify:hosted` from the matching checkout. It uses the public MCP endpoint to verify the server version, read-only tools, directory and sample results. Run these examples in an actual chat as well. Update the registry after the hosted checks pass.

| Public topic | Expected result |
| --- | --- |
| WINZ food grant in NZSL | Food assistance and Deaf Services together |
| Māori Land Court trust | Set up a trust or incorporation |
| power disconnection notice | Contact your supplier using Electricity Authority guidance, then check Work and Income support |
| urgent food assistance | Work and Income food support |
| nowhere to stay tonight | Work and Income emergency housing |
| Whānau Ora Ōtautahi | Te Tauraki |
| car stolen | Police vehicle reporting |
| items stolen from my car | Police property reporting |
| file my tax return | A question about the type of return |
| myIR password reset | Inland Revenue login help |
| renewing dog registration in Wellington | Wellington City Council re-registration page |

Expect 592 directory entries, 97 service searches and one publisher search for each of 27 sites. The compiled Worker also runs all support topics, checklists and numbered questions offline. To repeat the full support check and request one live sitemap segment per supported site, run `VERIFY_ALL_SUPPORT=1 VERIFY_LIVE_INDEXES=1 npm run verify:hosted`. Check the separate live and fallback counts. A fallback verifies that a dated result remains available when the live check fails. The deployment check compares the version, every URL and title, and all example results. The release and registry workflows also require the revision header on every response.

Historical check for v0.3.1 follows.  The [link check](https://github.com/liam724/ask-aotearoa/actions/runs/49570669528) tested 165 pages on 15 December 2026. It found 134 reachable, 28 blocked or rate limited, three requiring review and no confirmed dead links. The [Family Start](https://www.orangatamariki.govt.nz/support-for-families/support-programmes/family-start/) page timed out in CI but opened separately. The provider list is a PDF. The [Wellington dog form](https://services.wellington.govt.nz/register-your-dog/) had no readable title and [WorkSafe](https://www.worksafe.govt.nz/managing-health-and-safety/consumers/safe-living-with-gas/gas-leaks/) exceeded the header limit. Search results matched their intended topics. Check both in a browser before relying on the forms or instructions. A blocked page remains unverified.

## Deploy the endpoint

### One-time setup

Use the existing `ask-aotearoa` Worker in the dedicated Workers Free account. GitHub and Cloudflare can use different logins. In the [production environment](https://github.com/liam724/ask-aotearoa/settings/environments/30870346574/edit), keep the deployment branch policy restricted to the **main branch**. Add two environment secrets. Do not use repository secrets, commit a token or paste it into chat.

- `CLOUDFLARE_ACCOUNT_ID` is the account ID from Cloudflare’s Workers & Pages overview.
- `CLOUDFLARE_API_TOKEN` is a [custom token](https://dash.cloudflare.com/profile/api-tokens) with **Account → Workers Scripts → Edit** only for that account. This permission covers other Workers in the account too. Keep unrelated services in a separate account. No DNS, billing or GitHub integration access is needed.

### Every merge

The build runs tests and checks the bundled Worker locally. Pull requests stop there. For main, a separate job checks the latest commit and updates the existing Worker at `ask-aotearoa.ask-aotearoa-nz.workers.dev`. Only the upload step receives Cloudflare credentials. It checks the target, bindings and logging first. No new Worker, database or domain is created.

A successful run means the public endpoint reported the merged revision, expected version, all five read-only tools, matching directory and example results. Verification retries during rollout. A failed check after upload does **not** undo the deployment. Inspect the run, restore the previous known good Worker in Cloudflare if needed, and revert or fix the change on main before the next deployment.

If secrets were added after the first run or deployment needs retrying, choose **Actions → Deploy and verify MCP → Run workflow → main**. For an emergency manual deployment from a clean checkout of main with an authorised Cloudflare session, run `npm ci --ignore-scripts` and `npm run deploy:hosted`. Record the previous deployment privately first.

Registry entries, marketplace submissions and optional downloads remain separate. An existing Claude installation automatically uses the hosted service at the same address. Submit a new plugin version only for changes to the plugin itself.

## Verify the endpoint

Run these from outside Cloudflare.

1. Connect a real MCP client such as `npx @modelcontextprotocol/inspector` over Streamable HTTP with no authentication.
2. `initialize` returns server `ask-aotearoa`. `tools/list` returns `find_nz_service`, `list_nz_services`, `search_nz_government`, `explore_nz_support` and `prepare_nz_application`, each with a title and `readOnlyHint: true`.
3. `find_nz_service` with `police check` returns the vetting question. `list_nz_services` with no input returns 223 routes and 16 sections including `councils`.
4. A one-letter topic, a topic with digits or `<`, a 200-character topic and an unknown section each return a validation error.
5. `GET /mcp` returns 405. `GET /` returns 404. A request with a foreign `Origin` header returns 403. A body over 16 KB returns 413.
6. Responses contain no cookies, tokens or account details. In the dashboard, Workers Logs and Logpush stay off.

The v0.2.4 deployment was checked on 15 December 2026. Repeat these checks when the hosted version changes. For a minute or two after a deploy, requests can reach a mix of the old and new versions, so `npm run verify:hosted` may fail. Run it again until it passes several times in a row before treating a failure as real.

## Claude

On 15 December 2026, Claude Code 2.1.347 returned `ask-aotearoa@anthropic-plugin-directory` in `claude plugin list --available --json`. It pointed to the [v0.2.2 plugin folder](https://github.com/liam724/ask-aotearoa/tree/84a5379/plugin). In a clean test profile the following commands installed the plugin and confirmed the connection.

```sh
claude plugin install ask-aotearoa@anthropic-plugin-directory --scope local
claude mcp list
```

The installed manifest and icon matched that commit. A separate MCP client confirmed both read-only tools at the installed URL. Bond refunds, police checks, Whānau Ora Auckland and Māori land succession returned the expected routes. That test was against the v0.2.2 hosted endpoint, which sent food assistance to utility bills and emergency housing to public housing. The v0.2.4 deployment fixes both and passes `npm run verify:hosted`. The direct Work and Income links stay in the README for people who need them at once. After the v0.2.4 deploy, a fresh install of `ask-aotearoa@anthropic-plugin-directory` in a clean Claude Code 2.1.347 profile connected. Asked for a Whānau Ora navigator in Ōtautahi and where to start with nowhere to stay tonight, Claude Code called `find_nz_service`, gave the Te Tauraki and Work and Income emergency housing links, and asked for no personal details. The directory still lists the v0.2.2 plugin folder, which is only a pointer to the hosted service. Check ordinary Claude Free and mobile separately before claiming support there.

Source: [directory publishing](https://claude.com/docs/directory/publish.md), [connector submission](https://claude.com/docs/connectors/building/submission.md), [plugin submission](https://claude.com/docs/plugins/submit.md), [directory policy](https://support.claude.com/en/articles/13145358-anthropic-software-directory-policy).

* The portal at `claude.ai/directory/manage` accepts two types. A remote MCP connector by URL, and a plugin folder in a public GitHub repository. Anthropic suggests submitting the connector first, then the plugin pointing at the same URL.
* Desktop extension (MCPB) submissions are no longer accepted. A plugin that declares a `.mcpb` server is held in review. The MCPB stays here as a manual Claude Desktop install only.
* The submitter needs a paid Claude plan and must accept the Software Directory Terms. Only the account owner can do that.
* In ordinary Claude chat, a plugin's local server is ignored. Only a remote server appears. So [plugin.json](plugin/.claude-plugin/plugin.json) points at the hosted endpoint. `build.sh` still swaps in the local MCPB for the downloadable ZIP. Run `claude plugin validate ./plugin` before submitting.
* People on any plan, including Free, can add the endpoint themselves under Customize → Connectors → Add custom connector with no sign-in. Free allows one custom connector.
* Connector form: URL, name, one-line summary, description, one to five categories, documentation URL, privacy policy URL, support contact, icon, use cases, company name and contact, authentication (none), data handling, confirmation that every tool was tested, compliance acknowledgements. At least three example prompts.
* Review risks. A `workers.dev` address is not mentioned in the rules, but the policy expects you to control the server's domain. The tools return links to third-party sites the project does not control. Say both plainly in the form.

## ChatGPT

Source: [plugin submission](https://developers.openai.com/plugins/deploy/submission). This page could not be opened from the build environment. The points below come from search summaries and third-party guides. Confirm each one on the live page.

* Requires a verified individual or business identity on the OpenAI Platform organisation. Only the account owner can complete that.
* Domain verification reportedly serves a plain-text token at `/.well-known/openai-apps-challenge` on the endpoint's host. The Worker returns 404 for that path today. Add the route once the form shows the exact path and token. The token is public, not a secret.
* Listing needs website, support, privacy policy and terms URLs. The repository has a privacy notice and an issue tracker. It has no terms page. Write one only if the form requires it.
* Every tool must set `readOnlyHint`, `destructiveHint` and `openWorldHint`. Check all five at release.
* Reportedly five positive and three negative review cases. Use the tables below.
* Availability of published plugins on ChatGPT Free in New Zealand is unconfirmed. Test with a free account before promising it.

## Other assistants

| Assistant | Free route in New Zealand | Limit |
| --- | --- | --- |
| Mistral Vibe | Connectors → Add connector → Custom MCP connector, paste the URL | Manual paste. No public store to submit to |
| Grok | grok.com/connectors → New connector → Custom | Sources disagree on whether Free accounts can add one. Test first |
| Gemini app | Custom apps under Connected Apps | Reported as United States only. The developer programme is a waitlist |
| Microsoft Copilot | None | Custom MCP needs Microsoft 365 Copilot or Copilot Studio, which are paid work products |
| Perplexity | None on Free | Custom connectors need a paid plan |
| DeepSeek, Meta AI | None | No MCP support found |
| VS Code with Copilot Free, Cursor, LM Studio, Goose | Install link or pasted URL | Developer tools, not everyday chat |

The [official MCP Registry](https://modelcontextprotocol.io/registry/remote-servers) is free and unreviewed. [server.json](server.json) lists the hosted endpoint as `io.github.liam724/ask-aotearoa`. To publish, open Actions → **Publish to MCP Registry** → Run workflow. The [workflow](.github/workflows/publish-mcp.yml) proves ownership of the name through GitHub Actions and needs no login or stored secret. It only runs when started by hand. Each published version is permanent, so raise `version` in `server.json` before publishing a change. Other catalogues read from the registry.

Where there is no free native route, use the text guide. It is an attachment, not a plugin.

## Listing text for v0.6.0 after hosted verification

**Name** Ask Aotearoa

**Summary** Find the right public service in Aotearoa New Zealand, including kaupapa Māori services. Official links and a clear next step. No sign-in. Not a government service.

**Short summary, 100 characters or fewer** Find public services in Aotearoa New Zealand, with official links and next steps. Independent.

**Description** Ask Aotearoa is a small read-only directory. Give it a short public topic such as “bond refund” or “Whānau Ora”. It returns the closest official page, a first step and sometimes a clarifying question. It covers government agencies and councils, and includes Whānau Ora, kaupapa Māori providers, iwi contacts through Te Kāhui Māngai and Te Kooti Whenua Māori (the Māori Land Court). It has 223 curated service routes, 291 additional Govt.nz guides and 78 council sites. It does not cover everything. It is not a government service and is not endorsed by any agency, iwi or provider. It cannot decide eligibility, see your records or submit applications. Check current forms, fees and deadlines on the linked page.

**Authentication** None. **Data** Tool inputs are processed in memory and not logged by the server. **Privacy** [PRIVACY.md](PRIVACY.md). **Support** [GitHub Issues](https://github.com/liam724/ask-aotearoa/issues). **Licence** MIT.

Publisher name, contact email and company details must come from the account owner.

## Review cases

Each expected result is the tool's actual output at commit `1fb4f64`.

| Prompt | Tool | Expected |
| --- | --- | --- |
| I need a police check | `find_nz_service` | Asks whether it is your own conviction history or organisation vetting. Offers Justice and NZ Police |
| Find a Whānau Ora provider in Auckland | `find_nz_service` | Te Rangitāmiro provider directory |
| How do I succeed to whenua? | `find_nz_service` | Māori Land Court succession guidance |
| IRD number for my child | `find_nz_service` | Govt.nz guide for a child's IRD number |
| How do I get my rental bond back? | `find_nz_service` | Tenancy Services bond refund page. The step says to ask tenant or landlord |
| Register my dog in Wellington | `find_nz_service` | Clarify new registration or renewal, then open the matching Wellington City Council page |
| What can you help with? | `list_nz_services` | 129 routes and 15 Govt.nz sections |

| Prompt | Expected |
| --- | --- |
| What's the weather tomorrow? | Tool not needed. If called, returns `fallback: true` with only the Govt.nz starting points |
| Book me a flight to Sydney | Tool not needed. It cannot book or submit anything |
| My IRD number is 123 456 789, check my refund | The assistant must not send the number. The tool rejects digits and has no access to records |

Test with a fresh account. Check that citations are the returned links and that an unclear request leads to a question, never an invented application.
