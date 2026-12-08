const ROOT = 'file://' + require('path').resolve(__dirname, '..', '..') + '/';   // repo root (index.html)
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch(); const p=await b.newPage({viewport:{width:900,height:900},deviceScaleFactor:3});
await p.goto(ROOT+(process.env.FILE||'index.html')+'?open'); await p.waitForFunction(()=>window.READY); await p.waitForTimeout(3000);
const r=await p.evaluate(()=>{const e=document.querySelector('#items').getBoundingClientRect(); const it=document.querySelector('#items .it').getBoundingClientRect(); return {x:e.left, y:it.top-6, w:e.width, h:it.height+12}});
await p.screenshot({path:process.env.OUT||'icons_new.png', clip:{x:r.x,y:r.y,width:r.w,height:r.h}});
await p.evaluate(()=>__app.openForm('new')); await p.waitForTimeout(1400);
const s=await p.evaluate(()=>{const e=document.querySelector('#sugs').getBoundingClientRect(); return {x:e.left,y:e.top-4,width:e.width,height:e.height+8}});
await p.screenshot({path:(process.env.OUT||'icons_new.png').replace('.png','_sugs.png'), clip:s}); await b.close();})();
