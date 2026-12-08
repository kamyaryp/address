const ROOT = 'file://' + require('path').resolve(__dirname, '..', '..') + '/';   // repo root (index.html)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(); const p=await b.newPage({viewport:{width:900,height:900},deviceScaleFactor:2});
await p.goto(ROOT+(process.env.FILE||'index.html')+'?open'); await p.waitForFunction(()=>window.READY); await p.waitForTimeout(3500);
const r=await p.evaluate(()=>{const e=document.querySelector('#fabBg'); const r=e.getBoundingClientRect(); return [r.top,r.height, getComputedStyle(e.children[0]).maskImage||getComputedStyle(e.children[0]).webkitMaskImage]});
console.log(JSON.stringify(r)); const ph=await p.$('#phone'); await ph.screenshot({path:'blur_'+(process.env.TAG||'cur')+'.png'}); await b.close();})();
