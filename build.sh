#!/bin/sh
set -eu
npm ci --ignore-scripts --omit=dev
npm test
mkdir -p dist
stage=$(mktemp -d)
trap 'rm -rf "$stage"' EXIT
trap 'exit 1' HUP INT TERM
cp -R data sitemaps.js government.js support.js source-search.js manifest.json stdio.js server.js search.js priorities.js tasks.js journeys.js followup.js councils.js discovery.js services.js navigation.js guides.js package.json node_modules LICENSE PRIVACY.md "$stage/"
out="$PWD/dist/ask-aotearoa.mcpb"
(cd "$stage" && zip -q -r "$stage/ask-aotearoa-build.mcpb" . -x 'node_modules/.bin/*' 'node_modules/.package-lock.json' 'ask-aotearoa-build.mcpb')
mv "$stage/ask-aotearoa-build.mcpb" "$out"
BUNDLE_ENTRY="$stage/stdio.js" node --test --test-name-pattern=stdio
node export.js
cp plugin/README.md "$stage/"
cp -R plugin/.claude-plugin plugin/skills "$stage/"
node --input-type=module - "$stage/.claude-plugin/plugin.json" <<'JS'
import fs from 'node:fs'
const path=process.argv[2]
const plugin=JSON.parse(fs.readFileSync(path))
plugin.mcpServers='./ask-aotearoa.mcpb'
fs.writeFileSync(path,JSON.stringify(plugin,null,2))
JS
cp "$out" "$stage/"
pluginZip="$PWD/dist/ask-aotearoa-plugin.zip"
(cd "$stage" && zip -q "$stage/ask-aotearoa-build.zip" .claude-plugin/plugin.json .claude-plugin/icon.png README.md ask-aotearoa.mcpb LICENSE PRIVACY.md skills/*/SKILL.md)
mv "$stage/ask-aotearoa-build.zip" "$pluginZip"
