const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch(); for (const dev of ['desk','mob']) { const ctx=await b.newContext(dev==='mob'?{...devices['iPhone 13']}:{viewport:{width:900,height:900}}); const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{ if(m.type()==='error') errs.push('console: '+m.text().slice(0,150)); });
await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForFunction(()=>window.READY); await p.waitForTimeout(3000);
console.log(dev,'origin', await p.evaluate(()=>window.origin));
const fr=p.frameLocator('#homeFrame'); console.log('home title text:', await fr.locator('.sh__addressText, .home__locPlace').first().textContent());
await fr.locator('.aq__edit, html:not(.ask) .sh__locBtn, html:not(.ask) .home__loc').locator('visible=true').first().click(); await p.waitForTimeout(1200);
console.log('mode after click:', await p.evaluate(()=>__app.S.mode));
await p.evaluate(()=>__app.selectSaved && 0);
// pick خانه chip and confirm
await p.evaluate(()=>document.querySelectorAll('#items .it')[0].click()); await p.waitForTimeout(1500);
await p.evaluate(()=>document.querySelector('#cta').click()); await p.waitForTimeout(2500);
console.log('mode after confirm:', await p.evaluate(()=>__app.S.mode), 'home text now:', await fr.locator('.sh__addressText, .home__locPlace').first().textContent());
await fr.locator('.aq__edit, html:not(.ask) .sh__locBtn, html:not(.ask) .home__loc').locator('visible=true').first().click(); await p.waitForTimeout(1200);
console.log('line → card again:', await fr.locator('.aq').count()===1 && await p.evaluate(()=>__app.S.mode)==='closed');
await fr.locator('.aq__edit').click(); await p.waitForTimeout(1200);
console.log('reopen mode (via ＋):', await p.evaluate(()=>__app.S.mode), 'errors', JSON.stringify(errs)); await ctx.close(); } await b.close();})();
