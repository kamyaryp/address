const ROOT = 'file://' + require('path').resolve(__dirname, '..', '..') + '/';   // repo root (index.html)
const {chromium,devices}=require('playwright');
(async()=>{
 const b=await chromium.launch();
 for (const mode of ['desk','mob']) {
 const ctx= mode==='mob'? await b.newContext({...devices['iPhone 13']}) : await b.newContext({viewport:{width:1440,height:900}});
 const p=await ctx.newPage();
 await p.goto(ROOT+'index.html?open&kb=app'); await p.waitForFunction(()=>window.READY); await p.waitForTimeout(2800);
 await p.evaluate(()=>{ window.__bad=[]; setInterval(()=>{const s=document.querySelector('#search'), sh=document.querySelector('#sSheet'), kb=document.querySelector('#kb'); const top=parseFloat(getComputedStyle(sh).top); const kbUp=getComputedStyle(kb).transform==='none'||/, 0\)$/.test(getComputedStyle(kb).transform)&&!/335\)$/.test(getComputedStyle(kb).transform); if (s.classList.contains('on') && kbUp && top>200) window.__bad.push({t:performance.now()|0,cls:s.className,top}); },30); });
 const tap = async sel => { try { if (mode==='mob') await p.tap(sel,{force:true,timeout:500}); else await p.click(sel,{force:true,timeout:500}); } catch(e){} };
 const sels=['#pb','#pb','#sBack','#sRes','.s-chip.addr','#sBox','.s-row[data-user]'];
 let seed=7; const rnd=n=>{seed=(seed*16807)%2147483647; return seed%n;};
 for (let k=0;k<120;k++){ await tap(sels[rnd(sels.length)]); await p.waitForTimeout(rnd(700)); }
 await p.waitForTimeout(1500);
 const bad=await p.evaluate(()=>window.__bad); console.log(mode,'violations',bad.length, JSON.stringify(bad.slice(0,5)));
 await ctx.close(); }
 await b.close();
})();
