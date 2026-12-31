const puppeteer=require('/home/sandbox/shots/node_modules/puppeteer-core');
const crypto=require('crypto');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const BASE=process.argv[2];
const salt=crypto.randomBytes(16);
const legacy=crypto.pbkdf2Sync('tradology2026', salt, 120000, 32, 'sha256').toString('base64');
const rec={name:'عبد البارئ',user:'philia',salt:salt.toString('base64'),iter:120000,hash:legacy,photo:'',at:Date.now()};
const prog={t:{'1-0':true,'1-1':true},v:{'abc':true},d:{},b:{},n:{},dt:{'1-0':'2026-12-30'},q:{},wp:{},pos:{}};
const fill=(p,u,pw)=>p.evaluate((u,pw)=>{
  const set=(sel,val)=>{const e=document.querySelector(sel); if(e){e.value=val; e.dispatchEvent(new Event('input',{bubbles:true}));}};
  set('#tz-gate .g-user',u); set('#tz-gate .g-pass',pw); set('#tz-gate .g-pass2',pw);
  const go=document.querySelector('#tz-gate .g-go'); if(go) go.click(); return true;
},u,pw);
const openGate=async p=>{ await p.evaluate(()=>{const m=document.querySelector('.top-menu'); if(m) m.click();}); await sleep(400);
  await p.evaluate(()=>{const s=document.querySelector('.side .side-brand'); if(s) s.click();}); await sleep(700); };
(async()=>{
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],headless:'new'});
 const p=await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e).slice(0,120)));
 await p.setViewport({width:390,height:845,isMobile:true,hasTouch:true});
 await p.goto(BASE+'/index.html',{waitUntil:'domcontentloaded'}); await sleep(1200);
 await p.evaluate((rec,prog)=>{localStorage.clear();sessionStorage.clear();localStorage.setItem('tz.acct.v1',JSON.stringify(rec));localStorage.setItem('trading-progress.v1',JSON.stringify(prog));},rec,prog);
 await p.goto(BASE+'/index.html',{waitUntil:'domcontentloaded'}); await sleep(1500);
 const before=await p.evaluate(()=>({acct:JSON.parse(localStorage.getItem('tz.acct.v1')),prog:localStorage.getItem('trading-progress.v1')}));
 // 1. sign in with the legacy record
 await openGate(p); await fill(p,'philia','tradology2026');
 await sleep(3500);
 const after=await p.evaluate(()=>({acct:JSON.parse(localStorage.getItem('tz.acct.v1')),prog:localStorage.getItem('trading-progress.v1'),auth:!!localStorage.getItem('tz.auth.v1')}));
 // 2. wrong password on a fresh load
 await p.evaluate(()=>{localStorage.removeItem('tz.auth.v1');localStorage.removeItem('tz.session.v1');});
 await p.goto(BASE+'/index.html',{waitUntil:'domcontentloaded'}); await sleep(1500);
 await openGate(p); await fill(p,'philia','wrongpass'); await sleep(2000);
 const wrong=await p.evaluate(()=>{const e=document.querySelector('#tz-gate .g-err'); return {err:(e?e.textContent:'').trim().slice(0,60), auth:!!localStorage.getItem('tz.auth.v1')};});
 // 3. the same password again, now against the upgraded record
 await fill(p,'philia','tradology2026'); await sleep(3500);
 const again=await p.evaluate(()=>({auth:!!localStorage.getItem('tz.auth.v1'),prog:localStorage.getItem('trading-progress.v1'),acct:JSON.parse(localStorage.getItem('tz.acct.v1'))}));
 console.log(JSON.stringify({
  legacyScheme: before.acct.scheme||'pbkdf2(legacy)',
  afterScheme: after.acct && after.acct.scheme,
  hashPrefix: (after.acct&&after.acct.hash||'').slice(0,24),
  upgraded: (after.acct&&after.acct.scheme)==='argon2id',
  signedIn: after.auth,
  progressUntouched: after.prog===before.prog,
  wrongPassword: wrong,
  secondSignIn: again.auth,
  progressStillUntouched: again.prog===before.prog,
  errors: errs.slice(0,3)
 },null,1));
 await b.close();
})();
