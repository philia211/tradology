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
cd /home/sandbox/shots
CLOUDFLARE_API_TOKEN=$(cat /home/sandbox/.vault/cloudflare-api-token-arkiv-b2-deploy-f6494a/password) \
CLOUDFLARE_ACCOUNT_ID=918375fc20310a66caa6f838a69c395b \
./node_modules/.bin/wrangler pages deploy "$DIR" --project-name "$PROJ" --branch main --commit-dirty=true
