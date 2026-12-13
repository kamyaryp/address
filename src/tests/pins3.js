const ROOT = 'file://' + require('path').resolve(__dirname, '..', '..') + '/';   // repo root (index.html)
const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1440,height:900}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto(ROOT+'index.html?open'); await p.waitForFunction(()=>window.READY); await p.waitForTimeout(2700);
 const n=()=>p.evaluate(()=>document.querySelectorAll('.spin').length);
 console.log('pins before',await n());
 await p.evaluate(()=>{__app.S.panHint=false;__app.cam.x+=300;__app.settle&&__app.settle();});   // counts as the first pan, so the CTA may show await p.waitForTimeout(1500);
 await p.click('#cta'); await p.waitForTimeout(1200);
 await p.evaluate(()=>window.saveForm?saveForm():null).catch(()=>{});
 await p.click('#cta'); await p.waitForTimeout(2500);
 console.log('pins after untitled add',await n(), await p.evaluate(()=>__app.S.sel));
 console.log(JSON.stringify(errs)); await b.close();
})();
