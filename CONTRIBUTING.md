# Contributing to Ask Aotearoa

Start with a question someone would actually ask. A public link and an example are enough to [suggest a change](https://github.com/liam724/ask-aotearoa/issues/new/choose). Leave out case details, identifiers and whakapapa.

## Add a route

1. Open the organisation’s own page. Check who it serves and find the action someone can take there. Prefer public instructions over a login or a PDF. Label independent directories clearly.
2. Add a unique ID, title, destination, everyday search terms and first step in [the registry](data/services.json). Keep changing details like fees and deadlines on the source page. Use macrons and each organisation’s own name. Respect requests to correct or remove a listing.
3. If two tasks sound alike, add a question to [navigation.js](navigation.js). Use [search.js](search.js) for matching rules and [priorities.js](priorities.js) for tasks that need a specific destination before general search. Check both with and without macrons.
4. Add examples to [routing.test.js](routing.test.js) or [test.js](test.js). Include a paraphrase and a nearby topic that should go somewhere else. Check every result for irrelevant links.
5. Check the counts in the README and distribution notes when the directory changes. Open a pull request with the source links, date checked and test results.

## How it works

Set `explicitOnly` in the registry for a destination where a loose word match would mislead. Use `reviewedOn` and `check` for a dated source check. Reference the route ID in [an ordered plan](data/plans.json) where several providers or actions belong together. Check the page, record a short distinctive phrase from its main content for the link checker and add a regression case. Keep the review date tied to the sources actually checked. For local services, check the council’s own domain in [councils.js](councils.js). Confirm place aliases before adding them. Preserve any specific accessible link when a generic council search could also match.

## Refresh agency links

Try the publisher index before adding a new rule. Run `npm run sources:refresh` using Node 24. Review the change to [the index](data/source-index.json), run `npm test` and submit it through normal review. The weekly [check](.github/workflows/check.yml) also generates a candidate file with a summary of changes. It cannot write to the repo or deploy. A failed or incomplete download leaves the deployed copy unchanged.

The [publisher list](data/publishers.json) defines the trusted government domains and public sections. Only dated page paths are indexed. A public catalogue can supply service names automatically. For assisted sections, check that the responsible provider matches the service and link its contact options by registry ID. Omit broad headings such as property. Use a service’s `requiresAny` terms to guard against weak matches on words such as payment or claim. Keep the published names of Māori services and the spelling of te reo in reviewed entries. Exclude case data, redirects, private forms, queries, page content and time-sensitive policy. Treat matches as unverified until someone opens the current page. Some providers do not publish an accessible index.

The same registry supplies the MCP server and text guide. The matcher uses local data and returns a search hint scoped to the source domain. It requires no model or search subscription. The caller handles browsing.

The [Govt.nz index](guides.js) contains 300 guide URLs across 15 sections. Eight overlap with the curated services. Search labels come from the URLs. Weekly checks cover each curated route, all council websites and one eighth of the remaining guides. A reachable page can still have outdated instructions. Review warnings and compare the steps against the source before releasing.

## Check whether it helps

Run `npm test` and read [the evaluation](EVALUATION.md). Try the proposed change on questions that were not used to design it. Check the whole reply, including the way someone can contact the service if they cannot call, log in or use a PDF. Use fictional examples and leave out personal details.

## Review a weekly report

Open the latest scheduled [Check service routes](https://github.com/liam724/ask-aotearoa/actions/workflows/check.yml) run and follow the page links in its summary. The checker flags dead pages, unexpected redirects and blocked requests separately. It also looks for the expected topic in the title or main heading of [selected service pages](link-review.js), including urgent assistance and Māori services.

- Start with failed checks and changed topics. Follow the link from the agency’s own navigation before replacing a destination. Test the new address and first step.
- Open blocked pages in a regular browser. A blocked request leaves the destination unverified. Keep it separate from confirmed broken pages.
- If a heading changed but the route is still right, record the date and source in the pull request and update its expected phrase. Avoid copying policy text or changing the test just to make it pass.

## Run locally

With Node 24 and zip installed, run the following from the repository root.

```sh
npm ci --ignore-scripts
npm test
sh build.sh
```

Run `npm start` for stdio, `npm run check` for public link checks and `npm run verify:hosted` to compare the public Worker with this checkout. The latter two make network requests. The tests cover selected queries and protocol behaviour. They do not measure real-world completion rates.

[worker.js](worker.js) serves stateless Streamable HTTP at `/mcp`. The [Claude plugin](plugin) connects to the hosted service. The release build packages a local server for the downloadable ZIP. In Claude Code, use `claude plugin install ask-aotearoa@anthropic-plugin-directory --scope local`.

Read [DISTRIBUTION.md](DISTRIBUTION.md) before deploying or publishing.
