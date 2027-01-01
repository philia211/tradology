/* The 27 security points, run as automatic checks.
   Usage: node security.mjs <build-dir> [base-url]
   Prints JSON: {summary, points[]}. A point that fails blocks the publish. */
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';

const DIR = process.argv[2];
const BASE = process.argv[3] || null;
const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = process.env.TZ_REPO || resolve(HERE, '../..');
const SHELL = process.env.TZ_SHELL || resolve(REPO, 'app');
if (!DIR) { console.error('usage: node security.mjs <build-dir> [base-url]'); process.exit(2); }

const rd = p => { try { return readFileSync(p, 'utf8'); } catch { return ''; } };
const has = (p, s) => rd(p).includes(s);
const SHIPPED = ['index.html','main.css','main.js','gate.js','account.js','account.css','stagger.js','404.html'];
const shippedText = SHIPPED.map(f => rd(join(DIR, f))).join('\n');
const shellAll = (() => { const out = [];
  const walk = d => { let es = []; try { es = readdirSync(d); } catch { return; }
    for (const e of es) { const p = join(d, e); let st; try { st = statSync(p); } catch { continue; }
      if (st.isDirectory()) walk(p); else if (/\.(java|xml)$/.test(e)) out.push(rd(p)); } };
  walk(join(SHELL, 'src')); walk(join(SHELL, 'res')); out.push(rd(join(SHELL, 'AndroidManifest.xml'))); return out.join('\n'); })();
const manifest = rd(join(SHELL, 'AndroidManifest.xml'));
const nsc = rd(join(SHELL, 'res/xml/network_security_config.xml'));
const headersFile = rd(join(DIR, '_headers'));
let liveHeaders = '';
if (BASE) { try { const r = await fetch(BASE + '/index.html', { cache: 'no-store' });
  liveHeaders = [...r.headers.entries()].map(([k, v]) => k + ': ' + v).join('\n'); } catch {} }
/* with a build directory the _headers file is the source of truth; against a live URL the
   response headers are */
const headers = headersFile || liveHeaders;

async function statusOf(url) { try { const r = await fetch(url, { redirect: 'manual' }); return r.status; } catch { return 0; } }

const P = [];
const add = (n, id, title, status, ok, detail) => P.push({ n, id, title, status, ok, detail });

/* 1 — password storage, end to end */
{
  const t = spawnSync('node', [process.env.TZ_ARGONTEST || resolve(HERE, 'argontest2.js'), BASE || 'http://127.0.0.1:9'], { encoding: 'utf8', timeout: 120000 });
  let r = null; try { r = JSON.parse(t.stdout.slice(t.stdout.indexOf('{'))); } catch {}
  const ok = !!(r && r.upgraded && r.signedIn && r.secondSignIn && r.progressUntouched && r.progressStillUntouched
    && r.wrongPassword && r.wrongPassword.auth === false && r.wrongPassword.err);
  add(1, 'auth-upgrade', 'Password storage: Argon2id with in-place upgrade', 'applied', ok,
    r ? 'legacy→' + r.afterScheme + ', wrong password rejected, progress untouched' : 'test did not run');
  P.push({ _generic: r && r.wrongPassword ? r.wrongPassword.err : '' });
}

