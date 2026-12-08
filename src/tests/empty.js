const ROOT = 'file://' + require('path').resolve(__dirname, '..', '..') + '/';   // repo root (index.html)
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch(); const ctx=await b.newContext({...devices['iPhone 13']}); const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.goto(ROOT+'index.html?open'); await p.waitForFunction(()=>window.READY); await p.waitForTimeout(2800);
await p.evaluate(()=>document.querySelector('.mgr-chip').click()); await p.waitForTimeout(900); await p.screenshot({path:'e_mgr.png'});
await p.evaluate(()=>document.querySelector('#mgClose').click()); await p.waitForTimeout(700);
await p.evaluate(()=>{ __app.ADDR.splice(0); __app.HIST.splice(0); __app.S.sel=-1; __app.buildItems(false); __app.buildPins(); }); await p.waitForTimeout(1200);
const g=await p.evaluate(()=>{const pb=document.querySelector('#pb').getBoundingClientRect(), c=document.querySelector('#cta').getBoundingClientRect(); return Math.round(c.top-pb.bottom)});
console.log('gap search→CTA', g); await p.screenshot({path:'e_card.png'}); console.log(errs); await b.close();})();
