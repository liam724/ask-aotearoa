#!/bin/sh
# From the authorised Workers Free session only. See DISTRIBUTION.md.
set -eu
if [ -n "$(git status --porcelain)" ] || [ "$(git rev-parse HEAD)" != "$(git rev-parse origin/main)" ]; then
  echo "Use a clean checkout of current main." >&2
  exit 1
fi
npm test
wrangler() {
  npx --yes wrangler@4.173.1 "$@"
}
# Avoid creating a second Worker in an empty or unrelated account.
existing=$(wrangler deployments list --name ask-aotearoa --json)
printf '%s' "$existing" | node -e '
  const list = JSON.parse(require("node:fs").readFileSync(0,"utf8"));
  if (!Array.isArray(list) || !list.length) throw Error("Existing deployment required");
'
unset existing
wrangler deploy --dry-run
wrangler deploy
npm run verify:hosted
