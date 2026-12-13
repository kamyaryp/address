const ROOT = 'file://' + require('path').resolve(__dirname, '..', '..') + '/';   // repo root (index.html)
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch(); const ctx=await b.newContext({...devices['iPhone 13']}); const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.goto(ROOT+'index.html?open'); await p.waitForFunction(()=>window.READY); await p.waitForTimeout(2800);
// scroll chips to the end
await p.evaluate(()=>{ const c=__app.cs; }); 
const c=await ctx.newCDPSession(p); const touch=async(type,x,y)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
const drag=async(x0,y0,x1,y1,steps,dt)=>{await touch('touchStart',x0,y0); for(let i=1;i<=steps;i++){await touch('touchMove',x0+(x1-x0)*i/steps,y0+(y1-y0)*i/steps); await p.waitForTimeout(dt);} await touch('touchEnd');};
const Y=await p.evaluate(()=>__app.YS());
const chipY = Y.YCOL + 144 + 16 + await p.evaluate(()=>__app.S.cd);   // chips sit at CH_TOP = 144 (under the card title)
for(let k=0;k<5;k++){ await drag(40,chipY,370,chipY,6,12); await p.waitForTimeout(250);} await p.waitForTimeout(900);
await p.screenshot({path:'m1_chips_end.png'});
// tap the manage chip
const r=await p.evaluate(()=>{const e=document.querySelector('.mgr-chip').getBoundingClientRect(); return [e.left+e.width/2,e.top+e.height/2, getComputedStyle(document.querySelector('.mgr-chip')).opacity]}); console.log('mgr chip', r);
console.log('hit', await p.evaluate(([x,y])=>{const e=document.elementFromPoint(x,y); return e? (e.className||e.tagName)+' / '+(e.parentElement.className||e.parentElement.id):null},[r[0],r[1]])); await p.evaluate(()=>{window.__ev=[]; const m=document.querySelector('.mgr-chip'); ['pointerdown','pointerup','click','touchstart','touchend'].forEach(t=>m.addEventListener(t,e=>__ev.push(t+(e.defaultPrevented?'!':'')),true)); document.addEventListener('click',e=>__ev.push('doc-click:'+(e.target.className||e.target.tagName)),true); document.addEventListener('pointerup',e=>__ev.push('doc-pu:'+(e.target.className||e.target.tagName)),true); document.addEventListener('pointercancel',e=>__ev.push('doc-pcancel'),true); document.addEventListener('gotpointercapture',e=>__ev.push('cap:'+(e.target.className||e.target.id)),true);}); await p.touchscreen.tap(r[0],r[1]); await p.waitForTimeout(900); console.log('events', await p.evaluate(()=>__ev.join(',')), 'dragged', await p.evaluate(()=>__app.S.dragged));
await p.screenshot({path:'m2_mgr.png'});
// drag first saved row grip down by 2 rows
const g=await p.evaluate(()=>{const e=document.querySelector('#mgSaved .mg-row .mg-g').getBoundingClientRect(); return [e.left+e.width/2,e.top+e.height/2]});
await p.mouse.move(g[0],g[1]); await p.mouse.down(); for(let i=1;i<=12;i++){ await p.mouse.move(g[0], g[1]+i*12.5); await p.waitForTimeout(16);} await p.screenshot({path:'m3_drag.png'}); await p.mouse.up(); await p.waitForTimeout(500);
console.log('order after drag:', await p.evaluate(()=>__app.ADDR.map(a=>a.title).join(' | ')));
await p.screenshot({path:'m4_after.png'});
// open menu on a row → edit
await p.evaluate(()=>document.querySelectorAll('#mgSaved .mg-m')[1].click()); await p.waitForTimeout(400); await p.screenshot({path:'m5_menu.png'});
await p.evaluate(()=>document.querySelector('#mgMenu [data-a=edit]').click()); await p.waitForTimeout(1400);
console.log('mode', await p.evaluate(()=>__app.S.mode));
await p.evaluate(()=>document.querySelector('#navBack') && document.querySelector('#navBack').click()); await p.waitForTimeout(1500);
console.log('after back: mgr open', await p.evaluate(()=>document.querySelector('#mgr').classList.contains('on')), 'mode', await p.evaluate(()=>__app.S.mode));
await p.screenshot({path:'m6_back.png'});
await p.evaluate(()=>document.querySelector('#mgClose').click()); await p.waitForTimeout(700);
// chips order on card
console.log('card chips order', await p.evaluate(()=>[...document.querySelectorAll('#items .it .tn')].map(e=>e.textContent).slice(0,4).join(' | ')));
// drag card up → search
await drag(195,Y.YCOL+30,195,Y.YCOL-90,8,16); await p.waitForTimeout(900);
console.log('search open after drag up:', await p.evaluate(()=>document.querySelector('#search').classList.contains('on')), 'sy', await p.evaluate(()=>__app.sy.x|0), 'YCOL', Y.YCOL);
await p.screenshot({path:'m7_search.png'});
console.log('errors', JSON.stringify(errs)); await b.close();})();
