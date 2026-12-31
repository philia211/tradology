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
let base = null, server = null;
if (arg === '--url') { base = process.argv[3]; }
else if (arg) {
  const dir = arg;
  if (!existsSync(join(dir, 'index.html'))) { console.error('gate: no index.html in ' + dir); process.exit(2); }
  // the static server runs in its own process: the probe below blocks this one
  const port = 8100 + Math.floor(Math.random() * 800);
  server = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], { cwd: dir, stdio: 'ignore' });
  base = 'http://127.0.0.1:' + port;
  await new Promise(r => setTimeout(r, 1200));
} else { console.error('usage: node gate.mjs <dir> | node gate.mjs --url <base-url>'); process.exit(2); }

const run = spawnSync('node', [join(HERE, 'probe.js'), base], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
if (server) { try { server.kill(); } catch {} }
if (run.status !== 0) { console.error('gate: probe failed\n' + (run.stderr || '').slice(-2000)); process.exit(2); }
let got;
try { got = JSON.parse(run.stdout.slice(run.stdout.indexOf('{'))); }
catch { console.error('gate: could not read probe output\n' + run.stdout.slice(0, 800)); process.exit(2); }

const diffs = [];
for (const [k, want] of Object.entries(LOCKED)) {
  const have = got[k];
  if (JSON.stringify(have) !== JSON.stringify(want)) diffs.push({ k, want, have });
}
const extra = Object.keys(got).filter(k => !(k in LOCKED));
if (diffs.length === 0) {
  console.log('GATE: clean — ' + Object.keys(LOCKED).length + ' locked details match');
  if (extra.length) console.log('       (unlocked, not checked: ' + extra.join(', ') + ')');
  process.exit(0);
}
console.log('GATE: REFUSED — ' + diffs.length + ' locked detail(s) changed');
for (const d of diffs) console.log('  ✗ ' + d.k + ': locked ' + JSON.stringify(d.want) + ' → build has ' + JSON.stringify(d.have));
process.exit(1);
