# Can someone find the right service?

On 15 December 2026 the hosted v0.2.4 server returned the intended first route or clarification in 34 of 40 selected examples. The proposed access changes pass all 40. These are regression checks. They do not measure how many New Zealanders can complete a task.

| Group | Hosted v0.2.4 | Proposed changes |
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

Run `node --test evaluation.test.js` in the proposed checkout. To reproduce the baseline with Git and Node 24, run these commands at the repository root. The last command should report the six original misses.

```sh
baseline=$(mktemp -d)
git archive v0.2.4 search.js navigation.js services.js guides.js package.json | tar -x -C "$baseline"
cp evaluation.test.js "$baseline/"
node --test "$baseline/evaluation.test.js"
```

Run `npm test` for additional checks, including irrelevant alternatives, combined requests, privacy restrictions and both MCP transports. Run `npm run verify:hosted` after the matching release reaches the public Worker.

## What still needs a person

Use new examples before further tuning. Try the ordinary free chat app on a small screen, with VoiceOver or TalkBack, and with browsing off. Ask for a food grant in NZSL, then ask how to contact the agency without a voice call. Check that both the food page and the accessible contact route survive. Look for descriptive link names, one useful action at a time and an honest statement when a page could not be checked.

Invite people who use the services, including Māori service providers and disabled users, to review the wording and paths. Let people use invented examples. Record only the public task, expected route and observed problem. Never ask for personal records or whakapapa. No community review, screen-reader session or successful transaction is implied by a passing test.
