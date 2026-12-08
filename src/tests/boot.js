const ROOT = 'file://' + require('path').resolve(__dirname, '..', '..') + '/';   // repo root (index.html)
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch(); for(const dev of ['desk','mob']){ const ctx=await b.newContext(dev==='mob'?{...devices['iPhone 13']}:{viewport:{width:900,height:900}}); const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
const t0=Date.now(); p.goto(ROOT+'index.html'); const shots=[];
for(let i=0;i<14;i++){ await p.waitForTimeout(i<6?120:300); try{ await p.screenshot({path:`film/boot_${dev}_${String(i).padStart(2,'0')}.png`}); shots.push([`film/boot_${dev}_${String(i).padStart(2,'0')}.png`, Date.now()-t0]); }catch(e){} }
require('fs').writeFileSync(`film/boot_${dev}.json`,JSON.stringify(shots));
console.log(dev, 'splash gone', await p.evaluate(()=>!document.querySelector('#splash')), errs); await ctx.close(); } await b.close();})();
