#!/bin/bash
# Publish only what the gate accepts. Usage: ./publish.sh <dir> [project]
set -e
DIR="${1:?usage: publish.sh <dir> [project]}"
PROJ="${2:-trading-from-zero}"
HERE="$(cd "$(dirname "$0")" && pwd)"
[ -f "$HERE/env.sh" ] && . "$HERE/env.sh"
echo "— gate: $DIR"
if ! node "$HERE/gate.mjs" "$DIR"; then
  echo "PUBLISH ABORTED: the gate refused this build. Nothing was uploaded."
  exit 1
fi
cd "${TZ_SHOTS:?set TZ_SHOTS in env.sh}"
CLOUDFLARE_API_TOKEN=$(cat "${TZ_CF_TOKEN:?set TZ_CF_TOKEN in env.sh}") \
CLOUDFLARE_ACCOUNT_ID="${TZ_CF_ACCOUNT:?set TZ_CF_ACCOUNT in env.sh}" \
./node_modules/.bin/wrangler pages deploy "$DIR" --project-name "$PROJ" --branch main --commit-dirty=true
# the app no longer reads the site: the same build goes to the closed channel, and the channel is
# checked before this script reports success
echo "— channel: $DIR"
"$HERE/push_bundle.sh" "$DIR"
