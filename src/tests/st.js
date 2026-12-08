const ROOT = 'file://' + require('path').resolve(__dirname, '..', '..') + '/';   // repo root (index.html)
const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto(ROOT+'index.html?open'); await p.waitForFunction(()=>window.READY); await p.waitForTimeout(2800);
 const ph=await p.$('#phone'); const bb=await ph.boundingBox(); const sc=bb.width/390;
 const at=(x,y)=>[bb.x+x*sc,bb.y+y*sc];
 const shots=async(pre,ts)=>{let last=0; for(const t of ts){await p.waitForTimeout(t-last); last=t; await ph.screenshot({path:`${pre}_${t}.png`});}};
 await p.click('#pb'); await shots('o',[40,120,220,360,800]);
 await p.evaluate(()=>document.querySelector('#sRes').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))); await p.waitForTimeout(600); await ph.screenshot({path:'k_off.png'});
 await p.click('#sBox'); await p.waitForTimeout(600); await ph.screenshot({path:'k_on.png'});
 await p.click('#sBack'); await shots('c',[60,160,280,600]);
 console.log(JSON.stringify(errs)); await b.close();
})();
