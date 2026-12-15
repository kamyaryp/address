// usability flags: ?recv=1 (recipient fields, required) and ?quick=1 (chip tap closes the picker)
const ROOT = 'file://' + require('path').resolve(__dirname, '..', '..') + '/';
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];const out={};
const p=await b.newPage({viewport:{width:1440,height:900}});p.on('pageerror',e=>errs.push(e.message));
// 1) recipient
await p.goto(ROOT+'index.html?open&recv=1');await p.waitForFunction(()=>window.READY);await p.waitForTimeout(2800);
await p.evaluate(()=>__app.openForm('new')); await p.waitForTimeout(1200);
out.boxShown = await p.evaluate(()=>!document.querySelector('#fx4').hidden);
await p.click('#fx4 .chk'); await p.waitForTimeout(500);
out.fieldsOpen = await p.evaluate(()=>document.querySelector('#rcvW').getBoundingClientRect().height>100);
await p.evaluate(()=>document.querySelector('#cta').click()); await p.waitForTimeout(400);
out.blockedEmpty = await p.evaluate(()=>[__app.S.mode, document.querySelector('#tfRcvName').classList.contains('err'), document.querySelector('#tfRcvTel').classList.contains('err')].join(','));
await (await p.$('#phone')).screenshot({path:'flags_err.png'});
await p.evaluate(()=>{const n=document.querySelector('#inRcvName'); n.value='سارا محمدی'; n.dispatchEvent(new Event('input')); const t=document.querySelector('#inRcvTel'); t.value='0912a345'; t.dispatchEvent(new Event('input'));});
out.telSanitized = await p.evaluate(()=>document.querySelector('#inRcvTel').value);
await p.evaluate(()=>document.querySelector('#cta').click()); await p.waitForTimeout(400);
out.blockedShortTel = await p.evaluate(()=>__app.S.mode+','+document.querySelector('#tfRcvTel').classList.contains('err')+','+document.querySelector('#tfRcvName').classList.contains('err'));
await p.evaluate(()=>{const t=document.querySelector('#inRcvTel'); t.value='09123456789'; t.dispatchEvent(new Event('input'));});
await p.evaluate(()=>document.querySelector('#cta').click()); await p.waitForTimeout(1800);
out.saved = await p.evaluate(()=>{const a=__app.ALL ? null : null; const all=__app.ADDR.concat(__app.HIST); const r=all.find(x=>x.rcv); return __app.S.mode+','+(r?r.rcv.name+'/'+r.rcv.tel:'none')});
// recipient: on by default, ?recv=0 hides it
await p.goto(ROOT+'index.html?open');await p.waitForFunction(()=>window.READY);await p.waitForTimeout(2500);
await p.evaluate(()=>__app.openForm('new')); await p.waitForTimeout(900);
out.onByDefault = await p.evaluate(()=>!document.querySelector('#fx4').hidden);
await p.goto(ROOT+'index.html?open&recv=0');await p.waitForFunction(()=>window.READY);await p.waitForTimeout(2500);
await p.evaluate(()=>__app.openForm('new')); await p.waitForTimeout(900);
out.offWithRecv0 = await p.evaluate(()=>document.querySelector('#fx4').hidden);
// 2) quick chip
await p.goto(ROOT+'index.html?open&quick=1');await p.waitForFunction(()=>window.READY);await p.waitForTimeout(2800);
const t0=Date.now(); await p.evaluate(()=>document.querySelectorAll('#items .it')[1].click());
await p.waitForFunction(()=>__app.S.mode==='closed',null,{timeout:4000}); out.quickCloseMs = Date.now()-t0;
await p.waitForTimeout(800);
out.quickState = await p.evaluate(()=>{const a=__app.ADDR.concat(__app.HIST).find(x=>x.id===__app.S.homeId); return [a&&a.title, Math.round(Math.hypot(a.x-__app.cam.x,a.y-__app.cam.y))].join(',')});
// quick off by default: chip tap keeps the picker open
await p.goto(ROOT+'index.html?open');await p.waitForFunction(()=>window.READY);await p.waitForTimeout(2800);
await p.evaluate(()=>document.querySelectorAll('#items .it')[1].click()); await p.waitForTimeout(1500);
out.quickOffStaysOpen = await p.evaluate(()=>__app.S.mode);
console.log(JSON.stringify(out,null,1)); console.log(JSON.stringify(errs)); await b.close();})();
