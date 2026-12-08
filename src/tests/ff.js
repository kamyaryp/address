const ROOT = 'file://' + require('path').resolve(__dirname, '..', '..') + '/';   // repo root (index.html)
const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1440,height:900},deviceScaleFactor:2});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto(ROOT+'index.html?open'); await p.waitForFunction(()=>window.READY); await p.waitForTimeout(2700);
 const ph=await p.$('#phone');
 const st=()=>p.evaluate(()=>({k:__app.S.formKind,t:document.querySelector('#fTitle').textContent,addr:inAddr.value,plate:inPlate.value,title:inTitle.value}));
 // move off the saved place, open new form
 await p.evaluate(()=>{__app.flyTo(__app.cam.x+120,__app.cam.y+60,__app.cam.z,300,()=>__app.settle())}); await p.waitForTimeout(1200);
 await p.evaluate(()=>__app.openForm('new')); await p.waitForTimeout(1200); console.log('new',JSON.stringify(await st()));
 await p.fill('#inPlate','۷');
 // drag the map in the form
 const bb=await ph.boundingBox(), sc=bb.width/390; let x=bb.x+200*sc,y=bb.y+200*sc; await p.mouse.move(x,y); await p.mouse.down(); for(let i=1;i<=8;i++){await p.mouse.move(x-12*i*sc,y+5*i*sc);await p.waitForTimeout(16);} await p.mouse.up(); await p.waitForTimeout(1400);
 console.log('panned',JSON.stringify(await st())); await ph.screenshot({path:'f1.png'});
 // go to a saved place (خانه)
 await p.evaluate(()=>{const a=__app.ADDR[0]; __app.flyTo(a.x+3,a.y+2,__app.cam.z,500,()=>__app.settle())}); await p.waitForTimeout(1600);
 console.log('saved',JSON.stringify(await st())); await ph.screenshot({path:'f2.png'});
 await p.evaluate(()=>{__app.flyTo(__app.cam.x+150,__app.cam.y+80,__app.cam.z,400,()=>__app.settle())}); await p.waitForTimeout(1500);
 console.log('away',JSON.stringify(await st()));
 console.log(JSON.stringify(errs)); await b.close();
})();
