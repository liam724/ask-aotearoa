<img align="right" width="80" alt="" src="plugin/.claude-plugin/icon.png">

# Ask Aotearoa

**Find the right New Zealand public service, the page you need and what to do next.** Ask in the AI chat you already use. You don’t need to know which agency, council or Māori service provider to start with.

[**Open in Claude**](https://claude.ai/customize/plugins/id/0c954713-c5db-42fd-abbd-d0d54d6f08e5%40anthropic-plugin-directory?via=directory) · [**Connect your AI app**](#connect-once)

Ask Aotearoa is free, independent and [open source](LICENSE). Your chat app’s usual limits apply. This is a community project with no government or iwi endorsement.

> **In an emergency in New Zealand, [call 111 now](https://www.police.govt.nz/call-111).** Don’t wait for a chat reply. [111 TXT requires prior registration](https://www.police.govt.nz/faq/can-i-text-111).
>
> **Need help with food or somewhere to stay tonight?** Go straight to Work and Income for [food assistance](https://www.workandincome.govt.nz/eligibility/urgent-costs/food) or [emergency housing](https://www.workandincome.govt.nz/housing/nowhere-to-stay/emergency-housing/index.html).

**Want to go straight to a person?** Find [Work and Income text, email and NZ Relay options for Deaf people](https://www.workandincome.govt.nz/about-work-and-income/contact-us/deaf-hard-of-hearing-or-have-a-speech-impairment), [language support](https://www.workandincome.govt.nz/about-work-and-income/contact-us/language-lines/index.html) or [a local Citizens Advice Bureau](https://www.cab.org.nz/find-a-cab).

## Try it

**In Claude**, open [Ask Aotearoa](https://claude.ai/customize/plugins/id/0c954713-c5db-42fd-abbd-d0d54d6f08e5%40anthropic-plugin-directory?via=directory), sign in and choose **Install** if it appears. We verified installation and connection through Anthropic’s directory in Claude Code. If your app doesn’t show Install, [add the connector](#connect-once) below.

**In other apps with remote MCP support**, [connect once](#connect-once). Your app will use the hosted directory whenever it looks up a service.

Try asking in a new chat.

> Use Ask Aotearoa. I’m moving out of my flat. Where do I start to get my bond back? Show me the official link and the first step.

**Keep personal details out of chat.** A service name and, for local services, a town or region are enough. Leave out names, addresses, ID numbers, documents and whakapapa. [How privacy works](PRIVACY.md)

## From a question to the next step

- **“What financial help could my whānau get?”** Start with [Work and Income’s checker](https://www.workandincome.govt.nz/online-services/eligibility/index.html). Check [Working for Families](https://www.ird.govt.nz/working-for-families/estimate-your-entitlement) separately. Enter household details only on the official sites. Exit the checker and open [Apply online](https://www.workandincome.govt.nz/online-services/apply/index.html) to start a form.
- **“I saved my application. Where is it?”** [Find a saved or submitted form in MyMSD](https://www.workandincome.govt.nz/online-services/help/cant-find-your-application). For new letters, [check the email option](https://www.workandincome.govt.nz/online-services/mymsd/view-letters.html) before giving up postal delivery.
- **“Can I order a birth certificate by post?”** Use the [ordering methods on Govt.nz](https://www.govt.nz/browse/passports-citizenship-and-identity/proving-and-protecting-your-identity/order-a-birth-certificate/). If you already paid, check with the office before ordering again.
- **“Can I book a train from Hamilton to Auckland?”** [Te Huia](https://www.tehuiatrain.co.nz/fares/) has no advance seat bookings. For a scenic train such as the [Northern Explorer](https://www.greatjourneysnz.com/scenic-trains/), check operating dates and [accessibility arrangements](https://www.greatjourneysnz.com/travel-experience/accessibility/) before booking.

Ask Aotearoa can guide you through these steps. You sign in, order, submit, pay or set up alerts on the provider’s site. The assistant cannot monitor your account or confirm a result.

## When you get stuck

Tell your assistant what you already tried and what would make the next step easier. Keep the example general.

- “My rego label never arrived. Can you find the replacement process?”
- “I can’t get into MyMSD. I changed my phone number.”
- “I need to contact IRD without calling. Show me a written option.”
- “Kei hea he kaiārahi Whānau Ora i Rotorua?”
- “I need help with food and the power bill. Please include an NZSL contact.”
- “How do I apply for Supported Living Payment and the Accommodation Supplement? I can’t use the internet.”

If the answer takes you to a homepage, ask your assistant to open the organisation’s own site and find the exact form or contact page. Some chat apps cannot browse. In that case, use the suggested search words on the linked site.

## What makes it useful?

“I need help paying for food and I use NZSL.” Here are both links in case your chat only gives you one. Open **How to apply** on [Work and Income’s food page](https://www.workandincome.govt.nz/eligibility/urgent-costs/food). For help without a voice call, use [Deaf Services by text or email, or NZ Relay](https://www.workandincome.govt.nz/about-work-and-income/contact-us/deaf-hard-of-hearing-or-have-a-speech-impairment).

“I need a police check” sounds simple. It can mean two different things. Ask Aotearoa prompts your assistant to check which one you mean.

| What you need | Where to start |
| --- | --- |
| A copy of your own criminal record | [Request your record from the Ministry of Justice](https://www.justice.govt.nz/criminal-records/get-your-own/) |
| Police vetting for a job or volunteer role | [Check the NZ Police guidance](https://www.police.govt.nz/advice-services/businesses-and-organisations/nz-police-vetting-service/vetting-faqs) and talk to the organisation arranging it |

You can also ask in your own words.

- “Where can I find a Whānau Ora navigator in Auckland?”
- “How do I search Māori Land Court records?”
- “I bought a used car. Do I need to register it again?”
- “Which council handles my building consent?”

The guide includes iwi and hapū contacts through Te Kāhui Māngai, kaupapa Māori health providers, papakāinga, kōhanga reo and kura. You can use Māori words with or without macrons. Iwi, hapū and providers can confirm their own services and registration processes.

## What to check

The Claude plugin and other connected apps use the same hosted directory. Updates appear automatically once deployed. [Check the latest deployment](https://github.com/liam724/ask-aotearoa/actions/workflows/deploy.yml). If an answer misses an accessible contact option, try the direct links above.

The directory includes all 78 councils. It can point you to a local site and suggest what to search for there. It only knows some local forms and place names. For a council task, give a town or district and leave out the street address. Confirm service areas, deadlines and fees with the organisation.

The MCP can search page addresses from [27 public websites](data/agencies.json), including Te Kāhui Māngai. Ask “Where do I apply online to the Disputes Tribunal?” With your permission, hosted search can recheck a matching sitemap where available. A sitemap lists links. Open the page to check current rules. If the check fails, the assistant can still use the dated directory. [Daily checks](.github/workflows/directories.yml) prepare changes for review.

For help with costs, try “What could help with rent and preschool fees? Show me the official calculators and an NZSL contact.” The MCP can suggest programmes to check and help you prepare for 56 types of support. Only the agency decides what you qualify for.

For paperwork, try “On the Accommodation Supplement form S01, how are questions 26 and 27 different?” Check the printed form code and edition. Only selected questions have explanations. Keep your answers, bank details and documents on the agency’s site or paper form.

We’ve [tested example questions](EVALUATION.md). We haven’t measured how much time people save.

## Connect once

<details>
<summary><strong>Claude Free and other apps that support custom connectors</strong></summary>

Copy this address.

```text
https://ask-aotearoa.ask-aotearoa-nz.workers.dev/mcp
```

- **Claude** · Open **Customize → Connectors → Add custom connector**. Name it **Ask Aotearoa**, paste the address and choose no authentication. [Claude Free allows one custom connector](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp).
- **Other compatible apps** · Choose a remote MCP server using Streamable HTTP. No API key is needed.

The connector sends short search topics to the hosted service. Skip this setup if you already installed the Claude plugin.

</details>

<details>
<summary><strong>ChatGPT Free or another app without a supported connector</strong></summary>

We haven’t verified a listing in ChatGPT. If your app accepts attachments, [use the text guide](https://github.com/liam724/ask-aotearoa/releases/latest/download/Ask-Aotearoa.txt) in one conversation. This is a snapshot. It won’t receive hosted updates.

</details>

<details>
<summary><strong>Claude Code</strong></summary>

Run this in your terminal from the project where you want to use Ask Aotearoa.

```sh
claude plugin install ask-aotearoa@anthropic-plugin-directory --scope local
```

Run `claude mcp list` in the same folder and look for `ask-aotearoa` with the status **Connected**. [Installation test and version details](DISTRIBUTION.md#claude).

</details>

<details>
<summary><strong>Claude Desktop with local search</strong></summary>

[Download the desktop extension](https://github.com/liam724/ask-aotearoa/releases/latest/download/ask-aotearoa.mcpb). Follow [Claude’s installation instructions](https://support.claude.com/en/articles/10949351-getting-started-with-local-mcp-servers-on-claude-desktop) and review the permissions. If your workspace supports local plugin uploads, you can use the [plugin ZIP](https://github.com/liam724/ask-aotearoa/releases/latest/download/ask-aotearoa-plugin.zip) instead.

Search runs on your computer. Your AI app still processes the chat. Download a fresh copy when the directory changes.

</details>

## Help make it better

Our ambition is to make New Zealand the easiest country in the world to navigate using AI. [See the roadmap](ROADMAP.md).

[Suggest a service or report a wrong answer](https://github.com/liam724/ask-aotearoa/issues/new/choose). Include the public search words, where you ended up and the link you expected. GitHub issues are public. Please leave out personal information.

We welcome corrections from service providers, iwi, hapū and speakers of te reo Māori. The Māori content has yet to receive an independent community review.

[Report a security concern privately](SECURITY.md) · [How to contribute](CONTRIBUTING.md) · [How we check links and releases](DISTRIBUTION.md) · [Privacy](PRIVACY.md) · [MIT licence](LICENSE)
