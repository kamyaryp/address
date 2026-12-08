const ROOT = 'file://' + require('path').resolve(__dirname, '..', '..') + '/';   // repo root (index.html)
const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1440,height:900},deviceScaleFactor:2});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto(ROOT+'index.html?open'); await p.waitForFunction(()=>window.READY); await p.waitForTimeout(2700);
 const ph=await p.$('#phone');
 await p.evaluate(()=>__app.openSearch()); await p.waitForTimeout(900); await ph.screenshot({path:'s1.png'});
 await p.evaluate(()=>{document.querySelector('#kb').style.display='none'; const r=document.querySelector('#sRes'); r.style.bottom='0'; r.scrollTop=9999;}); await p.waitForTimeout(400); await ph.screenshot({path:'s2.png'});
 console.log(JSON.stringify(errs)); await b.close();
})();
