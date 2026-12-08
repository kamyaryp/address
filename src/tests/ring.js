const ROOT = 'file://' + require('path').resolve(__dirname, '..', '..') + '/';   // repo root (index.html)
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch(); const ctx=await b.newContext({...devices['iPhone 13']}); const p=await ctx.newPage();
await p.goto(ROOT+'index.html?open'); await p.waitForFunction(()=>window.READY); await p.waitForTimeout(3000);
const cdp=await ctx.newCDPSession(p);
await p.evaluate(()=>{ window.__ringNow = ()=>{}; });
// trigger the ring by selecting another chip (land → ring)
await p.evaluate(()=>document.querySelectorAll('#items .it')[0].click()); 
for(let i=0;i<10;i++){ await p.waitForTimeout(i==0?700:110); await p.screenshot({path:`film/ring_${i}.png`, clip:{x:110,y:210,width:170,height:120}}); }
await b.close();})();
