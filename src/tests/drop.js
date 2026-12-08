const ROOT = 'file://' + require('path').resolve(__dirname, '..', '..') + '/';   // repo root (index.html)
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch(); const ctx=await b.newContext({...devices['iPhone 13']}); const p=await ctx.newPage();
await p.goto(ROOT+(process.env.FILE||'index.html')+'?open'); await p.waitForFunction(()=>window.READY); await p.waitForTimeout(3000);
// pan the map a bit, release → pin drops; record lift per frame
const c=await ctx.newCDPSession(p); const touch=async(type,x,y)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
await touch('touchStart',200,300); for(let i=1;i<=8;i++){ await touch('touchMove',200-i*6,300+i*3); await p.waitForTimeout(16);} await p.waitForTimeout(300);
await p.evaluate(()=>{ window.__L=[]; const st=document.querySelector('#cpBody').style; const f=()=>{ __L.push(st.transform); if(__L.length<70) requestAnimationFrame(f)}; requestAnimationFrame(f); });
await touch('touchEnd'); await p.waitForTimeout(1500);
const L=await p.evaluate(()=>__L.map(t=>{const m=t.match(/translateY\(([-\d.]+)px\) scale\(([\d.]+),\s*([\d.]+)\)/); return m?[+m[1],+m[3]]:null}).filter(Boolean));
console.log(await p.evaluate(()=>__L.slice(0,4)));const ys=L.map(x=>x[0]); const land=ys.findIndex(y=>y>=-0.5);
console.log((process.env.FILE||'new'),'frames to land', land, 'max overshoot px', Math.max(...ys).toFixed(2), 'min y-scale', Math.min(...L.map(x=>x[1])).toFixed(3));
await b.close();})();
