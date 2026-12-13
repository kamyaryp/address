// search page: ⋮ on the address rows (saved and past deliveries) → ویرایش / حذف
const {chromium}=require('playwright'); const ROOT='file://'+require('path').resolve(__dirname,'../..')+'/';
(async()=>{ const b=await chromium.launch(); const errs=[], bad=[]; const ok=(c,m)=>{ if(!c) bad.push(m); };
 for (const dev of ['mob','desk']) {
  const ctx=await b.newContext(dev==='mob'?{viewport:{width:390,height:844},isMobile:true,hasTouch:true}:{viewport:{width:1280,height:900}});
  const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message));
  await p.goto(ROOT+'index.html?open'); await p.waitForFunction(()=>window.READY); await p.waitForTimeout(1800);
  await p.evaluate(()=>__app.openSearch()); await p.waitForTimeout(1000);
  ok(await p.evaluate(()=>document.querySelectorAll('.s-row[data-saved] .s-m').length)===5, dev+' ⋮ on every address row');
  const n0=await p.evaluate(()=>__app.ADDR.length+__app.HIST.length);
  await p.evaluate(()=>document.querySelectorAll('.s-row .s-m')[4].click()); await p.waitForTimeout(300);
  ok(await p.evaluate(()=>document.querySelector('#sMenu').classList.contains('on')), dev+' menu opens on a past delivery');
  await p.evaluate(()=>document.querySelector('#sMenu [data-a=del]').click()); await p.waitForTimeout(800);
  ok(await p.evaluate(()=>__app.ADDR.length+__app.HIST.length)===n0-1 && await p.evaluate(()=>document.querySelector('#search').classList.contains('on')), dev+' delete keeps the search open');
  await p.evaluate(()=>document.querySelectorAll('.s-row .s-m')[0].click()); await p.waitForTimeout(300);
  await p.evaluate(()=>document.querySelector('#sMenu [data-a=edit]').click()); await p.waitForTimeout(1200);
  ok(await p.evaluate(()=>__app.S.mode==='form'&&!document.querySelector('#search').classList.contains('on')), dev+' edit opens the details');
  await ctx.close();
 }
 if (bad.length) console.log('FAIL', bad.join('\n')); else console.log('OK');
 console.log(JSON.stringify(errs)); await b.close();
})();