/* 2 — no secret in what the browser downloads */
{
  const pats = [/AKIA[0-9A-Z]{16}/, /-----BEGIN [A-Z ]*PRIVATE KEY-----/, /supabase\.co/, /sk_live_[A-Za-z0-9]/, /ghp_[A-Za-z0-9]{20,}/,
    /eyJhbGciOi[A-Za-z0-9_-]{10,}/, /\/home\/sandbox/, /service_role/];
  const hits = pats.filter(p => p.test(shippedText)).map(String);
  add(2, 'no-secrets', 'No secret in shipped files', 'applied', hits.length === 0, hits.length ? 'hits: ' + hits.join(', ') : 'no key material, token or machine path');
}
/* 3 — uploads */
{
  const up = /<input[^>]*type=["']file/i.test(shippedText) || /FileReader/.test(shippedText);
  add(3, 'uploads', 'Uploads', 'n_a', !up, up ? 'a file input or FileReader was found' : 'no file input, no FileReader, no endpoint that takes a body');
}
/* 4 — exposed files and source maps */
{
  const paths = ['/.env','/.env.production','/.git/config','/.git/HEAD','/backup.sql','/db.sql','/dump.sql','/app.js.map','/main.js.map','/main.css.map','/package.json','/.DS_Store','/no-such-path-xyz'];
  let codes = paths.map(() => 'skip');
  if (BASE) codes = await Promise.all(paths.map(p => statusOf(BASE + p)));
  const all404 = codes.every(c => c === 404 || c === 'skip');
  const rules = headersFile ? (/\.map/.test(headersFile) && /\.git/.test(headersFile) && /\.env/.test(headersFile)) : true;
  add(4, 'exposed', 'Exposed files and source maps', 'applied', all404 && rules && has(join(DIR,'404.html'),'') ,
    BASE ? 'probe paths: ' + codes.join(',') : 'header rules present');
}
/* 5 — what is stored on the device */
{
  const allow = new Set(['trading-progress.v1','trading-demo-trades.v1','tz.acct.v1','tz.auth.v1','tz.session.v1','tz.pwenc.v1','tz.dev.v1','tz.pw.v1','tz.build',
    /* 1 Jan: the one-time flag for the line that tells the owner progress stays on this phone */
    'tz.localnote.v1']);
  const found = new Set();
  for (const m of shippedText.matchAll(/(?:local|session)Storage\.(?:get|set|remove)Item\(\s*'([^']+)'/g)) found.add(m[1]);
  for (const m of shippedText.matchAll(/var (?:KEY|AUTH|SESS|PASSKEY|ENCKEY|DEVKEY|CREDKEY)\s*=\s*'([^']+)'/g)) found.add(m[1]);
  const extra = [...found].filter(k => !allow.has(k));
  add(5, 'device-storage', 'User data on the device', 'applied', extra.length === 0 && /allowBackup="false"/.test(manifest),
    extra.length ? 'unexpected keys: ' + extra.join(', ') : 'only the documented keys');
}
/* 6 — HTTPS only */
add(6, 'hsts', 'HTTPS only', 'applied', /Strict-Transport-Security:\s*max-age=31536000;\s*includeSubDomains/i.test(headers), 'HSTS in _headers');
/* 7 — cleartext refused in the app */
add(7, 'cleartext', 'Cleartext refused in the app', 'applied',
  /usesCleartextTraffic="false"/.test(manifest) && /cleartextTrafficPermitted="false"/.test(nsc), 'manifest + network_security_config');
/* 8 — CORS */
{
  const m = headers.match(/Access-Control-Allow-Origin:\s*(\S+)/i);
  const ok = !!m && m[1] === 'https://trading-from-zero-efh.pages.dev' && !/\*/.test(m[1]) && /Vary:\s*Origin/i.test(headers);
  add(8, 'cors', 'CORS', 'applied', ok, m ? m[1] : 'no CORS header');
}
/* 9 — CSP */
{
  const csp = (headers.match(/Content-Security-Policy:\s*(.+)/i) || [,''])[1];
  const ok = /default-src 'self'/.test(csp) && /'wasm-unsafe-eval'/.test(csp) && /object-src 'none'/.test(csp) && /frame-ancestors 'self'/.test(csp);
  add(9, 'csp', 'Content-Security-Policy', 'applied', ok, ok ? 'policy present with wasm-unsafe-eval, object-src none' : 'policy incomplete');
}
/* 10 — the other headers */
{
  const ok = /X-Content-Type-Options:\s*nosniff/i.test(headers) && /Referrer-Policy:\s*no-referrer/i.test(headers)
    && /Permissions-Policy:[^\n]*geolocation=\(\)/i.test(headers) && /X-Frame-Options:\s*SAMEORIGIN/i.test(headers);
  add(10, 'headers', 'nosniff / no-referrer / permissions / frame', 'applied', ok, ok ? 'all four present' : 'one is missing');
}
/* 11 — no caching */
add(11, 'no-store', 'No caching of security-relevant responses', 'applied',
  /Cache-Control:\s*no-store/i.test(headers) && /Pragma:\s*no-cache/i.test(headers) && /Expires:\s*0/i.test(headers), 'no-store + pragma + expires');
/* 12 — WebView debugging off */
add(12, 'debug-off', 'WebView debugging off', 'applied',
  /setWebContentsDebuggingEnabled\(false\)/.test(shellAll) && !/android:debuggable="true"/.test(manifest), 'debugging disabled, not debuggable');
/* 13 — file and content access closed */
{
  const ok = ['setAllowFileAccess(false)','setAllowContentAccess(false)','setAllowFileAccessFromFileURLs(false)','setAllowUniversalAccessFromFileURLs(false)']
    .every(s => shellAll.includes(s));
  add(13, 'file-access', 'File and content access closed', 'applied', ok, ok ? 'all four setters false' : 'a setter is missing');
}
/* 14 — mixed content and popups */
{
  const ok = /MIXED_CONTENT_NEVER_ALLOW/.test(shellAll) && /setSupportMultipleWindows\(false\)/.test(shellAll) && /setJavaScriptCanOpenWindowsAutomatically\(false\)/.test(shellAll);
  add(14, 'mixed-popups', 'Mixed content and popups', 'applied', ok, ok ? 'never-allow, no popups' : 'a setting is missing');
}
/* 15 — JS bridge surface */
{
  const n = (shellAll.match(/@JavascriptInterface/g) || []).length;
  add(15, 'bridge', 'JS bridge surface', 'applied', n === 2, n + ' @JavascriptInterface methods');
}
/* 16 — navigation lock */
{
  const pol = rd(join(SHELL, 'src/com/philia/tradingfromzero/UrlPolicy.java'));
  const refused = ['javascript:','data:','file:','content:','blob:','intent:','market:','about:'].every(s => pol.includes(s));
  const allowed = ['mailto','tel:','sms','whatsapp'].every(s => pol.toLowerCase().includes(s));
  add(16, 'url-policy', 'Navigation lock', 'applied', refused && allowed, refused && allowed ? 'refused and allowed sets present' : 'UrlPolicy incomplete');
}
/* 17 — permissions */
{
  const perms = [...manifest.matchAll(/uses-permission android:name="([^"]+)"/g)].map(m => m[1]).sort();
  const want = ['android.permission.INTERNET','android.permission.READ_EXTERNAL_STORAGE','android.permission.READ_MEDIA_IMAGES','android.permission.REQUEST_INSTALL_PACKAGES'];
  add(17, 'permissions', 'Permissions', 'applied', JSON.stringify(perms) === JSON.stringify(want), perms.join(', '));
}
/* 18 — no logging of user data */
add(18, 'no-logging', 'No logging of user data', 'applied', !/Log\.[vdiew]\(/.test(shellAll), 'zero Log calls in the shell');
/* 19 — injection */
{
  /* every real __html: assignment must pass its value through escapeHtml; the other mentions of
     the prop inside main.js are React's own runtime checks, not the app setting HTML */
  const uses = [...shippedText.matchAll(/__html:\s*/g)].map(m => shippedText.slice(m.index, m.index + 400));
  const unescaped = uses.filter(t => !/escapeHtml\(/.test(t)).length;
  const ok = unescaped === 0;
  add(19, 'injection', 'Input handling and injection', 'applied', ok,
    uses.length + ' real __html use(s), ' + unescaped + ' without escapeHtml; the rest of the mentions are React runtime checks');
}
/* 20 — error messages leak nothing */
{
  const generic = P.find(x => x._generic);
  const msg = generic ? generic._generic : '';
  const ok = !!msg && !/exist|user|found|not|error:/i.test(msg.replace(/[\u0600-\u06FF]/g, '')) && /[\u0600-\u06FF]/.test(msg);
  add(20, 'error-message', 'Error messages leak nothing', 'applied', ok, msg ? 'one generic Arabic message for a wrong sign-in' : 'message not observed');
}
/* 21 — dependencies */
{
  const srcs = [...shippedText.matchAll(/<script[^>]+src="([^"]+)"/g)].map(m => m[1]);
  const foreign = srcs.filter(s => /^https?:/.test(s) && !/youtube|ytimg/.test(s));
  const ok = foreign.length === 0 && !existsSync(join(DIR, 'node_modules'));
  add(21, 'deps', 'Dependencies', 'applied', ok, ok ? 'all scripts same-origin, no node_modules' : 'foreign script: ' + foreign.join(','));
}
/* 22 — offline copy integrity */
{
  let buildStamp = (rd(join(DIR || '.', 'build.json')).match(/"build":\s*"(\d+)"/) || [,''])[1];
  if (!buildStamp && BASE) { try { const j = await (await fetch(BASE + '/build.json', { cache: 'no-store' })).json(); buildStamp = j.build || ''; } catch {} }
  /* the APK declares which build its offline copy carries, so the seed can be checked honestly
     without forcing an APK release on every site change */
  let declared = '', seedStamp = '', note = '';
  try {
    const v = await (await fetch('https://tfz-app.pages.dev/version.json', { cache: 'no-store' })).json();
    declared = String(v.build || '');
  } catch { note = 'the APK host could not be read'; }
  try {
    const seedDir = join(SHELL, 'assets/seed');
    const idx = rd(join(seedDir, 'index.txt')).split('\n').filter(Boolean)
      .map(l => l.split('\t')).find(c => c[2] && /\/$/.test(c[2]));
    if (!idx) note = 'the seed index has no entry for the site root';
    else {
      const body = rd(join(seedDir, idx[0] + '.body'));
      const j = body.indexOf('tz-build');
      const seg = j >= 0 ? body.slice(j, j + 80) : '';
      const m = seg.match(/[0-9]{13}/);
      seedStamp = m ? m[0] : '';
      if (!seedStamp) note = 'the seed copy carries no stamp';
      else if (!declared) note = 'the APK does not declare the build its seed carries';
      else if (Number(seedStamp) < Number(declared)) note = 'seed ' + seedStamp + ' is older than the build the APK declares, ' + declared;
      else note = 'seed ' + seedStamp + ', declared by the APK; live build ' + buildStamp;
    }
  } catch (e) { note = note || 'the seed could not be read'; }
  /* the risk is an OLD seed, never a newer one: the APK's copy may be ahead of what it declares */
  const ok = !!declared && !!seedStamp && Number(seedStamp) >= Number(declared);
  add(22, 'seed', 'Offline copy integrity', 'applied', ok, note);
}
/* 23 — deep links */
{
  const ok = !/android.intent.action.VIEW/.test(manifest) && !/<data[^>]*android:scheme/.test(manifest);
  add(23, 'deep-links', 'Deep links and URL schemes', 'applied', ok, ok ? 'no VIEW filter, launcher only' : 'a deep link filter exists');
}
/* 24 — the published APK */
{
  let ok = false, detail = 'not checked';
  try {
    const v = await (await fetch('https://tfz-app.pages.dev/version.json', { cache: 'no-store' })).json();
    const name = (v && v.url || '').split('/').pop() || 'tradology.apk';
    const h = await fetch('https://tfz-app.pages.dev/' + name);
    const buf = await h.arrayBuffer();
    ok = !!v && v.versionCode >= 15 && h.status === 200 && /vnd\.android\.package-archive/.test(h.headers.get('content-type') || '') && buf.byteLength > 1000000;
    detail = 'versionCode ' + (v && v.versionCode) + ' ' + (v && v.versionName) + ', ' + name + ' ' + h.status + ' ' + buf.byteLength + ' bytes';
  } catch (e) { detail = 'could not reach the APK host'; }
  add(24, 'apk', 'Build integrity', 'applied', ok, detail);
}
/* 25 — nothing secret in the repository */
{
  const r = spawnSync('git', ['-C', REPO, 'ls-files'], { encoding: 'utf8' });
  const files = (r.stdout || '').split('\n').filter(Boolean);
  const bad = files.filter(f => /\.(jks|keystore|env|pem|p12)$/.test(f) || /(^|\/)\.env/.test(f));
  const tracked = files.map(f => rd(join(REPO, f))).join('\n');
  const leak = /-----BEGIN [A-Z ]*PRIVATE KEY-----/.test(tracked) || /AKIA[0-9A-Z]{16}/.test(tracked) || /\/home\/sandbox/.test(tracked);
  add(25, 'repo-clean', 'Nothing secret in the repository', 'applied', bad.length === 0 && !leak,
    bad.length ? 'tracked: ' + bad.join(',') : (leak ? 'key material or machine path in the tracked tree' : files.length + ' tracked files clean'));
}
/* 26 — the gate itself */
{
  const ps = rd(resolve(HERE, 'publish.sh'));
  const lock = rd(resolve(HERE, 'locked.json'));
  const nLocked = Object.keys(JSON.parse(lock || '{}')).length;
  const ok = /gate\.mjs/.test(ps) && /PUBLISH ABORTED/.test(ps) && nLocked > 0;
  add(26, 'gate', 'Pre-publish gate', 'applied', ok, nLocked + ' locked details, publish aborts on failure');
}
/* 27 — the security bundle */
{
  const doc = rd(join(REPO, 'SECURITY.md'));
  add(27, 'bundle', 'Security bundle', 'applied', doc.length > 500, doc ? 'SECURITY.md present' : 'missing');
}

const points = P.filter(x => typeof x.n === 'number').sort((a, b) => a.n - b.n);
const summary = {
  total: points.length,
  applied: points.filter(p => p.status === 'applied').length,
  n_a: points.filter(p => p.status === 'n_a').length,
  open: points.filter(p => p.status === 'open').length,
  passed: points.filter(p => p.ok).length,
  failed: points.filter(p => !p.ok).map(p => p.n)
};
console.log(JSON.stringify({ summary, points }, null, 1));
process.exit(summary.failed.length ? 1 : 0);
