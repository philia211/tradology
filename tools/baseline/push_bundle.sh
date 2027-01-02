#!/bin/bash
# Put a build on the closed channel the app reads. Usage: ./push_bundle.sh <dir>
# Builds the bundle from the folder, deploys it behind the key, then proves the channel serves
# that exact build and answers 404 to anyone without the key. Exit 0 only when it does.
set -euo pipefail
DIR="${1:?usage: push_bundle.sh <dir>}"
HERE="$(cd "$(dirname "$0")" && pwd)"
[ -f "$HERE/env.sh" ] && . "$HERE/env.sh"
PROJ="${TZ_CHANNEL_PROJECT:-tzsync-90a359e7a8f8db2c}"
STAGE=/tmp/tz-channel-stage
BUNDLE=/tmp/tz-channel-bundle
BUILD=$(python3 -c "import json,sys;print(json.load(open('$DIR/build.json'))['build'])")

python3 "$HERE/build_bundle.py" "$DIR" "$BUNDLE" >/dev/null
rm -rf "$STAGE"; mkdir -p "$STAGE"
cp "$HERE/channel/_worker.js" "$STAGE/_worker.js"
( cd "$BUNDLE" && zip -q -X "$STAGE/bundle.zip" index.txt && zip -q -X "$STAGE/bundle.zip" *.body )
SHA=$(sha256sum "$STAGE/bundle.zip" | cut -d' ' -f1)
BYTES=$(stat -c%s "$STAGE/bundle.zip")
printf '{\n "build": "%s",\n "sha256": "%s",\n "bytes": %s,\n "url": "https://%s/bundle.zip"\n}\n' \
  "$BUILD" "$SHA" "$BYTES" "$PROJ.pages.dev" > "$STAGE/bundle.json"

cd "${TZ_SHOTS:?set TZ_SHOTS in env.sh}"
CLOUDFLARE_API_TOKEN=$(cat "${TZ_CF_TOKEN:?set TZ_CF_TOKEN in env.sh}") \
CLOUDFLARE_ACCOUNT_ID="${TZ_CF_ACCOUNT:?set TZ_CF_ACCOUNT in env.sh}" \
./node_modules/.bin/wrangler pages deploy "$STAGE" --project-name "$PROJ" --branch main --commit-dirty=true >/tmp/tz-channel-deploy.log 2>&1 \
  || { echo "CHANNEL: the deploy failed"; tail -20 /tmp/tz-channel-deploy.log; exit 1; }
sleep 3
node "$HERE/channelcheck.cjs" "$DIR"
