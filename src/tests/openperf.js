const ROOT = 'file://' + require('path').resolve(__dirname, '..', '..') + '/';   // repo root (index.html)
const {chromium,devices}=require('playwright');
(async()=>{
 const b=await chromium.launch(); const ctx=await b.newContext({...devices['iPhone 13']}); const p=await ctx.newPage();
 const cdp=await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate',{rate:Number(process.env.CPU||4)});
 await p.goto(ROOT+(process.env.FILE||'index.html')); await p.waitForFunction(()=>window.READY); await p.waitForTimeout(3500);
 await p.evaluate(()=>{ window.__ft=[]; let last=performance.now(); const f=t=>{ __ft.push(Math.round(t-last)); last=t; requestAnimationFrame(f); }; requestAnimationFrame(f); });
 for(let k=0;k<3;k++){
  await p.evaluate(()=>__ft.length=0);
  await p.evaluate(()=>{ __ft.length=0; document.querySelector('#homeFrame').contentDocument.querySelector('.sh__locBtn').click(); }); await p.waitForTimeout(1100);
  const o=await p.evaluate(()=>__ft.slice()); 
  await p.evaluate(()=>__ft.length=0); await p.evaluate(()=>document.querySelector('#navClose').click()); await p.waitForTimeout(900);
  const c=await p.evaluate(()=>__ft.slice());
  console.log('open',k, 'long',o.filter(x=>x>34).length, JSON.stringify(o.filter(x=>x>20)), '| close long', c.filter(x=>x>34).length, JSON.stringify(c.filter(x=>x>20)));
  await p.waitForTimeout(800);
 }
 await b.close();
})();
