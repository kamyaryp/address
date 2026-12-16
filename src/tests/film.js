const ROOT = 'file://' + require('path').resolve(__dirname, '..', '..') + '/';   // repo root (index.html)
// slow-motion filmstrip of home → picker (and back). usage: SLOW=12 N=36 node film.js [mob|desk] [open|close|…|pan|ask|askin|reask|pickclose] [tag]
const {chromium,devices}=require('playwright'); const fs=require('fs');
require('fs').mkdirSync('film',{recursive:true});
const SLOW=Number(process.env.SLOW||12);
(async()=>{
 const dev=process.argv[2]||'mob', what=process.argv[3]||'open', tag=process.argv[4]||'';
 const b=await chromium.launch();
 const ctx=await b.newContext(dev==='mob'?{...devices['iPhone 13']}:{viewport:{width:900,height:900}});
 const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{ window.__slow=1; const pn=performance.now.bind(performance); let base=null, vb=0;
   window.__setSlow=s=>{ vb=performance.now(); base=pn(); window.__slow=s; };
   performance.now=()=>{ if(base===null) return pn(); return vb+(pn()-base)/window.__slow; };
   const raf=window.requestAnimationFrame.bind(window); window.requestAnimationFrame=f=>raf(()=>f(performance.now()));
   const st=window.setTimeout.bind(window); window.setTimeout=(f,d,...a)=>st(f,(d||0)*window.__slow,...a);
 });
 await p.goto(ROOT+(process.env.FILE||'index.html')+(what==='open'||what==='ask'||what==='askin'||what==='reask'||what==='pickclose'?'':'?open')); await p.waitForFunction(()=>window.READY); await p.waitForTimeout(what==='open'||what==='ask'||what==='askin'||what==='reask'||what==='pickclose'?2500:3500);
 const SETUP={unlist:()=>__app.sy.set(__app.YS().YEXP,380,36), unsearch:()=>document.querySelector('#pb').click(), unform:()=>__app.openForm('new'), unmgr:()=>document.querySelector('.mgr-chip').click()};
 if(what==='askin'||what==='reask'){ await p.frameLocator('#homeFrame').locator('.aq__chip').nth(1).evaluate(el=>el.click()); await p.waitForTimeout(1500); }
 if(what==='pickclose'){ await p.frameLocator('#homeFrame').locator('.aq__edit').evaluate(el=>el.click()); await p.waitForTimeout(1500); await p.evaluate(()=>__app.selectSaved(1)); await p.waitForTimeout(2000); }   /* picker opened from the card, an address chosen; filmed: confirm → straight into the line */
 if(SETUP[what]){ await p.evaluate(SETUP[what]); await p.waitForTimeout(1500); }
 const cdp=await ctx.newCDPSession(p); await cdp.send('Animation.enable');
 await cdp.send('Animation.setPlaybackRate',{playbackRate:1/SLOW});
 await p.evaluate(s=>__setSlow(s),SLOW);
 const shots=[]; const t0=Date.now();
 if(what==='open'){ await p.frameLocator('#homeFrame').locator('.aq__edit, html:not(.ask) .sh__locBtn, html:not(.ask) .home__loc').first().evaluate(el=>el.click()); }
 else if(what==='reask') { await p.frameLocator('#homeFrame').locator('html:not(.ask) .sh__locBtn').evaluate(el=>el.click()); }
 else if(what==='askin') { await p.evaluate(()=>document.querySelector('#replay').click()); }
 else if(what==='ask') { await p.frameLocator('#homeFrame').locator('.aq__chip').nth(1).evaluate(el=>el.click()); }
 else if(what==='pickclose') { await p.evaluate(()=>document.querySelector('#cta').click()); }
 else if(what==='close') { await p.evaluate(()=>document.querySelector('#navClose').click()); }
 else if(what==='list') { await p.evaluate(()=>__app.sy.set(__app.YS().YEXP,380,36)); }
 else if(what==='unlist') { await p.evaluate(()=>document.querySelector('#lhClose').click()); }
 else if(what==='search') { await p.evaluate(()=>document.querySelector('#pb').click()); }
 else if(what==='unsearch') { await p.evaluate(()=>document.querySelector('#sBack').click()); }
 else if(what==='form') { await p.evaluate(()=>__app.openForm('new')); }
 else if(what==='unform') { await p.evaluate(()=>document.querySelector('#fClose').click()); }
 else if(what==='mgr') { await p.evaluate(()=>document.querySelector('.mgr-chip').click()); }
 else if(what==='unmgr') { await p.evaluate(()=>document.querySelector('#mgClose').click()); }
 else if(what==='pan') { const r=await p.evaluate(()=>{const b=document.querySelector('#phone').getBoundingClientRect(); return [b.x+b.width/2, b.y+b.height*.35]}); await p.mouse.move(r[0],r[1]); await p.mouse.down(); for(let i=1;i<=12;i++){ await p.mouse.move(r[0]-i*6,r[1]+i*4); } await p.mouse.up(); }
 else if(what==='chip') { await p.evaluate(()=>document.querySelectorAll('#items .it')[0].click()); }
 if(process.env.SKIP) await p.waitForTimeout(Number(process.env.SKIP)*SLOW);
 for(let i=0;i<Number(process.env.N||36);i++){ const t=(Date.now()-t0)/SLOW; const f=`film/${dev}_${what}${tag}_${String(i).padStart(2,'0')}.png`; await p.screenshot({path:f}); const st=await p.evaluate(()=>{const r=document.querySelector('#cpin').getBoundingClientRect(); const sh=document.querySelector('#sheet').getBoundingClientRect(); return {pin:Math.round(r.top), sy:Math.round(__app.sy.x), sheetTop:Math.round(sh.top), cam:[__app.cam.x|0,__app.cam.y|0,__app.cam.z.toFixed(2)], clip:document.querySelector('#modal').style.clipPath.slice(0,40), mo:document.querySelector('#modal').style.opacity}}); shots.push([f,t,st]); if(process.env.LOG) console.log(t.toFixed(0), JSON.stringify(st)); }
 fs.writeFileSync(`film/${dev}_${what}${tag}.json`,JSON.stringify(shots)); console.log('errors',JSON.stringify(errs)); await b.close();
})();
