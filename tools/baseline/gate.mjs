/* The publish gate.
   Usage: node gate.mjs <dir> | node gate.mjs --url <base-url>
   Measures the build with probe.js and refuses when any locked detail differs
   from locked.json. Exit 0 = clean, 1 = refused, 2 = could not run. */
import { readFileSync, existsSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { join, extname } from 'node:path';
import { spawnSync } from 'node:child_process';

const HERE = new URL('.', import.meta.url).pathname;
const LOCKED = JSON.parse(readFileSync(join(HERE, 'locked.json'), 'utf8'));
const TYPES = { '.html':'text/html; charset=utf-8', '.js':'application/javascript', '.css':'text/css',
  '.json':'application/json', '.png':'image/png', '.jpg':'image/jpeg', '.svg':'image/svg+xml',
  '.woff2':'font/woff2', '.woff':'font/woff', '.ttf':'font/ttf', '.otf':'font/otf', '.mp4':'video/mp4', '.ico':'image/x-icon' };

const arg = process.argv[2];
let base = null, server = null, dir = null;
if (arg === '--url') { base = process.argv[3]; }
else if (arg) {
  dir = arg;
  if (!existsSync(join(dir, 'index.html'))) { console.error('gate: no index.html in ' + dir); process.exit(2); }
  // the static server runs in its own process: the probe below blocks this one
  const port = 8100 + Math.floor(Math.random() * 800);
  server = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], { cwd: dir, stdio: 'ignore' });
  base = 'http://127.0.0.1:' + port;
  await new Promise(r => setTimeout(r, 1200));
} else { console.error('usage: node gate.mjs <dir> | node gate.mjs --url <base-url>'); process.exit(2); }

const run = spawnSync('node', [join(HERE, 'probe.js'), base], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
if (run.status !== 0) { console.error('gate: probe failed\n' + (run.stderr || '').slice(-2000)); process.exit(2); }
let got;
try { got = JSON.parse(run.stdout.slice(run.stdout.indexOf('{'))); }
catch { console.error('gate: could not read probe output\n' + run.stdout.slice(0, 800)); process.exit(2); }

// the 27 security points, run as checks: a failing point refuses the build too
let sec = null, secFailed = [];
{
  const r = spawnSync('node', [join(HERE, 'security.mjs'), dir, base], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: 240000 });
  try { sec = JSON.parse(r.stdout.slice(r.stdout.indexOf('{'))); } catch { sec = null; }
  if (!sec) { console.log('GATE: REFUSED — the security checks could not run'); process.exit(1); }
  secFailed = sec.points.filter(p => !p.ok);
}

/* app.refresh: the app he already has must receive the build that was just published, on every
   path the shell can take (its own fetch, a cold WebView cache, a warm one), and must never be
   served the offline seed while it has a connection. A publish that cannot be seen is refused. */
let refresh = null;
{
  const want = dir ? (readFileSync(join(dir, 'build.json'), 'utf8').match(/"build":\s*"(\d+)"/) || [,''])[1]
                   : (await (await fetch(base + '/build.json', { cache: 'no-store' })).json()).build;
  const r = spawnSync('node', [join(HERE, 'refresh.cjs'), base, want], { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024, timeout: 180000 });
  try { refresh = JSON.parse(r.stdout.slice(r.stdout.indexOf('{'))); } catch { refresh = null; }
}

/* shell: the rules the app itself runs on, compiled and run on the desktop JVM. The app now
   carries its content and serves every request from disk, so these rules decide whether he sees
   the app at all; a build that breaks them is refused like any other. */
let shell = null;
{
  const appDir = process.env.TZ_SHELL || join(HERE, '..', 'app');
  const r = spawnSync('node', [join(HERE, 'shelltest.mjs'), appDir], { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024, timeout: 180000 });
  try { shell = JSON.parse(r.stdout.slice(r.stdout.indexOf('{'))); }
  catch { shell = { ok: false, note: 'the shell selftest did not run: ' + ((r.stderr || r.stdout || '') + '').slice(0, 200) }; }
}

if (server) { try { server.kill(); } catch {} }
const diffs = [];
for (const [k, want] of Object.entries(LOCKED)) {
  const have = got[k];
  if (JSON.stringify(have) !== JSON.stringify(want)) diffs.push({ k, want, have });
}
const extra = Object.keys(got).filter(k => !(k in LOCKED));
if (secFailed.length) {
  console.log('GATE: REFUSED — ' + secFailed.length + ' security point(s) failed');
  for (const p of secFailed) console.log('  ✗ point ' + p.n + ' ' + p.id + ': ' + p.detail);
}
if (refresh && !refresh.ok) {
  console.log('GATE: REFUSED — app.refresh: ' + refresh.note);
}
if (shell && !shell.ok) {
  console.log('GATE: REFUSED — shell: ' + shell.note);
}
if (diffs.length === 0 && secFailed.length === 0 && refresh && refresh.ok && shell && shell.ok) {
  console.log('GATE: clean — ' + Object.keys(LOCKED).length + ' locked details match, ' +
    sec.summary.passed + '/' + sec.summary.total + ' security points pass, app.refresh serves ' + refresh.want + ' on every path, ' +
    (shell.skipped ? 'shell selftest skipped (' + shell.note + ')' : shell.passed + ' shell rules hold'));
  if (extra.length) console.log('       (unlocked, not checked: ' + extra.join(', ') + ')');
  process.exit(0);
}
if (diffs.length) console.log('GATE: REFUSED — ' + diffs.length + ' locked detail(s) changed');
for (const d of diffs) console.log('  ✗ ' + d.k + ': locked ' + JSON.stringify(d.want) + ' → build has ' + JSON.stringify(d.have));
process.exit(1);
