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
  const st=()=>F().evaluate(()=>({card:!!document.querySelector('.aq'), ask:document.documentElement.classList.contains('ask'), t:(document.querySelector('.aq__t')||{}).textContent, n:document.querySelectorAll('.aq__chip').length, on:(document.querySelector('.aq__chip.on')||{}).textContent, line:document.querySelector('.sh__addressText').textContent}));
  let s=await st(); ok(s.card&&s.ask&&s.n===5&&s.t==='تحویل به خانه؟'&&s.on==='خانه', dev+' card on start '+JSON.stringify(s));
  ok(await p.evaluate(()=>!document.querySelector('#splash')), dev+' splash gone');
  await p.screenshot({path:`ask_${dev}0.png`});
  // chip → straight to state B
  await fr.locator('.aq__chip').nth(1).click(); await p.waitForTimeout(1000);
  s=await st(); ok(!s.card&&!s.ask&&s.line==='محل کار، پونک شمالی', dev+' chip pick '+JSON.stringify(s));
  ok(await p.evaluate(()=>__app.S.mode==='closed'&&__app.S.homeId===2), dev+' picked id');
  await p.screenshot({path:`ask_${dev}1.png`});
  // replay asks again
  await p.evaluate(()=>document.querySelector('#replay').click()); await p.waitForTimeout(600);
  s=await st(); ok(s.card&&s.ask&&s.n===5, dev+' replay asks again '+JSON.stringify(s));
  // pencil → picker; ✕ keeps the question
  await fr.locator('.aq__edit').click(); await p.waitForTimeout(1500);
  ok(await p.evaluate(()=>__app.S.mode==='select'), dev+' pencil opens picker');
  await p.evaluate(()=>document.querySelector('#navClose').click()); await p.waitForTimeout(1200);
  s=await st(); ok(s.card&&await p.evaluate(()=>__app.S.mode==='closed'), dev+' ✕ keeps card');
  // picker confirm → state B
  await fr.locator('.aq__edit').click(); await p.waitForTimeout(1500);
  await p.evaluate(()=>__app.selectSaved(1)); await p.waitForTimeout(1500); await p.click('#cta'); await p.waitForTimeout(1800);
  s=await st(); ok(!s.card&&s.line==='محل کار، پونک شمالی'&&await p.evaluate(()=>__app.S.mode==='closed'), dev+' confirm → B '+JSON.stringify(s));
  await p.screenshot({path:`ask_${dev}2.png`});
  await ctx.close();
 }
 if (bad.length) console.log('FAIL', bad.join('\n')); else console.log('OK');
 console.log(JSON.stringify(errs)); await b.close();
})();
