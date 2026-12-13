const ROOT = 'file://' + require('path').resolve(__dirname, '..', '..') + '/';   // repo root (index.html)
const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1280,height:900},deviceScaleFactor:2});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto(ROOT+'index.html'); await p.waitForFunction(()=>window.READY); await p.waitForTimeout(3000);
 const ph=await p.$('#phone'); console.log('mode', await p.evaluate(()=>__app.S.mode)); await ph.screenshot({path:'home0.png'});
 const fr=p.frameLocator('#homeFrame');
 console.log('addr text', await fr.locator('.sh__addressText').first().textContent());
 await fr.locator('.aq__edit, html:not(.ask) .sh__locBtn, html:not(.ask) .home__loc').locator('visible=true').first().click(); await p.waitForTimeout(250); await ph.screenshot({path:'home1.png'}); await p.waitForTimeout(1300);
 console.log('after tap', await p.evaluate(()=>__app.S.mode)); await ph.screenshot({path:'home2.png'});
 // pick «خانه» chip and confirm
 await p.evaluate(()=>__app.selectSaved(0)); await p.waitForTimeout(1500); await p.click('#cta'); await p.waitForTimeout(1800);
 console.log('after confirm', await p.evaluate(()=>__app.S.mode), await fr.locator('.sh__addressText').first().textContent());
 await ph.screenshot({path:'home3.png'});
 console.log(JSON.stringify(errs)); await b.close();
})();
