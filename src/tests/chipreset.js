// chips scrolled by hand glide back to the start after 5 s untouched (and a new touch postpones it)
const ROOT = 'file://' + require('path').resolve(__dirname, '..', '..') + '/';
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch(); const ctx=await b.newContext({...devices['iPhone 13']}); const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.goto(ROOT+'index.html?open'); await p.waitForFunction(()=>window.READY); await p.waitForTimeout(2800);
const c=await ctx.newCDPSession(p); const touch=(type,x,y)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
const drag=async(x0,x1,y)=>{await touch('touchStart',x0,y); for(let i=1;i<=6;i++){await touch('touchMove',x0+(x1-x0)*i/6,y); await p.waitForTimeout(12);} await touch('touchEnd');};
const Y=await p.evaluate(()=>__app.YS().YCOL+144+16+__app.S.cd);
const cs=()=>p.evaluate(()=>Math.round(__app.cs[0]));
await drag(60,330,Y); await p.waitForTimeout(800); const a=await cs();
await p.waitForTimeout(3000); await drag(60,200,Y); await p.waitForTimeout(800); const b2=await cs();   // touched again at ~4 s → timer restarts
await p.waitForTimeout(3000); const c3=await cs();                                                   // 3.8 s after the 2nd touch: still scrolled
await p.waitForTimeout(2600); const d=await cs();                                                    // > 5 s: back home
console.log('after drag',a,'| 2nd drag',b2,'| +3.8s',c3,'| +6.4s',d, (a>0&&c3>0&&d===0)?'OK':'FAIL');
console.log(JSON.stringify(errs)); await b.close();})();
