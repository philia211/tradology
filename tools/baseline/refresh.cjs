/* app.refresh — will the app he already has actually see this build?
   Loads the entry URL the APK opens the way the shell loads it: the shell's own fetch path (its
   HttpURLConnection user agent, identity encoding, redirects followed), then a WebView with a cold
   cache and with a warm one. Every path must serve the build id that was just published. The
   offline seed is allowed only with no connection, so an online fetch that returns another build
   id fails the check and names the path. It also asserts the page can notice a new build on its
   own while the app stays open.
   Usage: node refresh.cjs <base-url> <published-build-id> */
const puppeteer = require(process.env.TZ_PP || 'puppeteer-core');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const BASE = process.argv[2];
const WANT = process.argv[3];
const SHELL_UA = 'Dalvik/2.1.0 (Linux; U; Android 13; SM-A536B Build/TP1A.220624.014)';
const stampOf = html => { const i = html.indexOf('tz-build'); const m = i >= 0 ? html.slice(i, i + 80).match(/[0-9]{13}/) : null; return m ? m[0] : null; };

(async () => {
  const paths = [];
  try {
    const r = await fetch(BASE + '/', { headers: { 'User-Agent': SHELL_UA, 'Accept-Encoding': 'identity' }, redirect: 'follow', cache: 'no-store' });
    paths.push({ path: 'shell fetch', status: r.status, build: stampOf(await r.text()) });
  } catch (e) { paths.push({ path: 'shell fetch', status: 0, build: null, error: String(e).slice(0, 80) }); }

  let browser, ctx;
  try {
    browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-dev-shm-usage'], headless: 'new' });
    ctx = await browser.createBrowserContext();
    for (const mode of ['cold', 'warm']) {
      const page = await ctx.newPage();
      await page.setCacheEnabled(mode === 'warm');
      await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 60000 });
      await sleep(600);
      const got = await page.evaluate(() => { const m = document.querySelector('meta[name=tz-build]'); return m ? m.content : null; });
      paths.push({ path: 'webview ' + mode, status: 200, build: got });
      await page.close();
    }
  } catch (e) {
    paths.push({ path: 'webview', status: 0, build: null, error: String(e).slice(0, 80) });
  } finally { if (browser) await browser.close(); }

  let periodic = false;
  try { const r = await fetch(BASE + '/', { cache: 'no-store' }); periodic = (await r.text()).includes('setInterval(checkSoon'); } catch {}

  const bad = paths.filter(p => p.build !== WANT);
  const ok = !!WANT && bad.length === 0 && periodic;
  const note = !periodic ? 'the page cannot notice a new build on its own'
    : (bad.length ? 'an old build was served on: ' + bad.map(b => b.path + (b.build ? ' (' + b.build + ')' : '')).join(', ') : 'every path served ' + WANT);
  console.log(JSON.stringify({ ok, want: WANT, paths, periodic, note }, null, 1));
  process.exit(ok ? 0 : 1);
})();
