#!/bin/bash
# Publish only what the gate accepts. Usage: ./publish.sh <dir> [project]
set -e
DIR="${1:?usage: publish.sh <dir> [project]}"
PROJ="${2:-trading-from-zero}"
HERE="$(cd "$(dirname "$0")" && pwd)"
echo "— gate: $DIR"
if ! node "$HERE/gate.mjs" "$DIR"; then
  echo "PUBLISH ABORTED: the gate refused this build. Nothing was uploaded."
  exit 1
fi
# wrangler and the account id come from the environment; no secret is stored here
: "${CLOUDFLARE_ACCOUNT_ID:?set CLOUDFLARE_ACCOUNT_ID}"
: "${CLOUDFLARE_API_TOKEN:?set CLOUDFLARE_API_TOKEN}"
npx --yes wrangler pages deploy "$DIR" --project-name "$PROJ" --branch main --commit-dirty=true
