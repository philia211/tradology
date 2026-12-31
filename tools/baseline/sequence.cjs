/* app.sequence — the real sequence, run end to end: a stale page is already in memory, a new
   build is published, and the page must show the new build on its own without a reinstall.
   Usage: node sequence.cjs <site-dir> [port] */
const puppeteer = require(process.env.TZ_PP || 'puppeteer-core');
const { spawn, execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const sleep = ms => new Promise(r => setTimeout(r, ms));

const SRC = process.argv[2];
const PORT = process.argv[3] || '8841';
const DIR = '/tmp/tz-seq-site';
const OLD = '1111111111111', NEW = '2222222222222';

function stamp(html, v) { return html.replace(/(<meta name="tz-build" content=")[^"]*(")/, '$1' + v + '$2'); }

(async () => {
  fs.rmSync(DIR, { recursive: true, force: true });
  execSync(`cp -a ${SRC} ${DIR}`);
  const raw = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8');
  fs.writeFileSync(path.join(DIR, 'index.html'), stamp(raw, OLD));
  fs.writeFileSync(path.join(DIR, 'build.json'), JSON.stringify({ build: OLD }));

  const srv = spawn('python3', ['-m', 'http.server', PORT, '--bind', '127.0.0.1'], { cwd: DIR, stdio: 'ignore' });
  await sleep(900);
  const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-dev-shm-usage'], headless: 'new' });
  const p = await browser.newPage();
  await p.setViewport({ width: 390, height: 845, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const out = {};
  try {
    await p.goto(`http://127.0.0.1:${PORT}/index.html`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await sleep(1200);
    out.loadedStamp = await p.evaluate(() => { const m = document.querySelector('meta[name=tz-build]'); return m ? m.content : null; });
    // the new build is published while this page sits in memory
    fs.writeFileSync(path.join(DIR, 'index.html'), stamp(raw, NEW));
    fs.writeFileSync(path.join(DIR, 'build.json'), JSON.stringify({ build: NEW }));
    await p.evaluate(() => { window.__alive = 'yes'; });
    await p.touchscreen.tap(195, 700);            /* his first touch after the publish */
    const t0 = Date.now();
    let seen = null;
    for (let i = 0; i < 40; i++) {
      await sleep(250);
      seen = await p.evaluate(() => { const m = document.querySelector('meta[name=tz-build]'); return m ? m.content : null; });
      if (seen === NEW) break;
    }
    out.shownStamp = seen;
    out.secondsToUpdate = Math.round((Date.now() - t0) / 100) / 10;
    out.reloaded = await p.evaluate(() => window.__alive !== 'yes');
    out.ok = out.loadedStamp === OLD && out.shownStamp === NEW && out.reloaded;
  } catch (e) {
    out.error = String(e).slice(0, 200);
    out.ok = false;
  } finally {
    await browser.close();
    srv.kill('SIGKILL');
  }
  console.log(JSON.stringify(out, null, 1));
  process.exit(out.ok ? 0 : 1);
})();
