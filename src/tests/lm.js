const ROOT = 'file://' + require('path').resolve(__dirname, '..', '..') + '/';   // repo root (index.html)
const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1440,height:900}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto(ROOT+'index.html?open'); await p.waitForFunction(()=>window.READY); await p.waitForTimeout(2800);
 const ph=await p.$('#phone');
 await p.evaluate(()=>{window.__pn=performance.now.bind(performance);});
 const at=async(t,name)=>{ await p.evaluate(t=>{const s=__app.S; performance.now=()=>s.lmT+t;},t); await p.waitForTimeout(120); await ph.screenshot({path:name}); };
 await p.evaluate(()=>{const Y=__app.YS(); __app.sy.set(Y.YEXP)}); await p.waitForTimeout(900);
 for (const t of [40,80,140,220,360,900]) await at(t,`lm_${t}.png`);
 await p.evaluate(()=>{performance.now=window.__pn;});
 await p.evaluate(()=>{const Y=__app.YS(); __app.sy.set(Y.YCOL)}); await p.waitForTimeout(900);
 for (const t of [30,70,120,200,500]) await at(t,`lc_${t}.png`);
 await p.evaluate(()=>{performance.now=window.__pn;});
 console.log(JSON.stringify(errs), await p.evaluate(()=>__app.S.lm)); await b.close();
})();
