// home «تحویل به …؟» card: shown on every start, a chip answers it at once, the picker answers it too, replay asks again
const ROOT = 'file://' + require('path').resolve(__dirname, '..', '..') + '/';
const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch(); const errs=[]; const bad=[]; const ok=(c,m)=>{ if(!c) bad.push(m); };
 for (const dev of ['desk','mob']) {
  const ctx=await b.newContext(dev==='mob'?{viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true}:{viewport:{width:1280,height:900}});
  const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message));
  await p.goto(ROOT+'index.html'); await p.waitForFunction(()=>window.READY); await p.waitForTimeout(2500);
  const fr=p.frameLocator('#homeFrame'); const F=()=>p.frames().find(f=>f!==p.mainFrame());
  const press=async(sel,n=0)=>{ const fb=await (await p.$('#homeFrame')).boundingBox(); const c=await F().evaluate(([q,i])=>{const e=document.querySelectorAll(q)[i]; const r=e.getBoundingClientRect(); const x=r.left+r.width/2, y=r.top+r.height/2; const h=document.elementFromPoint(x,y); return [x,y,!!(h&&e.contains(h))];},[sel,n]); ok(c[2], dev+' nothing covers '+sel); if(dev==='mob') await p.touchscreen.tap(fb.x+c[0],fb.y+c[1]); else await p.mouse.click(fb.x+c[0],fb.y+c[1]); };
  const st=()=>F().evaluate(()=>({card:!!document.querySelector('.aq'), ask:document.documentElement.classList.contains('ask'), t:(document.querySelector('.aq__t')||{}).textContent, n:document.querySelectorAll('.aq__row .aq__chip').length, on:(document.querySelector('.aq__row .aq__chip.on .aq__tn')||{}).textContent, ws:[...document.querySelectorAll('.aq__row .aq__chip')].map(c=>c.getBoundingClientRect().width), txt:[...document.querySelectorAll('.aq__row .aq__chip')].map(c=>c.textContent), line:document.querySelector('.sh__addressText').textContent}));
  let s=await st(); ok(s.card&&s.ask&&s.n===5&&s.t==='تحویل به خانه؟'&&s.on==='خانه', dev+' card on start '+JSON.stringify(s));
  ok(await p.evaluate(()=>!document.querySelector('#splash')), dev+' splash gone');
  ok(await F().evaluate(()=>[...document.querySelectorAll('.sh__field, .aq__t, .aq__edit, .aq__row .aq__chip:nth-child(-n+2)')].every(e=>{const r=e.getBoundingClientRect(); const x=Math.min(Math.max(r.left+r.width/2,1),innerWidth-2); return e.contains(document.elementFromPoint(x,r.top+r.height/2));})), dev+' search field + card reachable');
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
  await press('.aq__row .aq__chip',1); await p.waitForTimeout(1000);
  s=await st(); ok(!s.card&&!s.ask&&s.line==='محل کار، پونک شمالی', dev+' chip pick '+JSON.stringify(s));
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
  await p.evaluate(()=>__app.selectSaved(1)); await p.waitForTimeout(1500); await p.click('#cta'); await p.waitForTimeout(1800);
  s=await st(); ok(!s.card&&s.line==='محل کار، پونک شمالی'&&await p.evaluate(()=>__app.S.mode==='closed'), dev+' confirm → B '+JSON.stringify(s));
  await p.screenshot({path:`ask_${dev}2.png`});
  await ctx.close();
 }
 if (bad.length) console.log('FAIL', bad.join('\n')); else console.log('OK');
 console.log(JSON.stringify(errs)); await b.close();
})();
