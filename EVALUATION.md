# Can someone find the right service?

## Hosted checks, 15 December 2026

We compared the 17,413 distinct agency URLs at [86fa81e](https://github.com/liam724/ask-aotearoa/commit/86fa81ee01c7a391c9d21fdb45e68b962d0089e2) with the [daily import](https://github.com/liam724/ask-aotearoa/actions/runs/49621840996). The sets matched. We also checked five pages per publisher, taking the first five unique URLs sorted by SHA-256 of `2026-12-15-sample:` plus the full URL. Of 135 pages, 125 opened on the first check. Five WorkSafe pages opened after raising the test client's header limit. Study with New Zealand rate-limited all five requests. A page opening does not establish that its advice is current or that a person can complete the task.

In one hosted run, 14 of 26 optional sitemap rechecks returned live results and 12 returned dated results labelled unavailable. The Department of Conservation uses the dated directory only. These numbers describe a single run from one location. Use the [extended check](DISTRIBUTION.md#verify-a-release) for a fresh breakdown.

We found wrong turns on power suppliers, business numbers, redundancy and childcare costs. The [regression tests](confidence.test.js) check these alongside safety, accessibility and ambiguous requests. The [publisher cases](evaluation/publishers.json) are selected examples with expected first links. The [support check](evaluation/support-check.js) compares the responses with the local files. Neither is an independent assessment of policy or eligibility.

## 0.6 candidate, 15 December 2026

The [regression matrix](evaluation/matrix.js) contains **1,004 distinct synthetic questions**. It combines 604 council and regional queries, 160 service and access combinations, 40 sign-in queries, 100 Whānau Ora wordings and 100 questions about specific tasks. The questions use templates. A thousand variations do not represent a thousand people or a thousand different tasks.

Run `node --test matrix.test.js`. Each case checks the primary destination, any required additional routes and, for council lookups, a task-specific search term. The compiled Worker also processes the matrix offline in CI. Only the smaller release sample goes to the public endpoint. The software tests, link checks and judgement of usefulness answer different questions.

### Independent checks

An AI reviewer prepared fictional questions before seeing the candidate replies. It scored responses in independently randomised order per question. A pass required an actionable first step that met the stated need or a necessary clarification. A wrong agency, ignored communication barrier or omitted second task counted against the reply. The reviewer saw the route names, links and steps, and any clarification or search hint. From the second round it also saw the assistant guidance.

| Review | 0.3.1 | Development version |
| --- | ---: | ---: |
| First draft, 60 questions | 17 | 25 |
| Revised draft, 48 different questions | 8 | 15 |
| [013b29e](https://github.com/liam724/ask-aotearoa/commit/013b29e004dc0183a63c49eec7d455f56b9f8f2c), 36 further questions | 9 | 14 |

The [third set and original judgements](evaluation/independent.json) include six examples per category. The draft passed two troubleshooting, two access, three Māori, three local, two ambiguous and two urgent requests. Both versions missed a shared water outage, hospital discharge arrangements and a towed car with a child waiting at school. We added regression checks and corrected routes after seeing these results. A new pass on those questions is not independent evidence.

The sets have different difficulty. Never compare percentages across rows as a trend. One first-round question also appeared in the historical 100. These reviews exposed serious misses, including application changes, Māori language requests, hearing access and food stall permits. We used the misses to improve subsequent drafts. Those examples are now development material. This exercise did not involve real users, verify all linked pages, run inside consumer apps or measure elapsed time.

### Does adding a question change the route?

On [0d58e7a](https://github.com/liam724/ask-aotearoa/commit/0d58e7ae57860341a8a0b028f006ec05abfed11c), adding “How do I apply for the” to the 62 product names from Work and Income’s A to Z produced zero exact product URL matches. Some results were useful alternatives. Others sent people looking for Supported Living Payment to a toll page.

The [regression check](sources.test.js) now compares both application and help phrasing against the product names from the index. For each phrasing the revised matcher returns 60 exact paths and the reviewed Funeral Grant page with its .html suffix. Working for Families uses [Inland Revenue’s application page](https://www.ird.govt.nz/working-for-families/apply) for applications and the Govt.nz payments guide for general help. It also tests combined requests, communication barriers and decision reviews. The names come from the same index used to search. This measures routing consistency, not independent accuracy or eligibility.

A separate check of the 62 application links in 122bd4f reached 61 public pages. The Govt.nz Working for Families guide blocked the checker. We opened Inland Revenue’s application page separately and moved application requests there. We also checked [NZ Relay and NZSL appointments](https://www.ird.govt.nz/contact-us/general/language-and-accessibility/deaf-and-hearing-impaired), [offices](https://www.ird.govt.nz/locations) and [interpreters](https://www.ird.govt.nz/contact-us/general/language-and-accessibility/other-languages). The check did not submit a form or establish that every page has an online application.

### Source checks

Two local checks covered 327 links including the 78 council sites. They recorded 170 reachable pages, 128 blocked or rate limited, 29 needing review and no confirmed failures. The last six included a timeout at Te Kōhanga Reo National Trust and an unconfirmed action phrase on Metlink’s homepage. The results are specific to that connection and time. Checks on 84 task destinations look for a phrase on the page. Page availability does not guarantee that the service is currently offered or that the form works. Read the [latest run](https://github.com/liam724/ask-aotearoa/actions/workflows/check.yml) for unresolved items.

The agency index is a separate set of possible leads. On 15 December 2026 two imports agreed on 546 paths from Work and Income and 1,189 from Inland Revenue. This checks public indexes, not the contents of those pages. They can overlap with reviewed services. The release test compares sample keyword results and checks that immediate danger takes priority.

## Earlier versions


On 15 December 2026 the hosted v0.2.4 server returned the intended first route or clarification in 34 of 40 selected examples. The v0.3.0 matcher passes all 40. These are regression checks. They do not measure how many New Zealanders can complete a task.

| Group | Hosted v0.2.4 | Local v0.3.0 |
| --- | ---: | ---: |
| Urgent support | 7 / 8 | 8 / 8 |
| Māori services | 8 / 8 | 8 / 8 |
| Everyday tasks | 7 / 8 | 8 / 8 |
| Access barriers | 5 / 8 | 8 / 8 |
| Wrong turns | 7 / 8 | 8 / 8 |

## What went wrong

| Public question | Previous result | Expected next step |
| --- | --- | --- |
| We have run out of kai | General directory | [Find help paying for food](https://www.workandincome.govt.nz/eligibility/urgent-costs/food) |
| Get my kid an IRD number | Adult and business options | [Get an IRD number for a child](https://www.govt.nz/browse/work-and-tax/get-an-ird-number/get-an-ird-number-for-your-child/) |
| Renew my passprot | Vehicle licensing | [Find passport services](https://www.passports.govt.nz/home) |
| Contact Work and Income in NZSL | General telephone line | [Find Deaf Services and NZ Relay options](https://www.workandincome.govt.nz/about-work-and-income/contact-us/deaf-hard-of-hearing-or-have-a-speech-impairment) |
| I need an interpreter to talk to Work and Income | General clarification | [Find language lines and interpreter instructions](https://www.workandincome.govt.nz/about-work-and-income/contact-us/language-lines/index.html) |
| How do I challenge a WINZ decision | General contact options | [Check the decision review process and time limit](https://www.workandincome.govt.nz/about-work-and-income/feedback-and-complaints/review-of-decisions.html) |

## Reproduce the check

The [40 synthetic questions](evaluation.test.js) were set before the first change. For each, the hosted response matched the local v0.2.4 result. The checks require the intended lead destination, a second destination where specified, and a question only where needed. An unsupported flight booking should fall back. Other possible answers are not graded by this score.

Use the v0.3.0 test file to reproduce the historical results. Later tests expect deeper links for lost passports, RealMe recovery and learning te reo Māori. To reproduce the baseline with Git and Node 24, run these commands at the repository root. The last command should report the six original misses.

```sh
baseline=$(mktemp -d)
git archive v0.2.4 search.js navigation.js services.js guides.js package.json | tar -x -C "$baseline"
cp evaluation.test.js "$baseline/"
node --test "$baseline/evaluation.test.js"
```

Run `npm test` for additional checks, including irrelevant alternatives, combined requests, privacy restrictions and both MCP transports. Run `npm run verify:hosted` after the matching release reaches the public Worker.

## Another 100 questions

An AI reviewer wrote [100 fictional questions and expected actions](evaluation/navigation.json) without seeing the code or existing examples. The first run used the [earlier access draft](https://github.com/liam724/ask-aotearoa/tree/2c2079d). We used its mistakes to improve the matcher and add sources. The same reviewer then scored paired replies with version labels hidden and order varied. It saw the question, expected action, clarifying question, fallback guidance and route names and steps. It did not open the links, use a consumer chat app or time anyone.

| Topic | Earlier draft | After tuning |
| --- | ---: | ---: |
| Urgent | 4/20 | 19/20 |
| Māori services | 9/20 | 20/20 |
| Everyday | 13/20 | 20/20 |
| Access barriers | 6/20 | 20/20 |
| Ambiguity and scope | 6/20 | 17/20 |
| Total | 38/100 | 96/100 |

These are development results on examples used for tuning. They cannot predict performance on new questions. Some acceptable routes still need a local check. For example, finding a driver mentoring programme does not confirm a kaupapa Māori provider is available in Hastings.

The earlier draft missed urgent situations including a fire and a break-in. The tuned draft still omitted contacting the electricity supplier about disconnection and suggested a government search for a private mortgage comparison, essay writing and a restaurant booking. We fixed those four cases and added regression checks. We did not rescore the revised answers as fresh evidence. Emergency keyword matching can still miss or misunderstand a situation. Never wait for this tool in an emergency.

Run `node --test navigation.test.js` to check current behaviour. The fixture keeps the original two ratings alongside the new expected routes. A question mark requires clarification and a plus sign requires an additional route. Tests check destinations, scope and selected warnings. Read the actual pages and use new questions before reporting further progress.

## Does the optional skill help?

Two AI runs answered the same six fictional requests with the earlier local tool results and browsing disabled. Both found suitable services for an employer check, a Whānau Ora navigator, food assistance with NZSL, a used car, a review without a PDF and emergency housing plus food. Only the run with the skill explicitly disclosed the lack of live page checks on all six. We kept the skill as an optional guide. This small comparison does not establish a time saving or measure the skill in Claude.
