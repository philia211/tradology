/* The shell's rules, compiled and run on the desktop JVM.
   Usage: node shelltest.mjs <app-dir>      (app-dir holds src/com/philia/tradingfromzero)
   Prints one JSON object: {ok, skipped, passed, failed, note} */
import { existsSync, mkdtempSync, copyFileSync, mkdirSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const HERE = new URL('.', import.meta.url).pathname;
const APP = process.argv[2] || join(HERE, '..', '..', 'app');
const PKG = 'com/philia/tradingfromzero';

function findJavac() {
  const candidates = [];
  if (process.env.JAVA_HOME) candidates.push(join(process.env.JAVA_HOME, 'bin', 'javac'));
  candidates.push(join(process.env.HOME || '', 'jdk', 'bin', 'javac'));
  const which = spawnSync('sh', ['-c', 'command -v javac'], { encoding: 'utf8' });
  if (which.status === 0 && which.stdout.trim()) candidates.push(which.stdout.trim());
  return candidates.find(p => p && existsSync(p)) || null;
}

const javac = findJavac();
if (!javac) {
  console.log(JSON.stringify({ ok: true, skipped: true, note: 'no javac on this machine: the shell selftest did not run' }));
  process.exit(0);
}

const src = join(APP, 'src', PKG);
if (!existsSync(join(src, 'SiteStore.java'))) {
  console.log(JSON.stringify({ ok: false, skipped: false, note: 'app sources not found at ' + src }));
  process.exit(1);
}

const work = mkdtempSync(join(tmpdir(), 'tz-shell-'));
const pkg = join(work, PKG);
mkdirSync(pkg, { recursive: true });
for (const f of ['SiteStore.java', 'CacheKey.java', 'Bundle.java']) copyFileSync(join(src, f), join(pkg, f));
copyFileSync(join(HERE, 'selftest', 'Selftest.java'), join(pkg, 'Selftest.java'));

const build = spawnSync(javac, ['-encoding', 'UTF-8', '-d', join(work, 'out'),
  ...readdirSync(pkg).filter(f => f.endsWith('.java')).map(f => join(pkg, f))], { encoding: 'utf8' });
if (build.status !== 0) {
  console.log(JSON.stringify({ ok: false, skipped: false, note: 'selftest did not compile: ' + (build.stderr || '').slice(0, 400) }));
  process.exit(1);
}

const run = spawnSync(join(javac, '..', 'java'), ['-cp', join(work, 'out'), 'com.philia.tradingfromzero.Selftest',
  join(work, 'data')], { encoding: 'utf8' });
const out = (run.stdout || '') + (run.stderr || '');
const passed = (out.match(/^ok /gm) || []).length;
const failed = (out.match(/^FAIL /gm) || []).length;
const ok = run.status === 0 && /ALL PASS/.test(out);
console.log(JSON.stringify({ ok, skipped: false, passed, failed, note: ok ? 'the shell rules hold' : out.split('\n').filter(l => /FAIL/.test(l)).slice(0, 6).join(' | ') }));
process.exit(ok ? 0 : 1);
