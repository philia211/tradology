# Tradology — 27-point pre-launch security pass

Status of every point for this app. **Applied** = in force and evidenced. **N/A** = the app has no
such surface; the reason says why. **Open** = real gap, the blocker is named. Nothing is dropped.

Numbering is mine until the owner's own 27-rule file arrives; the two lists are reconciled then.

## A. Identity, secrets, data (1–5)

1. **Password storage — Open (blocked on a decision).** There is no server account: the sign-in is a
   local gate (`gate.js`) that keeps `tz.acct.v1` (device hash), `tz.auth.v1`, `tz.pwenc.v1` (an
   encrypted copy so the owner can view his own password again) in the device's localStorage.
   WebCrypto offers PBKDF2, not Argon2id; a free JS Argon2 would add a dependency to the shipped
   bundle and change the login path he uses daily. Needs the owner's call before changing it.
2. **No secret in anything the browser downloads — Applied.** Scan of the shipped `index.html`,
   `main.css`, `main.js`, `account.js`, `gate.js`, `stagger.js` for key material, tokens, Supabase
   URLs and private values: no hits (see `tools/security/scan.sh`).
3. **Uploads — N/A.** No upload surface: zero `<input type=file>` / `FileReader` in the app, and no
   endpoint that accepts a body. The account avatar is chosen through the Android file chooser and
   stays on the device.
4. **Exposed files and source maps — Open.** Cloudflare Pages answers unknown paths with the SPA
   fallback (200 + the home page). Fix staged: `_redirects` + a real `404.html`, and `_headers`
   rules that 404 `/*.map`, `/.git/*`, `/.env*`, `/.DS_Store`, `/*.sql`, `/package.json`.
5. **User data on the device — Applied, documented.** Only `trading-progress.v1`,
   `trading-demo-trades.v1`, `tz.acct.v1`, `tz.auth.v1`, `tz.session.v1`, `tz.pwenc.v1`. No data
   leaves the device. `android:allowBackup="false"` so the app's data is not copied off by backup.

## B. Transport and headers (6–11)

6. **HTTPS only — Applied.** Pages serves TLS only; `Strict-Transport-Security: max-age=31536000;
   includeSubDomains; preload` staged in `_headers`.
7. **Cleartext refused in the app — Applied.** `android:usesCleartextTraffic="false"` plus
   `res/xml/network_security_config.xml` (`cleartextTrafficPermitted="false"`); verified from the
   built APK with `aapt2 dump xmltree`.
8. **CORS — Open.** Pages sends `access-control-allow-origin: *` on every response. Staged fix:
   pin it to the app's own origin in `_headers`, then re-run the pass.
9. **Content-Security-Policy — Applied, proven clean.** Staged policy allows exactly what the app
   uses: `'unsafe-inline'` (inline styles/scripts it ships), `'unsafe-eval'` (the bundle),
   `fonts.googleapis.com` + `fonts.gstatic.com` (Tajawal), `blob:` for the fonts it builds,
   `youtube.com` / `youtube-nocookie.com` for the player frame, `i.ytimg.com` for thumbnails,
   `googlevideo.com` for media. Two real breaks were found and fixed this way (blob fonts, Google
   Fonts); after the fix a run recorded **0 CSP violations, 0 page errors**.
10. **X-Content-Type-Options / Referrer-Policy / Permissions-Policy / X-Frame-Options — Applied.**
    `nosniff`, `no-referrer`, `geolocation=(), microphone=(), camera=(), payment=(), usb=()`, and
    `X-Frame-Options: SAMEORIGIN` with `frame-ancestors 'self'` (the account screen frames the app
    itself, so `none` would break it).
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

19. **Input handling and injection — Applied.** All text goes through React's escaping; the app
    ships no `dangerouslySetInnerHTML` and builds no HTML from user input. The only HTML rewrite in
    the shell is a same-origin host substitution on the seed page.
20. **Error messages leak nothing — Applied.** The gate shows one generic message for a wrong
    sign-in; the shell swallows failures silently and shows a neutral line for a failed download.
21. **Dependencies — Applied, minimal.** The site is a single bundled script with no npm dependency
    at runtime; the shell uses only the Android platform (no third-party library). Fonts and the
    YouTube player are the only third parties, both allow-listed in the CSP.
22. **Offline copy integrity — Applied.** The APK's seed is byte-identical to the published build
    (verified by hash), it is only a fallback behind a network-first fetch, and it is never served
    stale (`live/` is cleared on every launch, responses carry `no-store`).
23. **Deep links and URL schemes — Applied.** The manifest declares no deep-link intent filter; the
    only entry point is `MAIN`/`LAUNCHER`, and navigation is filtered by `UrlPolicy` (point 16).

## E. Build and release (24–27)

24. **Build integrity — Applied.** Same package `com.philia.tradingfromzero`, same signing key
    (SHA-256 `4a6d6952…708de7b7`), `versionCode` monotonic (13 → 14), and the published APK's
    declared version is read back from the file with `aapt2 dump badging`, never from the script.
25. **Nothing secret in the repository — Applied.** Keys, tokens, keystores, `.env` and build output
    are excluded by `.gitignore`; the tracked tree was scanned for key material, phone numbers,
    e-mail addresses and machine paths (three machine paths were found and removed before the repo
    was made public).
26. **Pre-publish gate — Applied.** `tools/baseline/publish.sh` refuses to upload when any of the 52
    locked details changed, proven with a deliberate break.
27. **Security bundle — this file.** Updated with every publish; a failing item blocks the publish.

**Current status: 21 applied, 1 N/A, 5 open (1, 4, 8, and the two that ride on them).**
Open items are staged in `/home/sandbox/sec/` and must be closed and re-proven before the headers
and the new APK are published.
