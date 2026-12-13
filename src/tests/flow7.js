const ROOT = 'file://' + require('path').resolve(__dirname, '..', '..') + '/';   // repo root (index.html)
const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch(); let p=await b.newPage({viewport:{width:1440,height:900}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await p.goto(ROOT+'index.html?open'); await p.waitForFunction(()=>window.READY); await p.waitForTimeout(2700);
 const ph=await p.$('#phone'); const shot=n=>ph.screenshot({path:n+'.png'}); const bb=await ph.boundingBox(); const sc=bb.width/390;
 await p.evaluate(()=>{const Y=__app.YS(); __app.sy.set(Y.YEXP)}); await p.waitForTimeout(900); await shot('y1_list');
 await p.mouse.move(bb.x+200*sc,bb.y+500*sc); await p.mouse.wheel(0,400); await p.waitForTimeout(500); await shot('y2_list2');
 await p.evaluate(()=>{const Y=__app.YS(); __app.sy.set(Y.YCOL)}); await p.waitForTimeout(900);
 let x=bb.x+200*sc,y=bb.y+300*sc; await p.mouse.move(x,y); await p.mouse.down(); for(let i=1;i<=8;i++){await p.mouse.move(x-10*i*sc,y+6*i*sc);await p.waitForTimeout(16);} await p.waitForTimeout(80); await p.mouse.up(); await p.waitForTimeout(1000);
 await p.click('#cta'); await p.waitForTimeout(1000); await shot('y3_form');
 await p.click('#sugs .sug[data-k="work"]'); await p.waitForTimeout(400); await shot('y4_sug');
 await p.click('#sugs .sug[data-k="other"]'); await p.waitForTimeout(500); await p.click('#inTitle'); await p.keyboard.press('Control+A'); await p.keyboard.press('Backspace'); await p.evaluate(()=>{const i=document.getElementById('inTitle'); i.value='باشگاه یوگا'; i.dispatchEvent(new Event('input'))}); await p.waitForTimeout(300); await shot('y5_typed');
 await p.click('#fClose'); await p.waitForTimeout(900); await shot('y6_closed');
 await p.click('#cta'); await p.waitForTimeout(1000); await p.click('#cta'); await p.waitForTimeout(1800); await shot('y7_home_untitled');
 console.log(await p.evaluate(()=>__app.ADDR.length+' titled, sel '+__app.S.homeId));
 await p.frameLocator('#homeFrame').locator('.aq__edit, html:not(.ask) .sh__locBtn, html:not(.ask) .home__loc').locator('visible=true').first().click(); await p.waitForTimeout(1800); await shot('y8_reopen');
 await p.close();
 p=await b.newPage({viewport:{width:420,height:600}}); p.on('pageerror',e=>errs.push(e.message));
 await p.goto(ROOT+'index.html?open'); await p.waitForFunction(()=>window.READY); await p.waitForTimeout(2600);
 await p.evaluate(()=>__app.openForm('edit', __app.S.sel)); await p.waitForTimeout(1500); await p.screenshot({path:'y9_small.png'});
 console.log(JSON.stringify(errs)); await b.close();
})();
