/* measures the locked details of the app; prints one flat JSON object */
const puppeteer=require('/home/sandbox/shots/node_modules/puppeteer-core');
const sharp=require('/home/sandbox/shots/node_modules/sharp');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const waitFor=async(p,sel,ms=4000)=>{const t=Date.now();while(Date.now()-t<ms){const ok=await p.evaluate(s=>!!document.querySelector(s),sel);if(ok)return true;await sleep(150);}return false;};
const T0=Date.now(); const log=m=>console.error(((Date.now()-T0)/1000).toFixed(1)+'s '+m);
const BASE=process.argv[2];
if(!BASE){console.error('usage: node probe.js <base-url>');process.exit(2);}
 log('launch');
(async()=>{
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],headless:'new'});
 const p=await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e)));
 await p.setViewport({width:390,height:845,deviceScaleFactor:2,isMobile:true,hasTouch:true});
 await p.goto(BASE+'/index.html?v='+Date.now(),{waitUntil:'networkidle0',timeout:120000}); await sleep(700);
 log('loaded');
 await p.evaluate(()=>{localStorage.clear();sessionStorage.clear();});
 await p.goto(BASE+'/index.html?v='+Date.now(),{waitUntil:'networkidle0',timeout:120000}); await sleep(700);
 await p.evaluate(()=>{const m=document.querySelector('.top-menu');if(m)m.click();}); await sleep(400);
 await p.evaluate(()=>{const s=document.querySelector('.side .side-brand');if(s)s.click();}); await sleep(600);
 for(const [s,v] of [['#tz-gate .g-name','عبد البارئ'],['#tz-gate .g-user','philia'],['#tz-gate .g-pass','tradology2026'],['#tz-gate .g-pass2','tradology2026']]) await p.type(s,v,{delay:1});
 const nav=p.waitForNavigation({waitUntil:'domcontentloaded',timeout:60000}); await p.click('#tz-gate .g-go'); await nav; await sleep(2000);
 log('signed-up');
 const seed={t:{'1-0':true,'1-1':true,'1-2':true,'1-3':true,'2-0':true,'2-1':true,'3-0':true,'4-0':true,'4-1':true},v:{},d:{},b:{},n:{},dt:{'1-0':'2026-12-28','1-1':'2026-12-29','1-2':'2026-12-30','2-0':'2026-12-31','3-0':'2026-12-31'},q:{},wp:{},pos:{}};
 await p.evaluate(s=>{localStorage.setItem('trading-progress.v1', JSON.stringify(s));},seed);
 await p.goto(BASE+'/index.html?v='+Date.now(),{waitUntil:'networkidle0',timeout:120000}); await sleep(1400);
 log('progress');
 await p.evaluate(()=>{location.hash='#/progress';}); await sleep(1800);
 const out={};
 Object.assign(out, await p.evaluate(()=>{const cs=e=>e?getComputedStyle(e):null;const g=(s,f)=>{const e=document.querySelector(s);return e?f(cs(e),e):null;};
   return {'page.htmlBg':cs(document.documentElement).backgroundColor,
     'page.bodyBg':cs(document.body).backgroundColor,
     'hero.bg':g('.DB-hero',c=>c.backgroundColor),
     'hero.radius':g('.DB-hero',c=>c.borderTopLeftRadius),
     'card.bg':g('.DB-card',c=>c.backgroundColor),
     'card.radius':g('.DB-card',c=>c.borderTopLeftRadius),
     'actrow.radius':g('.DB-prow',c=>c.borderTopLeftRadius),
     'actrow.bg':g('.DB-prow',c=>c.backgroundColor),
     'actrow.padding':g('.DB-prow',c=>c.padding),
     'actname.ws':g('.DB-pname',c=>c.whiteSpace),
     'stagger.count':document.querySelectorAll('.tz-stag').length};}));
 log('sheet-open');
 await p.evaluate(()=>{const h=document.querySelector('.DB-hero'); if(h) h.click();}); await sleep(900);
 Object.assign(out, await p.evaluate(()=>{const cs=e=>getComputedStyle(e);const q=s=>document.querySelector(s);
   return {'modal.bg':cs(q('.DB-modal')).backgroundColor,
     'modal.anim':cs(q('.DB-modal')).animationName,
     'sheet.bg':cs(q('.DB-sheet')).backgroundColor,
     'sheet.radius':cs(q('.DB-sheet')).borderTopLeftRadius,
     'sheet.anim':cs(q('.DB-sheet')).animationName,
     'track.bg':cs(q('.DB-track')).backgroundColor,
     'track.radius':cs(q('.DB-track')).borderTopLeftRadius,
     'fill.bg':cs(q('.DB-track i')).backgroundColor};}));
 // the label of a chart bar must not change paint or geometry while the bar is pressed,
 // and no ancestor between it and .DB-bars may gain a background
 const labInfo=()=>p.evaluate(()=>{const b=document.querySelectorAll('.DB-bar')[3];const l=b.querySelector('.DB-blab');
   const c=getComputedStyle(l); const r=l.getBoundingClientRect();
   const chain=[]; let n=b;
   while(n && !n.classList.contains('DB-bars')){ const cc=getComputedStyle(n); chain.push((n.className||n.tagName)+':'+cc.backgroundColor+'/'+cc.borderTopColor+'/'+cc.boxShadow.slice(0,12)); n=n.parentElement; }
   return {bg:c.backgroundColor, color:c.color, border:c.borderTopWidth+' '+c.borderTopColor, shadow:c.boxShadow, transform:c.transform,
     rect:[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)], chain:chain.join('|')};});
 log('labels');
 const labIdle=await labInfo();
 const pos=await p.evaluate(()=>{const r=document.querySelectorAll('.DB-bar')[3].getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height*0.7};});
 await p.mouse.move(pos.x,pos.y); await p.mouse.down(); await sleep(240);
 Object.assign(out, await p.evaluate(()=>{const c=getComputedStyle(document.querySelectorAll('.DB-bar')[3]);
   return {'bar.press.bg':c.backgroundColor,'bar.press.transform':c.transform,'bar.press.filter':c.filter};}));
 const labPressed=await labInfo();
 // the number must keep no box of its own: the pixel just inside its edge and the pixel just
 // outside it on the same row are identical, so no patch can be seen against the card
 log('pixel');
 let labelPixel;
 try {
   const DPR=2;
   const box=await p.evaluate(()=>{const l=document.querySelectorAll('.DB-bar')[3].querySelector('.DB-blab');
     const r=l.getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height};});
   const clip={x:Math.max(0,Math.round(box.x)-8), y:Math.max(0,Math.round(box.y)-4),
     width:Math.round(box.w)+16, height:Math.round(box.h)+8};
   const buf=await p.screenshot({clip,type:'png'});
   const raw=await sharp(buf).raw().toBuffer({resolveWithObject:true});
   const at=(cx,cy)=>{const X=Math.round((cx-clip.x)*DPR),Y=Math.round((cy-clip.y)*DPR);
     const i=(Y*raw.info.width+X)*raw.info.channels;return [raw.data[i],raw.data[i+1],raw.data[i+2]];};
   const inside=at(box.x+1.5, box.y+box.h/2), outside=at(box.x-6, box.y+box.h/2);
   labelPixel={inside:inside, outside:outside, equal:inside.join()===outside.join()};
 } catch(e) { labelPixel={error:String(e).slice(0,90), equal:false}; }
 out['bar.label.pixel']=JSON.stringify(labelPixel);
 out['bar.label.idle']=JSON.stringify(labIdle);
 out['bar.label.pressed']=JSON.stringify(labPressed);
 await p.mouse.up(); await sleep(300);
 // a press inside the card is not a close: the title, the empty space beside the bars, the gap
 // between bars and the strip under the bars all leave the sheet open (owner, 31 Dec)
 const sheetBox = await p.evaluate(()=>{const s=document.querySelector('.DB-modal .DB-sheet'); if(!s) return null;
   const r=s.getBoundingClientRect(); const b=document.querySelector('.DB-modal .DB-bars');
   const br=b?b.getBoundingClientRect():null;
   return {x:r.x,y:r.y,w:r.width,h:r.height,bars:br?{x:br.x,y:br.y,w:br.width,h:br.height}:null};});
 let insideStays = false;
 if (sheetBox) {
   const pts = [
     [sheetBox.x + sheetBox.w/2, sheetBox.y + 16],
     [sheetBox.x + sheetBox.w - 12, sheetBox.y + sheetBox.h*0.45],
     [sheetBox.x + sheetBox.w/2, sheetBox.y + sheetBox.h - 10]
   ];
   if (sheetBox.bars) pts.push([sheetBox.bars.x + sheetBox.bars.w/2, sheetBox.bars.y + sheetBox.bars.h*0.92]);
   let all = true;
   for (const [x,y] of pts) {
     await p.touchscreen.tap(x,y); await sleep(650);
     const still = await p.evaluate(()=>!!document.querySelector('.DB-modal'));
     if (!still) { all = false;
       await p.evaluate(()=>{const h=document.querySelector('.DB-hero'); if(h) h.click();}); await sleep(900); }
   }
   insideStays = all;
 }
 out['close.byCardInside'] = insideStays;
 // close paths: the X and the backdrop, each must close with the sheet's own motion
 await p.evaluate(()=>{const x=document.querySelector('.DB-x'); if(x) x.click();}); await sleep(600);
 const closeByX = !(await p.evaluate(()=>!!document.querySelector('.DB-modal')));
 await p.evaluate(()=>{const h=document.querySelector('.DB-hero'); if(h) h.click();}); await sleep(900);
 const geo=await p.evaluate(()=>{const s=document.querySelector('.DB-sheet').getBoundingClientRect();return {top:s.top};});
 await p.mouse.click(195, Math.max(20, geo.top-60)); await sleep(700);
 const closeByBackdrop = !(await p.evaluate(()=>!!document.querySelector('.DB-modal')));
 out['close.byX']=closeByX; out['close.byBackdrop']=closeByBackdrop;
 await p.evaluate(()=>{const m=document.querySelector('.top-menu');if(m)m.click();}); await sleep(500);
 await p.evaluate(()=>{const s=document.querySelector('.side .side-brand'); if(s) s.click();});
 await waitFor(p,'.tz-pc-photo.tz-pc-av',5000); await sleep(400);
 Object.assign(out, await p.evaluate(()=>{const cs=e=>e?getComputedStyle(e):null;const e=document.querySelector('.tz-pc-photo.tz-pc-av');
   return {'avatar.radius':e?cs(e).borderTopLeftRadius:null,'avatar.bg':e?cs(e).backgroundColor:null,'avatar.size':e?Math.round(e.getBoundingClientRect().width):null};}));
 const avPos=await p.evaluate(()=>{const e=document.querySelector('.tz-pc-photo.tz-pc-av'); if(!e) return null; const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2};});
 if(avPos){ await p.mouse.move(avPos.x,avPos.y); await p.mouse.down(); await sleep(240);
   Object.assign(out, await p.evaluate(()=>{const c=getComputedStyle(document.querySelector('.tz-pc-photo.tz-pc-av'));return {'avatar.press.bg':c.backgroundColor,'avatar.press.radius':c.borderTopLeftRadius};}));
   await p.mouse.up(); await sleep(250); }
 // the rest of the screens: first surface of each route, and its list length
 log('routes');
 const routes=[['#/dashboard','dash','.DB-hero,.card'],['#/courses','courses','.D1-row,.ls-row,.card'],['#/glossary','glossary','.G6-list li,.card'],['#/brokers','brokers','.card,.scard'],['#/tools','tools','.tool,.card']];
 for(const [h,k,sel] of routes){
   await p.evaluate(h=>{location.hash=h;},h); await sleep(1600);
   Object.assign(out, await p.evaluate((k,sel)=>{const cs=e=>e?getComputedStyle(e):null;
     const e=document.querySelector(sel); const o={};
     o[k+'.surface']=e?[cs(e).backgroundColor,cs(e).borderTopLeftRadius]:null;
     o[k+'.rows']=document.querySelectorAll(sel).length;
     o[k+'.err']=document.querySelectorAll('.err,.error-boundary').length;
     return o;},k,sel));
 }
 await p.evaluate(()=>{location.hash='#/step/2/lesson/1';}); await sleep(2200);
 if(!(await waitFor(p,'.v-acts .tick',2500))){
   await p.evaluate(()=>{const r=document.querySelector('.T1-row,.D1-row,.ls-row'); if(r) r.click();}); await sleep(1200);
   await waitFor(p,'.v-acts .tick',2500);
 }
 Object.assign(out, await p.evaluate(()=>{const cs=e=>getComputedStyle(e);const t=document.querySelector('.tick'), s2=document.querySelector('.tick.bm');
   const box=e=>{if(!e) return null; const r=e.getBoundingClientRect(); return [Math.round(r.width),Math.round(r.height),cs(e).borderTopLeftRadius];};
   const scan=(ch)=>[...document.querySelectorAll('button,span,i,b')].filter(e=>e.children.length===0&&e.textContent.trim()===ch);
   const tk=scan('\u2713'), st=scan('\u2606').concat(scan('\u2605'));
   return {'tick.count':tk.length,'star.count':st.length,'vid.count':document.querySelectorAll('.T1-play').length,
     'tick.box':box(tk[0]),'star.box':box(st[0]),'tick.cls':tk[0]?tk[0].className:null,'star.cls':st[0]?st[0].className:null};}));
 out['errors']=errs.length;
 console.log(JSON.stringify(out,null,1));
 await b.close();
})();
