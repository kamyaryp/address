const ROOT = 'file://' + require('path').resolve(__dirname, '..', '..') + '/';   // repo root (index.html)
const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch(); let p=await b.newPage({viewport:{width:1440,height:900}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await p.goto(ROOT+'index.html?open'); await p.waitForFunction(()=>window.READY); await p.waitForTimeout(2700);
 const ph=await p.$('#phone'); const shot=n=>ph.screenshot({path:n+'.png'}); const bb=await ph.boundingBox(); const sc=bb.width/390;
 await shot('a1_col');
 let x=bb.x+200*sc,y=bb.y+300*sc; await p.mouse.move(x,y); await p.mouse.down(); for(let i=1;i<=8;i++){await p.mouse.move(x-10*i*sc,y+6*i*sc);await p.waitForTimeout(16);} await p.waitForTimeout(80); await p.mouse.up(); await p.waitForTimeout(1000); await shot('a2_new');
 await p.evaluate(()=>{const Y=__app.YS(); __app.sy.snap(Y.YCOL-(Y.YCOL-Y.YEXP)*.5); __app.sy.t=__app.sy.x;}); await p.waitForTimeout(80); await shot('a3_mid');
 await p.evaluate(()=>{const Y=__app.YS(); __app.sy.set(Y.YEXP)}); await p.waitForTimeout(900); await shot('a4_exp');
 await p.evaluate(()=>{const Y=__app.YS(); __app.sy.set(Y.YCOL)}); await p.waitForTimeout(900);
 await p.click('#cta'); await p.waitForTimeout(1100); await shot('a5_form');
 await p.click('#fClose'); await p.waitForTimeout(900);
 await p.click('#gpsT'); await p.waitForTimeout(250); await shot('a6_gps_mid'); await p.waitForTimeout(700); await shot('a7_gps');
 await p.click('#locBtn'); await p.waitForTimeout(300); await shot('a8_gps_loc');
 await p.close();
 p=await b.newPage({viewport:{width:420,height:760}}); p.on('pageerror',e=>errs.push(e.message));
 await p.goto(ROOT+'index.html?gps=off&open'); await p.waitForFunction(()=>window.READY); await p.waitForTimeout(2900); await p.screenshot({path:'a9_mob.png'});
 console.log(JSON.stringify(errs)); await b.close();
})();
