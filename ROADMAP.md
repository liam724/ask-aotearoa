# What counts as a useful answer?

A person should know which organisation to contact, what to do first and how to get help if the usual channel is inaccessible. When the task is unclear, ask one question that changes the answer. Keep personal details out of chat.

## What ships together in the 0.6 candidate

| Work | How to check it |
| --- | --- |
| Fix reported wrong turns | Try a missing rego sticker, a MyMSD sign-in problem, or food and electricity help together. Check [task tests](tasks.test.js). |
| Help with an existing application | Test corrections, tracking, cancellations, disputes, already-paid transactions and access barriers. The assistant can point to the next step. Only the agency can confirm the outcome. |
| Cover local and Māori services | Browse [78 council websites](councils.js). Look up an explicit town, an ambiguous name and a regional task. Check Māori and non-macron spellings and use an iwi or provider’s own source. |
| Find a page beyond the directory | The assistant receives a [domain and suggested keywords](discovery.js). It can browse where supported. It must distinguish a search lead from a verified form. |
| Maintain the directory | Run the [scheduled checks](.github/workflows/check.yml). Resolve redirects at the source. Check changed action phrases and pages that block automation manually. |
| Keep distribution consistent | Before publishing, compare the exact deployment revision, tools, service catalogue and sample replies. [Release steps](DISTRIBUTION.md) |

## Before calling this 1.0

- Check fresh questions without using the answers to tune that same evaluation. Track useful first steps separately from directory size and software checks. Report failures by category.
- Prioritise confirmed wrong agencies, missed urgent requests and inaccessible instructions. A passing build alone cannot establish service quality.
- Keep phone numbers, forms and selected next steps under review. Clearly label homepages. Replace them with deeper links when real examples justify the maintenance cost.
- Verify the public deployment after review and merge. Check consumer installation and availability separately for each app. Retain the text guide where a connector is unavailable.

The [evaluation](EVALUATION.md) records what we tested. We welcome corrections from people using these services and from iwi, hapū and providers. Report only public examples through [the issue form](https://github.com/liam724/ask-aotearoa/issues/new/choose).
