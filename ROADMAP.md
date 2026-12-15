# What counts as a useful answer?

A person should know which organisation to contact, what to do first and how to get help if the usual channel is inaccessible. When the task is unclear, ask one question that changes the answer. Keep personal details out of chat.

## What ships together in the 0.6 candidate

| Work | How to check it |
| --- | --- |
| Fix reported wrong turns | Try a missing rego sticker, a MyMSD sign-in problem, or food and electricity help together. Check [task tests](tasks.test.js). |
| Help with an existing application | Test corrections, tracking, cancellations, disputes, already-paid transactions and access barriers. The assistant can point to the next step. Only the agency can confirm the outcome. |
| Cover local and Māori services | Browse [78 council websites](councils.js). Look up an explicit town, an ambiguous name and a regional task. Check Māori and non-macron spellings and use an iwi or provider’s own source. |
| Find a page beyond the directory | The assistant receives a [domain and suggested keywords](discovery.js). It can browse where supported. It must distinguish a search lead from a verified form. |
| Discover new services | Compare “claim FamilyBoost” with “update a FamilyBoost claim”. [Search](source-search.js) uses agency page addresses. The [publisher list](data/publishers.json) controls the sources. |
| Maintain the directory | Run the [scheduled checks](.github/workflows/check.yml). Resolve redirects at the source. Check changed action phrases and pages that block automation manually. |
| Keep distribution consistent | Before publishing, compare the exact deployment revision, tools, service catalogue and sample replies. [Release steps](DISTRIBUTION.md) |

## Help people finish a task

The [Korean launch](https://www.korea.net/NewsFocus/Sci-Tech/view?articleId=304649) includes assisted transactions after identity verification and authorisation. Our immediate scope is the public part of that journey.

- **In this candidate** the existing lookup tool returns ordered steps with source IDs for selected benefit, certificate and rail requests. It can direct people to provider-run letter or service notifications. Test [the handover to the provider](journeys.test.js) including accessibility, unfinished applications and routes without seat reservations.
- **Next** expand the set of tasks only where an agency or provider documents how to start, check progress and recover from a problem. Prioritise access barriers and plain-language questions the matcher gets wrong. Keep a human contact alternative.
- **Separate decision** before any service can act on someone’s behalf, establish provider permission, a supported integration, scoped authorisation, confirmation of the exact action, a receipt, recovery from failure and independent privacy and security review. Keep the public lookup usable without an account. No credential collection, impersonation or polling personal records in this MCP.

## Before calling this 1.0

- Check fresh questions without using the answers to tune that same evaluation. Track useful first steps separately from directory size and software checks. Report failures by category.
- Prioritise confirmed wrong agencies, missed urgent requests and inaccessible instructions. A passing build alone cannot establish service quality.
- Keep phone numbers, forms and selected next steps under review. Clearly label homepages. Replace them with deeper links when real examples justify the maintenance cost.
- Verify the public deployment after review and merge. Check consumer installation and availability separately for each app. Retain the text guide where a connector is unavailable.

The [evaluation](EVALUATION.md) records what we tested. We welcome corrections from people using these services and from iwi, hapū and providers. Report only public examples through [the issue form](https://github.com/liam724/ask-aotearoa/issues/new/choose).
