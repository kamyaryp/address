const ROOT = 'file://' + require('path').resolve(__dirname, '..', '..') + '/';   // repo root (index.html)
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch(); for(const dev of ['desk','mob']){ const ctx=await b.newContext(dev==='mob'?{...devices['iPhone 13']}:{viewport:{width:900,height:900},deviceScaleFactor:2}); const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.goto(ROOT+'index.html?open'); await p.waitForFunction(()=>window.READY); await p.waitForTimeout(2800);
await p.evaluate(()=>document.querySelector('#pb').click()); await p.waitForTimeout(1200);
const has=await p.evaluate(()=>!!document.querySelector('.s-chip.mgr')); await p.evaluate(()=>document.querySelector('.s-chip.mgr').click()); await p.waitForTimeout(900);
const top=await p.evaluate(()=>{const r=document.querySelector('#mgr').getBoundingClientRect(); const el=document.elementFromPoint(r.left+r.width/2, r.top+200); return [Math.round(r.top), !!(el&&el.closest('#mgr'))]});
await p.screenshot({path:`mg_${dev}.png`});
await p.evaluate(()=>document.querySelector('#mgClose').click()); await p.waitForTimeout(800);
console.log(dev,'search chip', has, 'mgr on top', top, 'search still open', await p.evaluate(()=>document.querySelector('#search').classList.contains('on')));
// delete all saved → chip disappears
await p.evaluate(()=>{ __app.ADDR.splice(0); }); await p.evaluate(()=>document.querySelector('#sBack').click()); await p.waitForTimeout(1000);
console.log(dev,'no saved → chip opacity', await p.evaluate(()=>getComputedStyle(document.querySelector('.mgr-chip')).opacity), errs); await ctx.close(); } await b.close();})();
