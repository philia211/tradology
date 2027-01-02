/* Is the closed channel serving exactly the build that sits in <dir>?
   Usage: node channelcheck.cjs <dir>
   Prints {ok, build, sha, files, noKey, note}. Exit 0 only when every part matches. */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

const HOST = 'https://tzsync-90a359e7a8f8db2c.pages.dev';
const KEY = 'a5ea7068862babc2977dcbe639c8b37a';
const DIR = process.argv[2];
if (!DIR) { console.log(JSON.stringify({ ok: false, note: 'usage: channelcheck.cjs <dir>' })); process.exit(2); }

const sha256 = b => crypto.createHash('sha256').update(b).digest('hex');
const work = '/tmp/tz-channel-check';

(async () => {
  const out = { ok: false };
  try {
    const want = JSON.parse(fs.readFileSync(path.join(DIR, 'build.json'), 'utf8')).build;
    out.build = want;
    execFileSync('python3', [path.join(__dirname, 'build_bundle.py'), DIR, work], { stdio: 'ignore' });
    const localIndex = fs.readFileSync(path.join(work, 'index.txt'), 'utf8').trim().split('\n').sort().join('\n');
    out.files = localIndex.split('\n').length;

    const noKey = await fetch(HOST + '/bundle.json', { headers: { 'cache-control': 'no-store' } });
    out.noKey = noKey.status;

    const res = await fetch(HOST + '/bundle.json', { headers: { 'x-tz-key': KEY, 'cache-control': 'no-store' } });
    if (res.status !== 200) { out.note = 'bundle.json answered ' + res.status; console.log(JSON.stringify(out)); process.exit(1); }
    const meta = await res.json();
    out.served = meta.build;
    if (meta.build !== want) { out.note = 'channel serves build ' + meta.build + ', the build in the folder is ' + want; console.log(JSON.stringify(out)); process.exit(1); }
    if (!String(meta.url || '').startsWith(HOST + '/')) { out.note = 'bundle url is outside the channel'; console.log(JSON.stringify(out)); process.exit(1); }

    const zipRes = await fetch(meta.url, { headers: { 'x-tz-key': KEY } });
    const zip = Buffer.from(await zipRes.arrayBuffer());
    out.sha = sha256(zip);
    if (out.sha !== meta.sha256) { out.note = 'the zip does not match the hash in bundle.json'; console.log(JSON.stringify(out)); process.exit(1); }
    fs.writeFileSync('/tmp/tz-channel-check.zip', zip);
    fs.rmSync(work + '-unzipped', { recursive: true, force: true });
    execFileSync('unzip', ['-qq', '-o', '/tmp/tz-channel-check.zip', '-d', work + '-unzipped']);
    const remoteIndex = fs.readFileSync(path.join(work + '-unzipped', 'index.txt'), 'utf8').trim().split('\n').sort().join('\n');
    if (remoteIndex !== localIndex) { out.note = 'the served bundle holds different files than the build'; console.log(JSON.stringify(out)); process.exit(1); }

    if (out.noKey !== 404) { out.note = 'the channel answered ' + out.noKey + ' without the key, it must be 404'; console.log(JSON.stringify(out)); process.exit(1); }
    out.ok = true;
    out.note = 'the channel serves build ' + want + ' only with the app key';
    console.log(JSON.stringify(out));
    process.exit(0);
  } catch (e) {
    out.note = String(e && e.message || e).slice(0, 300);
    console.log(JSON.stringify(out));
    process.exit(1);
  }
})();
