const ROOT = 'file://' + require('path').resolve(__dirname, '..', '..') + '/';   // repo root (index.html)
const {chromium,devices}=require('playwright');
(async()=>{
 const b=await chromium.launch(); const errs=[];
 for (const [name,opt] of [['d700',{viewport:{width:1280,height:700}}],['d1000',{viewport:{width:1280,height:1000}}],['iph',{...devices['iPhone 13']}]]) {
  const c=await b.newContext(opt); const p=await c.newPage(); p.on('pageerror',e=>errs.push(name+':'+e.message));
  await p.goto(ROOT+'index.html?open'); await p.waitForFunction(()=>window.READY); await p.waitForTimeout(3000);
  console.log(name, await p.evaluate(()=>{const r=document.querySelector('#phone').getBoundingClientRect(); return [r.width,r.height, getComputedStyle(document.body).backgroundColor, getComputedStyle(document.querySelector('#phone')).borderRadius]}));
  await p.screenshot({path:`fit_${name}.png`});
  if (name==='d700') { await p.setViewportSize({width:1280,height:620}); await p.waitForTimeout(500); console.log('resized', await p.evaluate(()=>document.querySelector('#phone').getBoundingClientRect().height)); await p.screenshot({path:'fit_d620.png'}); }
  await c.close();
 }
 console.log(JSON.stringify(errs)); await b.close();
})();
