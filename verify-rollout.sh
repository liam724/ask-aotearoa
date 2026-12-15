#!/bin/sh
# A rollout can serve old and new versions at different edges for a short time.
set -eu
: "${EXPECTED_MCP_SHA:?Provide the deployed commit}"
for delay in 0 10 20 30 40 50; do
  sleep "$delay"
  if npm run verify:hosted; then
    echo "Verified public MCP at $EXPECTED_MCP_SHA"
    exit 0
  fi
done
echo "Live MCP verification failed. Check the deployment before publishing." >&2
exit 1
