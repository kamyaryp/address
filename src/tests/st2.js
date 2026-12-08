const ROOT = 'file://' + require('path').resolve(__dirname, '..', '..') + '/';   // repo root (index.html)
const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto(ROOT+'index.html?open'); await p.waitForFunction(()=>window.READY); await p.waitForTimeout(2800);
 const ph=await p.$('#phone'); const cdp=await p.context().newCDPSession(p); await cdp.send('Animation.enable');
 const R=0.1; await cdp.send('Animation.setPlaybackRate',{playbackRate:R});
 const shots=async(pre,ts)=>{const t0=Date.now(); for(const t of ts){const w=t/R-(Date.now()-t0); if(w>0) await p.waitForTimeout(w); await ph.screenshot({path:`${pre}_${t}.png`});}};
 await p.evaluate(()=>{ window.__TS=10; });
 await p.click('#pb'); await shots('o',[60,150,260,420,700]);
 await cdp.send('Animation.setPlaybackRate',{playbackRate:1}); await p.waitForTimeout(800);
 await cdp.send('Animation.setPlaybackRate',{playbackRate:R});
 await p.waitForTimeout(5000); await p.click('#sBack',{force:true}); await shots('c',[80,200,340,500,640,760]);
 console.log(JSON.stringify(errs)); await b.close();
})();
