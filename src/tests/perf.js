const ROOT = 'file://' + require('path').resolve(__dirname, '..', '..') + '/';   // repo root (index.html)
const {chromium,devices}=require('playwright');
(async()=>{
 const b=await chromium.launch();
 const ctx=await b.newContext({...devices['iPhone 13']}); const p=await ctx.newPage();
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 const cdp=await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
 await p.goto(ROOT+'index.html'); await p.waitForFunction(()=>window.READY); await p.waitForTimeout(3500);
 await p.evaluate(()=>{ window.__ft=[]; let last=performance.now(); const f=t=>{ __ft.push(t-last); last=t; requestAnimationFrame(f); }; requestAnimationFrame(f); });
 const stat=async name=>{ const r=await p.evaluate(()=>{ const a=__ft.slice(1); __ft=[]; a.sort((x,y)=>x-y); const n=a.length; return {n, p50:a[n>>1]|0, p95:a[Math.floor(n*.95)]|0, max:a[n-1]|0, long:a.filter(x=>x>34).length}; }); console.log(name.padEnd(14), JSON.stringify(r)); };
 const vw=390, vh=664;
 await p.waitForTimeout(1000); await stat('idle-home');
 // scroll the embedded home
 for(let i=0;i<6;i++){ await p.mouse.wheel(0,250); await p.waitForTimeout(120);} await p.waitForTimeout(400); await stat('home-scroll');
 for(let i=0;i<6;i++){ await p.mouse.wheel(0,-250); await p.waitForTimeout(120);} await p.waitForTimeout(400);
 await p.frameLocator('#homeFrame').locator('.aq__edit, html:not(.ask) .sh__locBtn, html:not(.ask) .home__loc').locator('visible=true').first().tap(); await p.waitForTimeout(1600); await stat('open-modal');
 await p.waitForTimeout(1000); await stat('idle-modal');
 // pan map
 await p.mouse.move(200,300); await p.mouse.down(); for(let i=1;i<=20;i++){ await p.mouse.move(200-i*6,300+i*4); await p.waitForTimeout(16);} await p.mouse.up(); await p.waitForTimeout(1200); await stat('pan-map');
 // drag sheet up
 const cy=vh-150; await p.mouse.move(200,cy); await p.mouse.down(); for(let i=1;i<=20;i++){ await p.mouse.move(200,cy-i*20); await p.waitForTimeout(16);} await p.mouse.up(); await p.waitForTimeout(1200); await stat('sheet-up');
 for(let i=0;i<5;i++){ await p.mouse.wheel(0,120); await p.waitForTimeout(60);} await p.waitForTimeout(800); await stat('list-scroll');
 await p.evaluate(()=>{const Y=__app.YS(); __app.sy.set(Y.YCOL)}); await p.waitForTimeout(1200); await stat('sheet-down');
 await p.tap('#pb'); await p.waitForTimeout(1400); await stat('search-open');
 await p.tap('#sBack'); await p.waitForTimeout(1400); await stat('search-close');
 console.log(JSON.stringify(errs)); await b.close();
})();
