const ROOT = 'file://' + require('path').resolve(__dirname, '..', '..') + '/';   // repo root (index.html)
// paint the page with scripts disabled = what you see before the app script runs
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch(); for(const [dev,opt] of [['desk',{viewport:{width:1440,height:900}}],['mob',{...devices['iPhone 13']}]]){
 for (const js of [false,true]) { const ctx=await b.newContext({...opt, javaScriptEnabled:js}); const p=await ctx.newPage(); await p.goto(ROOT+'index.html'); await p.waitForTimeout(js?150:300);
 const r=await p.evaluate(()=>{const e=document.querySelector('#phone').getBoundingClientRect(); return [Math.round(e.left),Math.round(e.top),Math.round(e.width),Math.round(e.height)]});
 await p.screenshot({path:`early_${dev}_${js?'js':'nojs'}.png`}); console.log(dev, js?'with js':'before js', r); await ctx.close(); } } await b.close();})();
