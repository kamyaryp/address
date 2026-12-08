const ROOT = 'file://' + require('path').resolve(__dirname, '..', '..') + '/';   // repo root (index.html)
const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1440,height:900},deviceScaleFactor:2});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto(ROOT+'index.html?open'); await p.waitForFunction(()=>window.READY); await p.waitForTimeout(2800);
 const ph=await p.$('#phone');
 const kb=()=>p.evaluate(()=>[document.querySelector('#modal').className, getComputedStyle(document.querySelector('#kb')).transform]);
 await p.click('#pb'); await p.waitForTimeout(150); console.log('search 150ms', JSON.stringify(await kb())); await p.waitForTimeout(800); console.log('search open', JSON.stringify(await kb())); await ph.screenshot({path:'fk1.png'});
 await p.click('#sBack'); await p.waitForTimeout(1000); console.log('closed', JSON.stringify(await kb()));
 await p.evaluate(()=>__app.openForm('new')); await p.waitForTimeout(1200);
 await p.click('#inPlate'); await p.waitForTimeout(900); console.log('form focus', JSON.stringify(await kb())); await ph.screenshot({path:'fk2.png'});
 await p.click('#kbRows .k[data-k="۱"]'); await p.click('#kbRows .k[data-k="۲"]'); console.log('plate=', await p.inputValue('#inPlate'));
 await p.click('#kbRows .k[data-k="go"]'); await p.waitForTimeout(300); console.log('active', await p.evaluate(()=>document.activeElement.id));
 await p.click('#sugs .sug[data-k="other"]'); await p.waitForTimeout(600); await p.click('#inTitle'); await p.waitForTimeout(500);   /* the title field only shows under «سایر» */ await p.click('#kbRows .k[data-k="ب"]'); console.log('title=', await p.inputValue('#inTitle'));
 await ph.screenshot({path:'fk3.png'});
 await p.evaluate(()=>document.activeElement.blur()); await p.waitForTimeout(900); console.log('blurred', JSON.stringify(await kb()));
 console.log(JSON.stringify(errs)); await b.close();
})();
