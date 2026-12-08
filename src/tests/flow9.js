const ROOT = 'file://' + require('path').resolve(__dirname, '..', '..') + '/';   // repo root (index.html)
const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1440,height:900}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await p.goto(ROOT+'index.html?open'); await p.waitForFunction(()=>window.READY); await p.waitForTimeout(2800);
 const ph=await p.$('#phone'); const shot=n=>ph.screenshot({path:n+'.png'});
 await shot('d1_col');
 await p.click('#pb'); await p.waitForTimeout(700); await shot('d2_search');
 for (const k of ['پ','و','ن']) { await p.click(`#kbRows .k[data-k="${k}"]`); await p.waitForTimeout(60); }
 await p.waitForTimeout(500); await shot('d3_query');
 await p.click('#kbRows .k[data-k="go"]'); await p.waitForTimeout(1600); await shot('d4_after');
 await p.click('#gpsT'); await p.waitForTimeout(900); await shot('d5_gps');
 console.log(JSON.stringify(errs)); await b.close();
})();
