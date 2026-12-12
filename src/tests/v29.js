const ROOT = 'file://' + require('path').resolve(__dirname, '..', '..') + '/';   // repo root (index.html)
const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1440,height:900},deviceScaleFactor:2});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto(ROOT+'index.html?open'); await p.waitForFunction(()=>window.READY); await p.waitForTimeout(8000);
 const hintOn=()=>p.evaluate(()=>document.querySelector('#hint').classList.contains('on'));
 console.log('hint after 8s:', await hintOn());
 const ph=await p.$('#phone'); const bb=await ph.boundingBox(); const sc=bb.width/390;
 // scroll card chips to the end
 await p.evaluate(()=>{ /* drive chip scroll */ }); 
 let x=bb.x+300*sc, y=bb.y+(844-230+110+16)*sc; await p.mouse.move(x,y); await p.mouse.down(); for(let i=1;i<=12;i++){await p.mouse.move(x+i*30,y);await p.waitForTimeout(16);} await p.mouse.up(); await p.waitForTimeout(800);
 console.log('card mask:', await p.evaluate(()=>document.querySelector('#items').style.maskImage));
 await ph.screenshot({path:'v29a.png'});
 // pan the map
 x=bb.x+200*sc; y=bb.y+400*sc; await p.mouse.move(x,y); await p.mouse.down(); for(let i=1;i<=6;i++){await p.mouse.move(x-10*i,y+5*i);await p.waitForTimeout(16);} await p.mouse.up(); await p.waitForTimeout(400);
 console.log('hint after pan:', await hintOn());
 await p.click('#pb'); await p.waitForTimeout(1000);
 console.log('nearby?', await p.evaluate(()=>!!document.querySelector('.s-h')), 'search mask:', await p.evaluate(()=>(document.querySelector('.s-addr')||{style:{}}).style.maskImage));
 await p.evaluate(()=>{const c=document.querySelector('.s-addr'); if(c) c.scrollLeft=-9999;}); await p.waitForTimeout(300);
 console.log('search mask at end:', await p.evaluate(()=>(document.querySelector('.s-addr')||{style:{}}).style.maskImage));
 await ph.screenshot({path:'v29b.png'});
 console.log(JSON.stringify(errs)); await b.close();
})();
