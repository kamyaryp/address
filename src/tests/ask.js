// home «تحویل به …؟» card: shown on every start, a chip answers it at once, the picker answers it too, replay asks again
const ROOT = 'file://' + require('path').resolve(__dirname, '..', '..') + '/';
const {chromium}=require('playwright');
/* Safari has thrown on partial keyframes (a property missing from some keyframes); Chrome fills them in. Make Chrome strict. */
const STRICT = () => { const A = Element.prototype.animate; window.__strict = 1;
  Element.prototype.animate = function (kf, o) { if (Array.isArray(kf) && kf.length > 1) { const ks = kf.map(k => Object.keys(k).filter(x => !['offset', 'easing', 'composite'].includes(x)).sort().join()); if (ks.some(x => x !== ks[0])) throw new DOMException('partial keyframes: ' + ks.join(' / '), 'NotSupportedError'); } return A.call(this, kf, o); }; };
(async()=>{
 const b=await chromium.launch(); const errs=[]; const bad=[]; const ok=(c,m)=>{ if(!c) bad.push(m); };
 for (const dev of ['desk','mob']) {
  const ctx=await b.newContext(dev==='mob'?{viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true}:{viewport:{width:1280,height:900}});
  await ctx.addInitScript(STRICT);
  const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message));
  await p.goto(ROOT+(process.env.FILE||'index.html')); await p.waitForFunction(()=>window.READY); await p.waitForTimeout(2500);
  const fr=p.frameLocator('#homeFrame'); const F=()=>p.frames().find(f=>f!==p.mainFrame());
  const cta=async()=>{ await p.waitForFunction(()=>getComputedStyle(document.querySelector('#cta')).pointerEvents==='auto'&&+getComputedStyle(document.querySelector('#cta')).opacity>.99,null,{timeout:6000}); await p.click('#cta'); };   /* the CTA only exists once the pin has landed */
  const settle=async(want)=>{ for(let i=0;i<40;i++){ const r=await st(); if(!r.card&&!r.ask&&r.shown&&!r.ghosts&&(!want||r.line===want)) return r; await p.waitForTimeout(100);} return await st(); };   /* wait for the end state (≤ 4 s), then judge it */
  const press=async(sel,n=0)=>{ const fb=await (await p.$('#homeFrame')).boundingBox(); const c=await F().evaluate(([q,i])=>{const e=document.querySelectorAll(q)[i]; const r=e.getBoundingClientRect(); const x=r.left+r.width/2, y=r.top+r.height/2; const h=document.elementFromPoint(x,y); return [x,y,!!(h&&e.contains(h))];},[sel,n]); ok(c[2], dev+' nothing covers '+sel); if(dev==='mob') await p.touchscreen.tap(fb.x+c[0],fb.y+c[1]); else await p.mouse.click(fb.x+c[0],fb.y+c[1]); };
  const st=()=>F().evaluate(()=>({card:!!document.querySelector('.aq'), ask:document.documentElement.classList.contains('ask'), t:(document.querySelector('.aq__t')||{}).textContent, n:document.querySelectorAll('.aq__chip').length, on:(document.querySelector('.aq__chip.on .aq__tn')||{}).textContent, ws:[...document.querySelectorAll('.aq__chip')].map(c=>c.getBoundingClientRect().width), txt:[...document.querySelectorAll('.aq__chip')].map(c=>c.textContent), line:document.querySelector('.sh__addressText').textContent, shown:(()=>{const e=document.querySelector('.sh__address'); if(getComputedStyle(e).visibility!=='visible') return false; let o=1; for(let x=e;x&&x.nodeType===1;x=x.parentElement) o*=+getComputedStyle(x).opacity; const r=e.getBoundingClientRect(); return o>.99&&r.height>0;})(), strict:!!window.__strict, ghosts:document.querySelectorAll('.aq-ghost').length}));
  let s=await st(); ok(s.card&&s.ask&&s.n===5&&s.t==='تحویل به خانه؟'&&s.on==='خانه', dev+' card on start '+JSON.stringify(s));
  ok(await p.evaluate(()=>!document.querySelector('#splash')), dev+' splash gone');
  ok(await F().evaluate(()=>[...document.querySelectorAll('.sh__field, .aq__t, .aq__edit, .aq__chip:nth-child(-n+2)')].every(e=>{const r=e.getBoundingClientRect(); const x=Math.min(Math.max(r.left+r.width/2,1),innerWidth-2); return e.contains(document.elementFromPoint(x,r.top+r.height/2));})), dev+' search field + card reachable');
  // same chips as the picker: same text, same widths
  const pk=await p.evaluate(()=>__app.ALL?null:null) ; const want=await p.evaluate(()=>{ const L=[...document.querySelectorAll('#items .it')].slice(0,5); return L.map(el=>({t:el.querySelector('.it-t').textContent, w:el.querySelector('.it-bg').getBoundingClientRect().width||null})); });
  ok(JSON.stringify(s.txt.map(t=>t.trim()))===JSON.stringify(want.map(x=>x.t.trim())), dev+' chip text = picker '+JSON.stringify([s.txt,want.map(x=>x.t)]));
  const iw=await p.evaluate(()=>__app.ITEMS?__app.ITEMS.slice(0,5).map(i=>i.w):null);
  if (iw) ok(s.ws.every((w,i)=>Math.abs(w-iw[i])<1.5), dev+' chip widths = picker '+JSON.stringify([s.ws,iw]));
  // rename in the flow → card title follows
  await p.evaluate(()=>{ __app.ADDR[0].title='منزل'; __app.buildItems(false); }); await p.waitForTimeout(300);
  s=await st(); ok(s.t==='تحویل به منزل؟'&&s.on==='منزل', dev+' rename syncs '+JSON.stringify(s));
  await p.evaluate(()=>{ __app.ADDR[0].title='خانه'; __app.buildItems(false); }); await p.waitForTimeout(300);
  await p.screenshot({path:`ask_${dev}0.png`});
  // chip → straight to state B
  await press('.aq__chip',1); await p.waitForTimeout(1000);
  s=await settle(); ok(s.strict, dev+' strict keyframes active in the home'); ok(!s.card&&!s.ask&&s.shown&&!s.ghosts&&s.line==='محل کار، پونک شمالی', dev+' chip pick '+JSON.stringify(s));
  ok(await p.evaluate(()=>__app.S.mode==='closed'&&__app.S.homeId===2), dev+' picked id');
  await p.screenshot({path:`ask_${dev}1.png`});
  ok(await F().evaluate(()=>{const e=document.querySelector('.sh__field'); const r=e.getBoundingClientRect(); return e.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));}), dev+' search field still tappable');
  // replay asks again
  await p.evaluate(()=>document.querySelector('#replay').click()); await p.waitForTimeout(600);
  s=await st(); ok(s.card&&s.ask&&s.n===5, dev+' replay asks again '+JSON.stringify(s));
  // pencil → picker; ✕ keeps the question
  await press('.aq__edit'); await p.waitForTimeout(1500);
  ok(await p.evaluate(()=>__app.S.mode==='select'), dev+' pencil opens picker');
  await p.evaluate(()=>document.querySelector('#navClose').click()); await p.waitForTimeout(1200);
  s=await st(); ok(s.card&&await p.evaluate(()=>__app.S.mode==='closed'), dev+' ✕ keeps card');
  // picker confirm → state B
  await press('.aq__edit'); await p.waitForTimeout(1500);
  await p.evaluate(()=>__app.selectSaved(1)); await p.waitForTimeout(1500); await cta(); await p.waitForTimeout(800);
  s=await settle('محل کار، پونک شمالی'); await p.waitForFunction(()=>__app.S.mode==='closed',null,{timeout:3000}).catch(()=>{}); ok(!s.card&&s.shown&&!s.ghosts&&s.line==='محل کار، پونک شمالی'&&await p.evaluate(()=>__app.S.mode==='closed'), dev+' confirm → B '+JSON.stringify(s));
  // a chosen address closes the picker straight into the «تحویل به» line: the card never shows again on the way
  /* while the close morph runs (the picker's clip is animating), count frames in which the home still has the card */
  const watchCard=()=>p.evaluate(()=>{window.__cardSeen=0;window.__clips=[];const m=document.querySelector('#modal'),hd=document.querySelector('#homeFrame').contentDocument;const t0=performance.now();
    (function f(){const c=getComputedStyle(m).clipPath;if(c&&c!=='none'){window.__clips.push(c);const m=c.match(/inset\(([\d.]+)px/);if(m&&+m[1]>2&&hd.querySelector('.aq'))window.__cardSeen++;}   /* only once the window has shrunk enough to show the home */if(performance.now()-t0<2200)requestAnimationFrame(f);})();});
  const cardSeen=async()=>{ await p.waitForTimeout(2300); return p.evaluate(()=>window.__cardSeen); };
  const lastClip=async()=>{};
  { const ln=async()=>F().evaluate(()=>{const r=document.querySelector('.sh__locBtn').getBoundingClientRect();return [r.top,r.bottom];});
    for (const [name,go] of [['confirm', async()=>{ await press('.aq__edit'); await p.waitForTimeout(1500); await p.evaluate(()=>__app.selectSaved(1)); await p.waitForTimeout(1500); await watchCard(); await lastClip(); await cta(); }],
                             ['quick chip', async()=>{ await p.goto(ROOT+(process.env.FILE||'index.html')+'?quick=1'); await p.waitForFunction(()=>window.READY); await p.waitForTimeout(2600); await press('.aq__edit'); await p.waitForTimeout(1500); await watchCard(); await lastClip(); await p.evaluate(()=>document.querySelectorAll('#items .it')[1].click()); }],
                             ['«آدرس‌های من» row', async()=>{ await F().evaluate(()=>{document.querySelector('.aq__row').scrollLeft=-9999}); await p.waitForTimeout(300); await press('.aq__mgr'); await p.waitForTimeout(1800); await p.evaluate(()=>document.querySelectorAll('#mgr .mg-row, #mgr [data-i]')[1].click()); await p.waitForTimeout(1800); await watchCard(); await lastClip(); await cta(); }]]) {
      if (name!=='quick chip') { await p.goto(ROOT+(process.env.FILE||'index.html')); await p.waitForFunction(()=>window.READY); await p.waitForTimeout(2600); }
      await go(); const seen=await cardSeen(); const r=await settle(); const L=await ln(); const fb=await (await p.$('#homeFrame')).boundingBox(); const pb=await (await p.$('#phone')).boundingBox();
      const cl=await p.evaluate(()=>window.__clips[window.__clips.length-1]||''); const m=cl.match(/inset\(([\d.]+)px/); const top=m?+m[1]:-1; const want=L[0]+(fb.y-pb.y);
      ok(seen===0&&!r.card&&r.shown&&Math.abs(top-want)<4, dev+' '+name+' → straight to the line '+JSON.stringify({seen,card:r.card,line:r.line,top,want}));
    }
  }
  // every other way back from the picker must also leave a visible «تحویل به» line
  const fresh=async(q='')=>{ await p.goto(ROOT+(process.env.FILE||'index.html')+q); await p.waitForFunction(()=>window.READY); await p.waitForTimeout(2600); };
  const open=async()=>{ await F().evaluate(()=>document.querySelector('.aq__edit, .sh__locBtn').click()); await p.waitForTimeout(1600); };
  const back=async(name,want)=>{ await p.waitForTimeout(600); const r=await settle(want); ok(!r.card&&!r.ask&&r.shown&&!r.ghosts&&(!want||r.line===want), dev+' '+name+' '+JSON.stringify(r)); };
  await fresh(); await open(); await p.evaluate(()=>__app.selectSaved(0)); await p.waitForTimeout(1200); await cta(); await back('same chip','خانه، شهران');
  await fresh(); await open(); await p.evaluate(()=>__app.selectSaved(6)); await p.waitForTimeout(1800); await cta(); await back('past delivery outside the chips');
  await fresh(); await open(); await p.evaluate(()=>__app.openSearch()); await p.waitForTimeout(900); await p.evaluate(()=>document.querySelector('.s-row[data-saved="1"]').click()); await p.waitForTimeout(1800); await cta(); await back('search row','محل کار، پونک شمالی');
  await fresh(); await open(); { const bb=await (await p.$('#phone')).boundingBox(); const x=bb.x+bb.width/2,y=bb.y+bb.height*.3; await p.mouse.move(x,y); await p.mouse.down(); for(let i=1;i<=12;i++){ await p.mouse.move(x-i*12,y+i*6); await p.waitForTimeout(16);} await p.mouse.up(); await p.waitForTimeout(2200); await cta(); await p.waitForTimeout(1500); await cta(); } await back('bare map point → details → save');
  await fresh('?quick=1'); await open(); await p.evaluate(()=>document.querySelectorAll('#items .it')[1].click()); await back('quick chip in the picker','محل کار، پونک شمالی');
  // state B: the «تحویل به» line asks again (on the current address) instead of opening the picker
  const lineHidden=()=>F().evaluate(()=>+getComputedStyle(document.querySelector('.sh__loc')).opacity<.01);
  await fresh(); await press('.aq__chip',1); await p.waitForTimeout(1200); await settle('محل کار، پونک شمالی');
  await press('html:not(.ask) .sh__locBtn'); await p.waitForTimeout(1000);
  s=await st(); ok(s.card&&s.ask&&s.t==='تحویل به محل کار؟'&&s.on==='محل کار'&&s.n===5&&await p.evaluate(()=>__app.S.mode==='closed'&&__app.S.homeId===2)&&await lineHidden(), dev+' line → card again '+JSON.stringify(s));
  ok(await F().evaluate(()=>document.querySelector('.aq__chip').classList.contains('on')&&document.querySelector('.aq__row').scrollLeft===0), dev+' re-asked: selected chip leads the row');
  await press('.aq__chip',1); await back('B → card → chip','خانه، شهران');
  await press('html:not(.ask) .sh__locBtn'); await p.waitForTimeout(1000);
  s=await st(); ok(s.card&&s.t==='تحویل به خانه؟'&&s.on==='خانه'&&s.txt[0].trim().startsWith('خانه'), dev+' line → card on the new address '+JSON.stringify(s));
  await F().evaluate(()=>{document.querySelector('.aq__row').scrollLeft=-9999}); await p.waitForTimeout(200);
  await press('.aq__edit'); await p.waitForTimeout(1500);
  ok(await F().evaluate(()=>document.querySelector('.aq__row').scrollLeft===0), dev+' ＋ resets the chip scroll');
  { const r=await p.evaluate(()=>[__app.S.mode, document.querySelector('#cTitle').textContent]); ok(r[0]==='select'&&r[1]==='افزودن آدرس جدید', dev+' B → card → ＋ '+r); }
  await p.evaluate(()=>document.querySelector('#navClose').click()); await p.waitForTimeout(1200);
  s=await st(); ok(s.card&&s.on==='خانه', dev+' ✕ keeps the re-asked card on its address '+JSON.stringify(s));
  await press('.aq__edit'); await p.waitForTimeout(1500); await p.evaluate(()=>__app.selectSaved(1)); await p.waitForTimeout(1500); await cta(); await back('B → card → ＋ → confirm','محل کار، پونک شمالی');
  // scrolled state B: the collapsed line scrolls the home back to the top, then asks
  await F().evaluate(()=>{document.querySelector('.home__scroller').scrollTop=600}); await p.waitForTimeout(900);
  await press('.sh__locBtn'); await p.waitForTimeout(1800);
  { const r=await F().evaluate(()=>{const a=document.querySelector('.aq'); return [document.querySelector('.home__scroller').scrollTop, !!a, a?Math.round(a.getBoundingClientRect().height):0, document.querySelector('.sh').classList.contains('is-collapsed')];}); ok(r[0]===0&&r[1]&&r[2]===132&&!r[3]&&await p.evaluate(()=>__app.S.mode==='closed'), dev+' scrolled B: line → top + card '+r); }
  await press('.aq__chip',1); await back('scrolled B → card → chip','خانه، شهران');
  // a hand scroll glides back to the start once it has rested for 5 s
  await fresh(); await F().evaluate(()=>{const r=document.querySelector('.aq__row'); r.scrollLeft=-150; r.dispatchEvent(new Event('scroll'));}); await p.waitForTimeout(400);
  { const a=await F().evaluate(()=>document.querySelector('.aq__row').scrollLeft); await p.waitForTimeout(6000); const z=await F().evaluate(()=>document.querySelector('.aq__row').scrollLeft); ok(a<-100&&z===0, dev+' idle chip scroll resets '+[a,z]); }
  // ＋ opens the picker as «افزودن آدرس جدید»; the card's «آدرس‌های من» opens the list (and stays reachable at the row end)
  await fresh(); await press('.aq__edit'); await p.waitForTimeout(1500);
  { const r=await p.evaluate(()=>[__app.S.mode, document.querySelector('#cTitle').textContent]); ok(r[0]==='select'&&r[1]==='افزودن آدرس جدید', dev+' plus → add '+r); }
  await fresh(); ok(await F().evaluate(()=>document.querySelectorAll('.aq__chip').length<=5), dev+' ≤5 chips');
  await F().evaluate(()=>{document.querySelector('.aq__row').scrollLeft=-9999}); await p.waitForTimeout(300); await press('.aq__mgr'); await p.waitForTimeout(1800);
  { const r=await p.evaluate(()=>[__app.S.mode, document.querySelector('#mgr').classList.contains('on'), document.querySelector('#cTitle').textContent]); ok(r[0]==='select'&&r[1]&&r[2]==='انتخاب آدرس', dev+' card «آدرس‌های من» → list '+r); }
  // scrolled home: the collapsed header shows the default address while the card is up, and opens the picker
  await fresh(); await F().evaluate(()=>{document.querySelector('.home__scroller').scrollTop=600}); await p.waitForTimeout(900);
  { const r=await F().evaluate(()=>{const l=document.querySelector('.sh__loc'); return [document.querySelector('.sh').classList.contains('is-collapsed'), +getComputedStyle(l).opacity, document.querySelector('.sh__addressText').textContent, document.documentElement.classList.contains('ask')];}); ok(r[0]&&r[1]>.99&&r[2]==='خانه، شهران'&&r[3], dev+' collapsed header line '+JSON.stringify(r)); }
  await press('.sh__locBtn'); await p.waitForTimeout(1500); ok(await p.evaluate(()=>__app.S.mode==='select'), dev+' collapsed line opens the picker');
  await p.screenshot({path:`ask_${dev}2.png`});
  await ctx.close();
 }
 if (bad.length) console.log('FAIL', bad.join('\n')); else console.log('OK');
 console.log(JSON.stringify(errs)); await b.close();
})();
