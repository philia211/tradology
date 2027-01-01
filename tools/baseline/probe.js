/* measures the locked details of the app; prints one flat JSON object */
const puppeteer=require(process.env.TZ_PP || 'puppeteer-core');
const sharp=require(process.env.TZ_SHARP || 'sharp');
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
 await p.evaluate(()=>{const b=document.querySelector('#tz-gate .g-c-signup'); if(b) b.click();}); await sleep(450);
 /* gate coverage (1 Jan, round 2): the fixed gate is the page box, so at a keyboard-sized
    viewport it must fill the whole visible area and no element of the app may show through.
    A box sized with a viewport unit (dvh) came up short on the owner's phone. */
 const gateM={};
 await p.setViewport({width:390,height:420,deviceScaleFactor:2,isMobile:true,hasTouch:true}); await sleep(450);
 gateM['gate.coversViewport']=await p.evaluate(()=>{const g=document.getElementById('tz-gate');const r=g.getBoundingClientRect();
   return Math.round(r.top)===0 && Math.round(r.bottom)===innerHeight && Math.round(r.height)===innerHeight;});
 gateM['gate.noViewportUnit']=await p.evaluate(()=>{let hit=null;
   for(const sh of document.styleSheets){let rs;try{rs=sh.cssRules}catch(e){continue}
     for(const r of rs||[]){ if(!r.selectorText||!/^#tz-gate(\s*,|$)/.test(r.selectorText.trim())) continue;
       for(const prop of ['height','max-height','min-height']){const v=r.style.getPropertyValue(prop);
         if(v&&/\d(vh|dvh|svh|lvh|vmax|vmin)/.test(v)) hit=r.selectorText+' '+prop+':'+v;}}}
   return hit;});
 gateM['gate.nothingBehind']=await p.evaluate(()=>{const g=document.getElementById('tz-gate');let ok=true;
   for(const fy of [0.5,0.75,0.9,0.97]) for(const fx of [0.05,0.5,0.95]){const el=document.elementFromPoint(Math.round(innerWidth*fx),Math.round(innerHeight*fy));
     if(!el||!(g===el||g.contains(el))) ok=false;} return ok;});
 /* the seam itself: with the page box forced short, the pixel above the seam and the pixel
    below it must be the same paint (the owner's crop showed a darker navy under the page) */
 await p.evaluate(()=>{document.getElementById('tz-gate').style.setProperty('height',Math.round(innerHeight*0.6)+'px','important');});
 await sleep(250);
 { const gb=await p.evaluate(()=>{const g=document.getElementById('tz-gate');const r=g.getBoundingClientRect();
     return {bottom:Math.round(r.bottom), dpr:window.devicePixelRatio||1};});
   const buf=await p.screenshot({encoding:'binary'});
   const {data,info}=await sharp(buf).raw().toBuffer({resolveWithObject:true});
   const row=y=>[0.06,0.25,0.5,0.75,0.94].map(f=>{const x=Math.round(info.width*f);const o=(y*info.width+x)*info.channels;return [data[o],data[o+1],data[o+2]];});
   const a=row(Math.round(gb.bottom*gb.dpr)-2), b=row(Math.round(gb.bottom*gb.dpr)+2);
   let m=0; for(let i=0;i<a.length;i++) for(let c=0;c<3;c++) m=Math.max(m,Math.abs(a[i][c]-b[i][c]));
   gateM['gate.seamQuiet']=(m<=2);
   gateM['gate.seamDelta']=m;
 }
 gateM['gate.appHidden']=await p.evaluate(()=>{const r=document.getElementById('root');const c=getComputedStyle(r);
   return c.visibility==='hidden' && Number(c.opacity)===0;});
 await p.evaluate(()=>{document.getElementById('tz-gate').style.removeProperty('height');}); await sleep(200);
 await p.setViewport({width:390,height:845,deviceScaleFactor:2,isMobile:true,hasTouch:true}); await sleep(450);
 log('gate '+JSON.stringify(gateM));
 for(const [s,v] of [['#tz-gate .g-name','عبد البارئ'],['#tz-gate .g-user','philia'],['#tz-gate .g-pass','tradology2026'],['#tz-gate .g-pass2','tradology2026']]) await p.type(s,v,{delay:1});
 const nav=p.waitForNavigation({waitUntil:'domcontentloaded',timeout:60000}); await p.click('#tz-gate .g-go'); await nav; await sleep(2000);
 log('signed-up');
 const seed={t:{'1-0':true,'1-1':true,'1-2':true,'1-3':true,'2-0':true,'2-1':true,'3-0':true,'4-0':true,'4-1':true},v:{},d:{},b:{},n:{},dt:{'1-0':'2026-12-28','1-1':'2026-12-29','1-2':'2026-12-30','2-0':'2026-12-31','3-0':'2026-12-31'},q:{},wp:{},pos:{}};
 await p.evaluate(s=>{localStorage.setItem('trading-progress.v1', JSON.stringify(s));},seed);
 await p.goto(BASE+'/index.html?v='+Date.now(),{waitUntil:'networkidle0',timeout:120000}); await sleep(1400);
 log('progress');
 await p.evaluate(()=>{location.hash='#/progress';}); await sleep(1800);
 const out={};
 Object.assign(out,gateM);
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
 /* 31 Dec (owner): the sheet closes on exactly two things — the X, and a press outside the card's
    frame on any side. Nothing inside the frame closes it. Measured as the sequence a person does:
    a fresh sheet, then the same again after a bar press with the step window showing. */
 const openSheet=async()=>{ if(!(await p.evaluate(()=>!!document.querySelector('.DB-modal')))){
   await p.evaluate(()=>{const h=document.querySelector('.DB-hero'); if(h) h.click();}); await sleep(850);} };
 const sheetOpen=()=>p.evaluate(()=>!!document.querySelector('.DB-modal'));
 const cardBox=()=>p.evaluate(()=>{const s=document.querySelector('.DB-modal .DB-sheet'); if(!s) return null;
   const r=s.getBoundingClientRect(); const bars=[...document.querySelectorAll('.DB-bar')].filter(b=>b.getBoundingClientRect().height>4);
   const bar=bars[3]||bars[0]; const br=bar?bar.getBoundingClientRect():null;
   return {x:r.x,y:r.y,r:r.right,b:r.bottom,bar: br?{x:br.x+br.width/2,y:br.y+br.height*0.6}:null};});
 const tapAt=async(x,y)=>{ await p.touchscreen.tap(x,y); await sleep(600); };
 const matrix={};
 await openSheet(); let g=await cardBox();
 const insidePts=[[g.x+(g.r-g.x)/2, g.y+16, 'title'],[g.r-12, g.y+(g.b-g.y)*0.45, 'emptyRight'],
   [g.x+6, g.y+(g.b-g.y)*0.6, 'leftEdge'],[g.x+(g.r-g.x)/2, g.b-10, 'cardBottom']];
 if (g.bar) insidePts.push([g.bar.x, g.bar.y+60, 'betweenBars']);
 for (const [x,y,name] of insidePts){ await openSheet(); await tapAt(x,y); matrix['inside_'+name] = (await sheetOpen()) ? 'stays' : 'CLOSED'; }
 for (const [x,y,name] of [[3,400,'left'],[387,400,'right'],[195,110,'above'],[195,720,'below']]){
   await openSheet(); await tapAt(x,y); matrix['outside_'+name] = (await sheetOpen()) ? 'STILL OPEN' : 'closes'; }
 await openSheet(); g=await cardBox(); await tapAt(g.x+16, g.y+16); matrix['x'] = (await sheetOpen()) ? 'STILL OPEN' : 'closes';
 for (const [x,y,name] of [[3,400,'left'],[387,400,'right'],[195,110,'above'],[195,720,'below']]){
   await openSheet(); g=await cardBox(); if(!g||!g.bar){ matrix['afterBar_'+name]='no bar'; continue; }
   await tapAt(g.bar.x, g.bar.y); await tapAt(x,y); matrix['afterBar_'+name] = (await sheetOpen()) ? 'STILL OPEN' : 'closes'; }
 await openSheet(); g=await cardBox(); if(g&&g.bar){ await tapAt(g.bar.x,g.bar.y); await tapAt(g.x+16,g.y+16); }
 matrix['afterBar_x'] = (await sheetOpen()) ? 'STILL OPEN' : 'closes';
 await openSheet(); g=await cardBox(); if(g&&g.bar){ await tapAt(g.bar.x,g.bar.y); await tapAt(g.bar.x,g.bar.y); await tapAt(3,400); }
 matrix['afterBarTwice_outside'] = (await sheetOpen()) ? 'STILL OPEN' : 'closes';
 await p.evaluate(()=>{const x=document.querySelector('.DB-modal .DB-x'); if(x) x.click();}); await sleep(600);
 if (await sheetOpen()) { await p.evaluate(()=>{const h=document.querySelector('.DB-hero'); if(h) h.click();}); await sleep(800);
   await p.evaluate(()=>{const x=document.querySelector('.DB-modal .DB-x'); if(x) x.click();}); await sleep(600); }
 const closeByX = matrix['x']==='closes';
 const outsideStays = ['left','right','above','below'].every(n => matrix['outside_'+n]==='STILL OPEN');
 const insideStaysAll = insidePts.every(([,,n]) => matrix['inside_'+n]==='stays');
 const barOutsideStays = ['left','right','above','below'].every(n => matrix['afterBar_'+n]==='STILL OPEN') && matrix['afterBarTwice_outside']==='STILL OPEN';
 out['close.matrix']=JSON.stringify(matrix);
 out['close.byX']=closeByX; out['close.outsideStaysOpen']=outsideStays; out['close.barOutsideStaysOpen']=barOutsideStays;
 await p.evaluate(()=>{const m=document.querySelector('.top-menu');if(m)m.click();}); await sleep(500);
 await p.evaluate(()=>{const s=document.querySelector('.side .side-brand'); if(s) s.click();});
 await waitFor(p,'.tz-pc-photo.tz-pc-av',5000); await sleep(400);
 Object.assign(out, await p.evaluate(()=>{const cs=e=>e?getComputedStyle(e):null;const e=document.querySelector('.tz-pc-photo.tz-pc-av');
   return {'avatar.radius':e?cs(e).borderTopLeftRadius:null,'avatar.bg':e?cs(e).backgroundColor:null,'avatar.size':e?Math.round(e.getBoundingClientRect().width):null};}));
 const avPos=await p.evaluate(()=>{const e=document.querySelector('.tz-pc-photo.tz-pc-av'); if(!e) return null; const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2};});
 if(avPos){ await p.mouse.move(avPos.x,avPos.y); await p.mouse.down(); await sleep(240);
   Object.assign(out, await p.evaluate(()=>{const c=getComputedStyle(document.querySelector('.tz-pc-photo.tz-pc-av'));return {'avatar.press.bg':c.backgroundColor,'avatar.press.radius':c.borderTopLeftRadius};}));
   await p.mouse.up(); await sleep(250); }
 // the save button beside the new-password field: absent until the value is a real change, and the
 // field keeps exactly its rect in both states (owner, 31 Dec)
 await p.evaluate(()=>{const r=document.querySelector('.tz-pc-pass'); if(r) r.click();}); await sleep(600);
 const passState=()=>p.evaluate(()=>{
   const row=document.querySelector('.tz-pc-pass'); if(!row) return null;
   const inp=row.querySelector('input'), btn=row.querySelector('.tz-pc-save');
   const R=e=>{if(!e) return null; const r=e.getBoundingClientRect(); return [Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)];};
   const cs=btn?getComputedStyle(btn):null;
   return {vis:cs?cs.visibility:null, op:cs?cs.opacity:null, field:R(inp), btn:R(btn)};
 });
 const passIdle=await passState();
 await p.type('.tz-pc-pass input','tradology2026',{delay:5}); await sleep(320);
 const passSame=await passState();
 await p.evaluate(()=>{const i=document.querySelector('.tz-pc-pass input'); if(i){i.value=''; i.dispatchEvent(new Event('input',{bubbles:true}));}}); await sleep(220);
 await p.type('.tz-pc-pass input','tradology2027',{delay:5}); await sleep(320);
 const passChanged=await passState();
 out['pass.save.idle']=passIdle?passIdle.vis:null;
 out['pass.save.sameTyped']=passSame?passSame.vis:null;
 out['pass.save.changed']=passChanged?passChanged.vis:null;
 out['pass.field.sameRect']=!!(passIdle&&passChanged&&JSON.stringify(passIdle.field)===JSON.stringify(passChanged.field));
 out['pass.field.rect']=passIdle?JSON.stringify(passIdle.field):null;
 await p.evaluate(()=>{const i=document.querySelector('.tz-pc-pass input'); if(i){i.value=''; i.dispatchEvent(new Event('input',{bubbles:true}));}});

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
 /* 31 Dec (owner): the video grows out of its card on the app's own button, and closes with the
    reverse motion on the back button or a press outside it. The player keeps its element, so the
    video is not restarted by the motion. */
 const vstate=()=>p.evaluate(()=>{const v=document.querySelector('.VP'); const r=v?v.getBoundingClientRect():null; const f=document.querySelector('iframe');
   return {rect:r?[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)]:null,
     full: v?v.classList.contains('tz-vfull'):null, iframeMark: f?f.__tzmark||null:null, hash:location.hash};});
 await p.evaluate(()=>{const b=document.querySelector('.T1-play'); if(b) b.click();}); await sleep(1300);
 await p.evaluate(()=>{const f=document.querySelector('iframe'); if(f) f.__tzmark='kept';});
 const vNatural=await vstate();
 await p.evaluate(()=>{const b=document.querySelector('.VP-expand'); if(b) b.click();}); await sleep(900);
 const vBig=await vstate();
 out['video.motion.open']=await p.evaluate(()=>{const v=document.querySelector('.VP.tz-vfull'); return v?getComputedStyle(v).transition:null;});
 out['video.scrim']=await p.evaluate(()=>{const c=document.getElementById('tz-vcatch'); if(!c) return null; const cs=getComputedStyle(c); return cs.backgroundColor+' | '+cs.transition;});
 await p.goBack(); await sleep(800);
 const vBack=await vstate();
 await p.evaluate(()=>{const b=document.querySelector('.VP-expand'); if(b) b.click();}); await sleep(800);
 const vBig2=await vstate();
 const vCloseBox=await p.evaluate(()=>{const c=document.getElementById('tz-vclose'); if(!c) return null; const r=c.getBoundingClientRect(); return [Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)];});
 await p.evaluate(()=>{const c=document.getElementById('tz-vclose'); if(c) c.click();});
 out['video.motion.close']=await p.evaluate(()=>{const v=document.querySelector('.VP'); return v?getComputedStyle(v).transition:null;});
 await sleep(800);
 const vClose=await vstate();
 out['video.enlarge']=JSON.stringify({natural:vNatural.rect, big:vBig.rect, back:vBack.rect, close:vClose.rect});
 out['video.full']=!!vBig.full && JSON.stringify(vBig.rect)==='[0,0,390,845]';
 out['video.closedByBack']=!vBack.full && JSON.stringify(vBack.rect)===JSON.stringify(vNatural.rect);
 out['video.closedByClose']=!vClose.full && JSON.stringify(vClose.rect)===JSON.stringify(vNatural.rect);
 out['video.samePlayer']=(vBig.iframeMark==='kept');
 out['video.closeBox']=JSON.stringify(vCloseBox);
 /* reduced motion: instant, as the Ombak source does */
 await p.emulateMediaFeatures([{name:'prefers-reduced-motion', value:'reduce'}]);
 await p.evaluate(()=>{const b=document.querySelector('.VP-expand'); if(b) b.click();}); await sleep(700);
 out['video.reduced.instant']=await p.evaluate(()=>{const v=document.querySelector('.VP.tz-vfull'); if(!v) return false;
   const cs=getComputedStyle(v); return cs.transitionProperty==='none' || parseFloat(cs.transitionDuration)===0;});
 out['video.reduced.full']=await p.evaluate(()=>{const v=document.querySelector('.VP'); return v?v.classList.contains('tz-vfull'):null;});
 await p.evaluate(()=>{const c=document.getElementById('tz-vclose'); if(c) c.click();}); await sleep(700);
 await p.emulateMediaFeatures([]);
 /* 31 Dec (owner): a build change must never reload the page while a sheet is open */
 await p.evaluate(()=>{location.hash='#/progress';}); await sleep(1900);
 await p.setRequestInterception(true);
 const fakeBuild=req=>{ if(req.url().indexOf('/build.json')>=0) req.respond({status:200,contentType:'application/json',body:'{"build":"999999"}'}); else req.continue(); };
 p.on('request', fakeBuild);
 await p.evaluate(()=>{ window.__guard='alive'; const h=document.querySelector('.DB-hero'); if(h) h.click(); });
 await sleep(2600);
 out['refresh.guard.sheetStays'] = (await p.evaluate(()=>window.__guard==='alive')) && (await p.evaluate(()=>!!document.querySelector('.DB-modal')));
 const xr=await p.evaluate(()=>{const e=document.querySelector('.DB-modal .DB-x'); if(!e) return null; const r=e.getBoundingClientRect(); return [Math.round(r.left+r.width/2), Math.round(r.top+r.height/2)];});
 if(xr) await p.touchscreen.tap(xr[0],xr[1]);
 await sleep(900);
 let applied=false;
 for(let i=0;i<16;i++){ await sleep(500);
   if(await p.evaluate(()=>window.__guard!=='alive')){ applied=true; break; } }
 out['refresh.guard.appliesAfterClose'] = applied;
 p.off('request', fakeBuild);
 /* 31 Dec (owner): the mark on the sign-in screen and the drawer is his own traced geometry.
    It is compared shape by shape with his source crop, with a 1-pixel edge tolerance. */
 try {
   const css = await p.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--tz-logo'));
   const b64 = (css.match(/base64,([A-Za-z0-9+/=]+)/) || [])[1];
   const refPath = process.env.TZ_MARKREF || require('path').join(__dirname, 'ref', 'his-box.png');
   const mine = await sharp(Buffer.from(b64, 'base64')).resize(512).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
   const ref = await sharp(refPath).resize({ width: 512, height: mine.info.height, fit: 'fill' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
   const W = mine.info.width, Hh = mine.info.height;
   const M = new Uint8Array(W * Hh), R = new Uint8Array(W * Hh);
   for (let i = 0, j = 0; i < W * Hh; i++, j += 4) {
     M[i] = mine.data[j + 3] > 128 ? 1 : 0;
     const r = ref.data[j], g = ref.data[j + 1], b2 = ref.data[j + 2];
     R[i] = (0.299 * r + 0.587 * g + 0.114 * b2) < 185 ? 1 : 0;
   }
   const dil = (m, n) => { let o = m; for (let k = 0; k < n; k++) {
       const t = o.slice();
       for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) {
         const i = y * W + x; if (t[i]) continue;
         if ((x > 0 && t[i - 1]) || (x < W - 1 && t[i + 1]) || (y > 0 && t[i - W]) || (y < Hh - 1 && t[i + W])) o[i] = 1;
       } } return o; };
   const polys = JSON.parse(require('fs').readFileSync(process.env.TZ_MARKPOLY || require('path').join(__dirname, 'ref', 'mark_polys.json'), 'utf8'));
   const kx = W / 1000.0, ky = Hh / 1049.5;
   const shape = new Uint8Array(W * Hh);
   const inside = (pts, x, y) => { let c = false;
     for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
       const xi = pts[i][0] * kx, yi = pts[i][1] * ky, xj = pts[j][0] * kx, yj = pts[j][1] * ky;
       if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) c = !c;
     } return c; };
   for (const name of Object.keys(polys)) {
     const pts = polys[name];
     const xs = pts.map(q => q[0] * kx), ys = pts.map(q => q[1] * ky);
     const x0 = Math.max(0, Math.floor(Math.min(...xs)) - 1), x1 = Math.min(W - 1, Math.ceil(Math.max(...xs)) + 1);
     const y0 = Math.max(0, Math.floor(Math.min(...ys)) - 1), y1 = Math.min(Hh - 1, Math.ceil(Math.max(...ys)) + 1);
     for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (inside(pts, x + 0.5, y + 0.5)) shape[y * W + x] = 1;
   }
   const band = dil(shape, 10);
   let a = 0, bsum = 0, both = 0;
   for (let i = 0; i < W * Hh; i++) if (band[i]) { if (M[i]) a++; if (R[i]) bsum++; if (M[i] && R[i]) both++; }
   const Md = dil(M, 1), Rd = dil(R, 1);
   let onlyH = 0, onlyM = 0;
   for (let i = 0; i < W * Hh; i++) if (band[i]) { if (R[i] && !Md[i]) onlyH++; if (M[i] && !Rd[i]) onlyM++; }
   const union = a + bsum - both;
   out['mark.iou'] = Math.round(1000 * both / union) / 1000;
   out['mark.tolDiff'] = Math.round(1000 * (onlyH + onlyM) / union) / 10;
   await p.evaluate(()=>{const m=document.querySelector('.top-menu'); if(m) m.click();}); await sleep(600);
 out['mark.drawer.same'] = await p.evaluate(() => {
     /* the drawer chip draws the same asset through the same variable */
     let found = false;
     for (const ss of document.styleSheets) {
       let rules = null; try { rules = ss.cssRules; } catch (e) { continue; }
       for (const r of rules || []) {
         const sel = r.selectorText || '';
         if (sel.indexOf('tz-av-logo') >= 0) {
           const bg = (r.style && (r.style.background || r.style.backgroundImage)) || '';
           if (bg.indexOf('var(--tz-logo)') >= 0) found = true;
         }
       }
     }
     return found;
   });
 } catch (e) { out['mark.error'] = String(e).slice(0, 120); }
 out['errors']=errs.length;
 console.log(JSON.stringify(out,null,1));
 await b.close();
})();
