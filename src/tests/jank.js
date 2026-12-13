const ROOT = 'file://' + require('path').resolve(__dirname, '..', '..') + '/';   // repo root (index.html)
const {chromium,devices}=require('playwright');
(async()=>{
 const b=await chromium.launch(); const ctx=await b.newContext({...devices['iPhone 13']}); const p=await ctx.newPage();
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto(ROOT+'index.html'); await p.waitForFunction(()=>window.READY); await p.waitForTimeout(1500);
 await p.frameLocator('#homeFrame').locator('.aq__edit, html:not(.ask) .sh__locBtn, html:not(.ask) .home__loc').locator('visible=true').first().tap(); await p.waitForTimeout(1600);
 console.log('home hidden while open:', await p.evaluate(()=>getComputedStyle(document.querySelector('#home')).visibility));
 console.log('close btn rect:', await p.evaluate(()=>{const r=document.querySelector('#navClose').getBoundingClientRect(); return [r.left,r.top,r.width]}));
 const c=await ctx.newCDPSession(p);
 const touch=async(type,x,y)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
 const drag=async(x,y0,y1,steps,dt)=>{await touch('touchStart',x,y0); for(let i=1;i<=steps;i++){await touch('touchMove',x,y0+(y1-y0)*i/steps); await p.waitForTimeout(dt);} await touch('touchEnd');};
 const Y=await p.evaluate(()=>__app.YS());
 // small drag up (below threshold) → springs back, no search
 await drag(195,Y.YCOL+30,Y.YCOL+18,4,16); await p.waitForTimeout(700);
 console.log('tiny drag: search', await p.evaluate(()=>document.querySelector('#search').classList.contains('on')), 'sy back', await p.evaluate(()=>Math.round(__app.sy.x))===Y.YCOL);
 // record sy per frame on a real drag up → search opens, card never jumps
 await p.evaluate(()=>{window.__s=[];const f=()=>{__s.push(__app.sy.x);if(__s.length<90)requestAnimationFrame(f)};requestAnimationFrame(f)});
 await drag(195,Y.YCOL+30,Y.YCOL-120,8,16); await p.waitForTimeout(1200);
 const S1=await p.evaluate(()=>__s); const d=S1.slice(1).map((v,i)=>Math.abs(v-S1[i]));
 console.log('drag up: search open', await p.evaluate(()=>document.querySelector('#search').classList.contains('on')), 'max lift', Math.round(Y.YCOL-Math.min(...S1)), 'max per-frame jump', Math.max(...d).toFixed(1));
 await p.evaluate(()=>document.querySelector('#sBack').click()); await p.waitForTimeout(1200);
 // manager: open, resize, close
 await p.evaluate(()=>document.querySelector('.mgr-chip').click()); await p.waitForTimeout(800);
 await p.setViewportSize({width:390,height:700}); await p.waitForTimeout(400); await p.setViewportSize({width:390,height:664}); await p.waitForTimeout(400);
 console.log('mgr survives resize:', await p.evaluate(()=>document.querySelector('#mgr').classList.contains('on') && Math.abs(document.querySelector('#mgr').getBoundingClientRect().top)<1));
 await p.evaluate(()=>document.querySelector('#mgClose').click()); await p.waitForTimeout(700);
 await p.tap('#navClose'); await p.waitForTimeout(1400);
 console.log('home visible after close:', await p.evaluate(()=>getComputedStyle(document.querySelector('#home')).visibility));
 console.log('errors', JSON.stringify(errs)); await b.close();
})();
