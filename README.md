# Tradology

The trading course app. The site lives on a server; the Android app is a thin shell that opens
it, so a change reaches the phone on the next launch without reinstalling.

## What is here

- `site/` — the published site: `index.html`, `main.css`, `main.js` (the app), the account
  screen (`account.css`, `account.js`), the sign-in gate (`gate.css`, `gate.js`), the entrance
  stagger (`stagger.js`), `build.json` (the build stamp the app checks) and `assets/`.
- `app/` — the Android shell (`com.philia.tradingfromzero`): one full-screen WebView, an
  offline copy of the site in `assets/seed/`, and `OfflineCache` which asks the network first
  and only falls back to that copy. Build with `./build.sh` (needs the Android SDK and a JDK).
- `tools/baseline/` — the locked baseline and the publish gate: `locked.json` (the measured
  details of the approved look), `probe.js` (measures a build in Chrome), `gate.mjs` (refuses a
  build whose locked details changed), `publish.sh` (gate, then deploy).
- `tools/export_app_json.py` — helper used while building the app.

## How a change is published

1. Edit the files in `site/` (a minimal patch, never a regenerated screen).
2. Run the gate against the build directory:
   `node tools/baseline/gate.mjs <build-dir>` — it must print `GATE: clean`.
3. Publish only through `tools/baseline/publish.sh <build-dir>`; it refuses when the gate
   refuses, so a locked detail cannot be lost by accident.
4. If a locked detail genuinely changes (with the owner's approval), update `locked.json` in the
   same commit as the change so the diff is visible.
5. The Android shell only needs a new build when the shell itself changes; a site change reaches
   an installed app on the next launch.

## Secrets

No signing key, token or password is in this repository. The gate probe reads the test account
from `TZ_NAME`, `TZ_USER`, `TZ_PASS`, and the publish script reads `CLOUDFLARE_API_TOKEN` from
the environment. `.gitignore` keeps keys, keystores and build output out.

## History

The project was not under version control before this repository, so the history starts here:
one commit per part (site, app, tooling, docs) rather than a single snapshot.
