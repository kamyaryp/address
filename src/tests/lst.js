const ROOT = 'file://' + require('path').resolve(__dirname, '..', '..') + '/';   // repo root (index.html)
const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1440,height:900},deviceScaleFactor:2});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto(ROOT+'index.html?open'); await p.waitForFunction(()=>window.READY); await p.waitForTimeout(2700);
 const ph=await p.$('#phone');
 await p.evaluate(()=>{const Y=__app.YS(); __app.sy.set(Y.YEXP)}); await p.waitForTimeout(1000); await ph.screenshot({path:'l_exp.png'});
 await p.evaluate(()=>{const Y=__app.YS(); __app.sy.snap(Y.YCOL-(Y.YCOL-Y.YEXP)*.5); __app.sy.t=__app.sy.x;}); await p.waitForTimeout(60); await ph.screenshot({path:'l_mid.png'});
 await p.evaluate(()=>{const Y=__app.YS(); __app.sy.set(Y.YCOL)}); await p.waitForTimeout(900);
 await p.evaluate(()=>__app.openForm('new')); await p.waitForTimeout(1300); await ph.screenshot({path:'l_form.png'});
 await p.focus('#inTitle'); await p.keyboard.type('باشگاه'); await p.waitForTimeout(300); await ph.screenshot({path:'l_form2.png'});
 await p.evaluate(()=>document.querySelector('#fClose').click()); await p.waitForTimeout(900); await p.evaluate(()=>__app.openForm('edit',0)); await p.waitForTimeout(1500); await ph.screenshot({path:'l_edit.png'});
 console.log(JSON.stringify(errs)); await b.close();
})();
