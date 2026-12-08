const ROOT = 'file://' + require('path').resolve(__dirname, '..', '..') + '/';   // repo root (index.html)
const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1440,height:900},deviceScaleFactor:2});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto(ROOT+'index.html?open'); await p.waitForFunction(()=>window.READY); await p.waitForTimeout(2700);
 const ph=await p.$('#phone'); await ph.screenshot({path:'d0.png'});
 await p.evaluate(()=>{const Y=__app.YS(); __app.sy.set(Y.YEXP)}); await p.waitForTimeout(1000);
 console.log('cta',await p.textContent('#ctaL')); await ph.screenshot({path:'d1.png'});
 const n0=await p.evaluate(()=>document.querySelectorAll('.it').length);
 await p.evaluate(()=>{document.querySelectorAll('.it .it-m')[2].click(); document.querySelector('#rowMenu [data-a=del]').click();}); await p.waitForTimeout(900); await ph.screenshot({path:'d2.png'});
 const n1=await p.evaluate(()=>[document.querySelectorAll('.it').length,__app.S.sel]);
 await p.click('#toastAct'); await p.waitForTimeout(900);
 const n2=await p.evaluate(()=>[document.querySelectorAll('.it').length,__app.S.sel]);
 console.log(n0,JSON.stringify(n1),JSON.stringify(n2));
 await p.click('#cta'); await p.waitForTimeout(1600); console.log('after add',await p.textContent('#ctaL'), await p.evaluate(()=>__app.S.list)); await ph.screenshot({path:'d3.png'});
 console.log(JSON.stringify(errs)); await b.close();
})();
