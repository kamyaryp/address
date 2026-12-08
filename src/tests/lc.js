const ROOT = 'file://' + require('path').resolve(__dirname, '..', '..') + '/';   // repo root (index.html)
const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1440,height:900},deviceScaleFactor:2});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto(ROOT+'index.html?open&kb=app'); await p.waitForFunction(()=>window.READY); await p.waitForTimeout(2800);
 const ph=await p.$('#phone');
 await p.evaluate(()=>{const Y=__app.YS(); __app.sy.set(Y.YEXP)}); await p.waitForTimeout(1100); await ph.screenshot({path:'lc1.png'});
 await p.click('#lhClose'); await p.waitForTimeout(1100); await ph.screenshot({path:'lc2.png'});
 // focus check: click search, immediately check activeElement
 await p.click('#pb'); await p.waitForTimeout(100); const f1=await p.evaluate(()=>document.activeElement.id); await p.waitForTimeout(800); const f2=await p.evaluate(()=>document.activeElement.id);
 console.log('focus during open:',f1,'after:',f2);
 // touch emulation
 const c=await b.newContext({...require('playwright').devices['iPhone 13']}); const m=await c.newPage(); await m.goto(ROOT+'index.html?open&kb=app'); await m.waitForFunction(()=>window.READY); await m.waitForTimeout(2800);
 await m.tap('#pb'); await m.waitForTimeout(900); console.log('touch readOnly/focus:', await m.evaluate(()=>[document.querySelector('#sIn').readOnly, document.activeElement.id]));
 console.log(JSON.stringify(errs)); await b.close();
})();
