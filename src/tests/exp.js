const ROOT = 'file://' + require('path').resolve(__dirname, '..', '..') + '/';   // repo root (index.html)
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch(); for(const dev of ['desk','mob']){ const ctx=await b.newContext(dev==='mob'?{...devices['iPhone 13']}:{viewport:{width:900,height:900},deviceScaleFactor:2}); const p=await ctx.newPage();
await p.goto(ROOT+'index.html?open'); await p.waitForFunction(()=>window.READY); await p.waitForTimeout(3000);
await p.evaluate(()=>__app.sy.set(__app.YS().YEXP,380,36)); await p.waitForTimeout(1500);
await p.screenshot({path:`exp_${dev}.png`}); await ctx.close(); } await b.close();})();
