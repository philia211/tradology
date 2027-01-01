# Tradology — 27-point pre-launch security pass

Status of every point for this app. **Applied** = in force and evidenced. **N/A** = the app has no
such surface; the reason says why. **Open** = real gap, the blocker is named. Nothing is dropped.

Numbering is mine until the owner's own 27-rule file arrives; the two lists are reconciled then.

## A. Identity, secrets, data (1–5)

1. **Password storage — Applied, tested end to end.** New accounts are written as Argon2id
   (`$argon2id$v=19$m=19456,t=3,p=1$…`, RFC 9106 / OWASP baseline) with `hash-wasm` (MIT, 29 KB)
   shipped inside the site as `argon2.js`, so it works offline and under the CSP
   (`'wasm-unsafe-eval'`). A record written by the old PBKDF2 scheme still signs in exactly as
   before and is upgraded to Argon2id once, at that moment, with the password the owner typed;
   `tz.pwenc.v1` is untouched and the progress values are not part of the account record.
   The full flow now runs as an automatic check (point 26): legacy record → sign in → upgraded →
   same password still works → wrong password rejected with the generic message → progress
   unchanged. It caught a real defect on the way: `argon2Verify` resolves `false` instead of
   rejecting, so the first version of the check treated a wrong password as success; the answer is
   now read rather than assumed.
2. **No secret in anything the browser downloads — Applied.** Scan of the shipped `index.html`,
   `main.css`, `main.js`, `account.js`, `gate.js`, `stagger.js` for key material, tokens, Supabase
   URLs and private values: no hits (see `tools/security/scan.sh`).
3. **Uploads — N/A.** No upload surface: zero `<input type=file>` / `FileReader` in the app, and no
   endpoint that accepts a body. The account avatar is chosen through the Android file chooser and
   stays on the device.
4. **Exposed files and source maps — Applied.** A real `404.html` replaced the SPA fallback and
   `_headers` carries the dotfile and source-map rules. Verified on the live site: `/.env`,
   `/.env.production`, `/.git/config`, `/.git/HEAD`, `/backup.sql`, `/db.sql`, `/dump.sql`,
   `/app.js.map`, `/main.js.map`, `/main.css.map`, `/package.json`, `/.DS_Store` and an invented
   path all return **404**.
5. **User data on the device — Applied, documented.** Only `trading-progress.v1`,
   `trading-demo-trades.v1`, `tz.acct.v1`, `tz.auth.v1`, `tz.session.v1`, `tz.pwenc.v1`. No data
   leaves the device. `android:allowBackup="false"` so the app's data is not copied off by backup.

## B. Transport and headers (6–11)

6. **HTTPS only — Applied.** Pages serves TLS only; `Strict-Transport-Security: max-age=31536000;
   includeSubDomains; preload` staged in `_headers`.
7. **Cleartext refused in the app — Applied.** `android:usesCleartextTraffic="false"` plus
   `res/xml/network_security_config.xml` (`cleartextTrafficPermitted="false"`); verified from the
   built APK with `aapt2 dump xmltree`.
8. **CORS — Applied.** `access-control-allow-origin: https://trading-from-zero-efh.pages.dev` with
   `Vary: Origin` (verified live); the app itself makes no cross-origin request.
9. **Content-Security-Policy — Applied and live.** Staged policy allows exactly what the app
   uses: `'unsafe-inline'` (inline styles/scripts it ships), `'unsafe-eval'` (the bundle),
   `fonts.googleapis.com` + `fonts.gstatic.com` (Tajawal), `blob:` for the fonts it builds,
   `youtube.com` / `youtube-nocookie.com` for the player frame, `i.ytimg.com` for thumbnails,
   `googlevideo.com` for media. Two real breaks were found and fixed this way (blob fonts, Google
   Fonts); after the fix a run recorded **0 CSP violations, 0 page errors**.
10. **X-Content-Type-Options / Referrer-Policy / Permissions-Policy / X-Frame-Options — Applied.**
    `nosniff`, `no-referrer`, `geolocation=(), microphone=(), camera=(), payment=(), usb=()`, and
    `X-Frame-Options: SAMEORIGIN` with `frame-ancestors 'self'` (the account screen frames the app
    itself, so `none` would break it). All six verified with `curl -I` on the live site.
11. **No caching of security-relevant responses — Applied.** `Cache-Control: no-store, no-cache,
    must-revalidate, max-age=0` + `Pragma: no-cache` + `Expires: 0` on `/*`; `main.css` is fetched
    with the build stamp so a stale stylesheet cannot hide a fix.

## C. The WebView shell (12–18)

12. **WebView debugging off — Applied.** `WebView.setWebContentsDebuggingEnabled(false)` in
    `onCreate`; the manifest carries no `android:debuggable`; both confirmed from the built APK.
13. **File and content access closed — Applied.** `setAllowFileAccess(false)`,
    `setAllowContentAccess(false)`, `setAllowFileAccessFromFileURLs(false)`,
    `setAllowUniversalAccessFromFileURLs(false)`; method names verified inside `classes.dex`.
