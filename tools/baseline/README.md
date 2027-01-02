# Locked baseline and publish gate — Tradology

What this is: the approved look of each screen, stored as numbers in this folder, plus a gate
that measures a build and refuses to publish when any of those numbers changed.

Files
- `locked.json` — 35 measured details of the approved build (colours, radii, paddings, press
  behaviour, sheet motion, tick/star boxes, stagger count, page-error count).
- `probe.js` — drives the real page in Chrome at 390x845 DPR2 with touch, signs in, opens the
  progress page, the chart sheet, a pressed bar, the account page and a pressed avatar, a lesson
  page, and prints the measurements as one JSON object.
- `gate.mjs` — runs the probe against a build directory (served locally) or a live URL and
  compares every key with `locked.json`. Exit 0 clean, 1 refused with the diff named, 2 error.
- `publish.sh <dir>` — runs the gate, and only then deploys to Cloudflare Pages. If the gate
  refuses, nothing is uploaded.
- `renders/` — the approved screenshots that go with the numbers.

Locked details (what the gate protects)
- the mark on the sign-in screen and the drawer: his own traced geometry, five shapes, no vertex
  moved, compared with his source crop shape by shape at every publish — `mark.iou` 0.911 and
  `mark.tolDiff` 9.1% inside a 10 px band with a 1-pixel edge tolerance (`mark.drawer.same` guards
  the drawer chip using the same asset)
- the chart sheet closes only on its ✕ and on Android back: no press inside the card and no press
  outside it closes it (`close.matrix`, `close.outsideStaysOpen`, `close.barOutsideStaysOpen`)
- the seven blues on the page, cards, hero, sheet, tracks and fills
- the press on the chart bars: transparent bar, dip `scale(.988)`, `brightness(.97)`
- the press on the avatar: circular, tint confined to the circle
- the sheet open motion (`A-fadeIn` / `A-sheetIn`) and the sheet geometry (18px, 243,248,253)
- the card geometry (16px, white) and the hero (16px, navy)
- the activity rows: 12px radius, 7px 11px padding, pale face, title wraps
- the ✓ and ★ boxes next to the videos
- the video's enlarged view: it covers the whole viewport `[0,0,390,845]` (app top bar hidden and
  dimmed with it), the same player node rotated in landscape (never a second iframe), the ✕
  36x36 at `[340,795,36,36]` — the portrait bottom-right, which reads top-right to someone holding
  the phone in the watching orientation — and back or ✕ returning the player to its card
  `[31,252,328,185]`
- the enlarged view's motion, taken from Ombak UI's Expand Card (MIT): a FLIP on the player's own
  box from the card's rectangle to the full-screen one and back, `transform 420ms
  cubic-bezier(0.2, 0.8, 0.2, 1)` in both directions, the navy scrim fading over the same 420ms,
  and instant under `prefers-reduced-motion: reduce`
- the stagger entrance count and zero page errors
- the refresh watcher: a new build is noticed on a timer and on the first touch, and the reload it
  triggers never happens while a sheet or the gate is open — the update waits and applies the
  moment it is closed (`refresh.guard.sheetStays`, `refresh.guard.appliesAfterClose`)

Changing any of these needs his explicit approval; then the new numbers are re-locked here in
the same commit as the change, so the diff is visible.

Proven: a scratch copy with the pale `.DB-bar:active` rule put back is refused with
`✗ bar.press.bg: locked "rgba(0, 0, 0, 0)" → build has "rgb(208, 225, 242)"`.

## 2 Jan: the app carries its content (locked from build 1798860594926, APK 3.12)

The app no longer reads the site. `OfflineCache` answers every request from a folder on the
phone: `base/` is the build the APK shipped with, `cur/` is the newest bundle from the closed
channel, `next/` is a bundle that was downloaded and checked but not yet applied. A request that
neither folder holds is answered **404** and is never let out to the network, so a deleted or
moved site can never leave him with a blank screen.

- `build_bundle.py <site-dir> <out-dir>` — turns a built folder into a bundle: one `<sha1>.body`
  per url plus `index.txt` (`key \t content-type \t url`). The same folder is the APK's seed and
  the update bundle, so what is tested here is what the phone runs.
- the closed channel is a Pages project behind a worker (`channel/_worker.js`): every request
  without the app's key is a 404. `push_bundle.sh <dir>` builds, deploys, then proves the channel
  serves that exact build and refuses the keyless request (`channelcheck.cjs`).
- the update is **staged, never swapped**: the shell downloads, checks the SHA-256 from
  `bundle.json`, unpacks with every path that climbs out refused whole, and writes `next/`. The
  next open promotes it. A download can therefore never change the screen under him.
- `shelltest.mjs <app-dir>` compiles the pure shell classes (`SiteStore`, `CacheKey`, `Bundle`)
  and runs `selftest/Selftest.java` on the desktop JVM: url resolution, cache-busting queries,
  `index.html` as the root, content types, the SHA-256 value, traversal and oversized bundles.
  The gate runs it and refuses a build when any rule breaks (18 checks).
- `publish.sh` now deploys the site and then pushes the same build to the channel; both must pass
  before it reports success.

Changing any of this needs his approval and the new numbers land here in the same commit.
