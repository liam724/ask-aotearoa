# Reporting a problem

[Report a security concern privately on GitHub](https://github.com/liam724/ask-aotearoa/security/advisories/new). Give the version, the affected component and a description using fictional data. Keep credentials, user conversations and personal information out of reports and public issues.

For a wrong link or missing service, [suggest a correction](https://github.com/liam724/ask-aotearoa/issues/new/choose) using public information only.

## What the project can access

The hosted directory is public. It has no user accounts or permission to access a maintainer’s computer. It matches topics against bundled public information in memory. Hosted search can recheck one fixed public agency sitemap at a time. The app supplies the address and rejects redirects. The MCP cannot fetch arbitrary URLs, access government records, read local files, make payments or submit forms. The chat application may have separate tools and permissions. Review those independently.

Use a trusted release for local search. The desktop extension runs code with the access granted by your client. The guide is a plain text alternative. See [privacy](PRIVACY.md) for what clients and hosting providers may receive.

## For maintainers

- Use a GitHub private commit address in Git and in [GitHub email settings](https://github.com/settings/emails). Check the author and committer before pushing. This protects future commits.
- Use a dedicated free hosting account. Keep credentials out of the repository, support reports, build logs and chat. Deploy from an authorised session with access limited to the intended account. Retire temporary deployment credentials after use.
- Every merge to main deploys the hosted Worker. Review the workflow, uploader and dependencies before merging. Keep the production environment restricted to main and its Cloudflare token scoped to the dedicated Workers account. Keep registry and download releases manual. Use the pinned action versions and lockfile. Run `npm ci --ignore-scripts`, `npm audit --omit=dev` and `npm test`. Check the release hashes and verify the live version before publishing a registry update.
- Check [Cloudflare limits](https://developers.cloudflare.com/workers/platform/limits/) before increasing usage. This public endpoint has no per-user rate limit. If it becomes unavailable, the text guide and local search remain usable.
- If a credential is published, revoke or rotate it at its source immediately. Removing a file or changing Git history cannot invalidate a copied credential. Check provider access records, pause affected releases and tell users which versions are affected through GitHub’s advisory process.