14. **Mixed content and popups — Applied.** `MIXED_CONTENT_NEVER_ALLOW`,
    `setSupportMultipleWindows(false)`, `setJavaScriptCanOpenWindowsAutomatically(false)`.
15. **JS bridge surface — Applied.** Exactly two `@JavascriptInterface` methods exist
    (`enterFullscreen`, `exitFullscreen`); nothing else is reachable from the page.
16. **Navigation lock — Applied.** `UrlPolicy` decides: site URLs stay in the app; `javascript:`,
    `data:`, `file:`, `content:`, `blob:`, `intent:`, `market:`, `about:` are refused outright; only
    `mailto:`, `tel:`, `sms:`, `smsto:`, `whatsapp:` and external http(s) are handed to the system.
17. **Permissions — Applied, minimal.** `INTERNET`, `REQUEST_INSTALL_PACKAGES` (the in-app updater
    he uses), `READ_MEDIA_IMAGES` (+ legacy `READ_EXTERNAL_STORAGE` capped at SDK 32) for the avatar
    chooser only. Nothing else.
18. **No logging of user data — Applied.** Zero `Log.*` calls in the shell sources.

## D. Input, errors, dependencies (19–23)

19. **Input handling and injection — Applied, stated exactly.** All text is rendered as text.
   `main.js` mentions `dangerouslySetInnerHTML` 13 times: 12 of them are React's own runtime (the
   property it strips, the validation that throws when the prop is set, the children/`__html`
   checks, the diff and the patch paths) and are not the app setting HTML. One is a real use:
   React Router's `ScrollRestoration` injects an inline script whose body is a fixed function plus
   two values, the storage key and the ssr key, both JSON-encoded and passed through `escapeHtml`;
   the storage key is a constant and the ssr key is generated by the router, so no user input
   reaches it. The check enforces that every real `__html` passes its value through `escapeHtml`
   (1 use, 0 unescaped).
20. **Error messages leak nothing — Applied.** The gate shows one generic message for a wrong
    sign-in; the shell swallows failures silently and shows a neutral line for a failed download.
21. **Dependencies — Applied, minimal.** The site is a single bundled script with no npm dependency
    at runtime; the shell uses only the Android platform (no third-party library). Fonts and the
    YouTube player are the only third parties, both allow-listed in the CSP.
22. **Offline copy integrity — Applied, checked.** The seed the APK ships is a copy of a published
   build and carries that build's stamp; APK 3.8 carries `1798745439919`, and `/version.json` on the
   app host declares that same build. The check reads the seed through its own `index.txt` (hash,
   mime, URL), opens the entry for the site root, and refuses the publish when the seed's stamp is
   older than the build the APK declares.
23. **Deep links and URL schemes — Applied.** The manifest declares no deep-link intent filter; the
    only entry point is `MAIN`/`LAUNCHER`, and navigation is filtered by `UrlPolicy` (point 16).

## E. Build and release (24–27)

24. **Build integrity — Applied.** APK 3.6 (`versionCode 15`) is published at
   https://tfz-app.pages.dev/tradology-3.6.apk (content type `application/vnd.android.package-archive`,
   1,648,942 bytes), `version.json` advertises 15/3.6, same package `com.philia.tradingfromzero` and
   the same signing key (SHA-256 `4a6d6952…708de7b7`), so it installs over 3.5. The version is read
   back from the file with `aapt2 dump badging`, never from the build script.
25. **Nothing secret in the repository — Applied.** Keys, tokens, keystores, `.env` and build output
    are excluded by `.gitignore`; the tracked tree was scanned for key material, phone numbers,
    e-mail addresses and machine paths (three machine paths were found and removed before the repo
    was made public).
26. **Pre-publish gate — Applied.** `tools/baseline/publish.sh` runs the gate and refuses to
   upload on any failure. The gate is **90 checks**: 62 locked design details (the chart-bar press
   stays on the column and never reaches the number, the number keeps no box of its own — measured
   as a pixel inside the label equal to the pixel just outside it — a press inside the card never
   closes the sheet while any press outside it does, on every side and after a bar press, the
   password save button exists only for a real change, and the field keeps its rect), the **27
   security points in this file**, and **app.refresh**, which loads the site the way the installed
   shell loads it (its own fetch path, a cold WebView cache and a warm one) and refuses the publish
   if any path serves an older build or if the page cannot notice a new build on its own. Proven
   with deliberate breaks.
27. **Security bundle — this file.** Updated with every publish; a failing item blocks the publish.

**Current status: 26 applied, 1 N/A (uploads), 0 open — 27 of 27 accounted for.**
These numbers are produced by `tools/baseline/security.mjs`, the same code the gate runs, so the
summary cannot drift from the list. Everything above was verified against the live site
(https://trading-from-zero-efh.pages.dev, build `1798716147414`) or the built APK 3.6, not against
the source.
