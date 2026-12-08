const ROOT = 'file://' + require('path').resolve(__dirname, '..', '..') + '/';   // repo root (index.html)
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch(); const ctx=await b.newContext({...devices['iPhone 13']}); const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.goto(ROOT+'index.html?open&kb=app'); await p.waitForFunction(()=>window.READY); await p.waitForTimeout(2800);
const idx=n=>p.evaluate(n=>__app.ADDR.map(a=>a.title).indexOf(n),n);
const all=n=>p.evaluate(n=>{const L=[...__app.ADDR,...__app.HIST]; return 0},n);
// edit «محل کار»
await p.evaluate(()=>{ const L=document.querySelectorAll('#items .it'); }); 
await p.evaluate(()=>__app.openForm('edit',1)); await p.waitForTimeout(1500);
console.log('work: on=', await p.evaluate(()=>[...document.querySelectorAll('#sugs .sug.on')].map(b=>b.dataset.k)), 'other open', await p.evaluate(()=>document.querySelector('#tfTitle').classList.contains('other')), 'floor/unit', await p.evaluate(()=>[inFloor.value,inUnit.value]));
await p.screenshot({path:'f_work.png'});
await p.evaluate(()=>document.querySelector('#fClose').click()); await p.waitForTimeout(1200);
// edit «خانه مامان» (custom title) → سایر open
const i3=await p.evaluate(()=>{ const t=[...document.querySelectorAll('#items .it .tn')].map(e=>e.textContent); return t.indexOf('خانه مامان'); });
await p.evaluate(i=>__app.openForm('edit',i), i3); await p.waitForTimeout(1500);
console.log('mom: on=', await p.evaluate(()=>[...document.querySelectorAll('#sugs .sug.on')].map(b=>b.dataset.k)), 'title', await p.evaluate(()=>document.querySelector('#inTitle').value), 'floor/unit', await p.evaluate(()=>[inFloor.value,inUnit.value]));
await p.screenshot({path:'f_mom.png'});
// focus طبقه: free text (letters keyboard, not the number pad)
await p.evaluate(()=>document.querySelector('#inFloor').focus()); await p.waitForTimeout(500);
console.log('floor kb pad?', await p.evaluate(()=>document.querySelector('#kb .rows').classList.contains('pad')));
await p.keyboard.press('Control+A'); await p.keyboard.type('همکف'); await p.evaluate(()=>document.querySelector('#inUnit').focus()); await p.waitForTimeout(300); console.log('unit kb pad?', await p.evaluate(()=>document.querySelector('#kb .rows').classList.contains('pad'))); await p.keyboard.press('Control+A'); await p.keyboard.type('ب۲'); 
// switch chip to work → custom box hides; then سایر → empty input focused
await p.evaluate(()=>document.querySelector('#sugs .sug[data-k=work]').click()); await p.waitForTimeout(400);
console.log('after work chip: title', await p.evaluate(()=>document.querySelector('#inTitle').value), 'other', await p.evaluate(()=>document.querySelector('#tfTitle').classList.contains('other')));
await p.evaluate(()=>document.querySelector('#sugs .sug[data-k=other]').click()); await p.waitForTimeout(600);
console.log('after other: focused', await p.evaluate(()=>document.activeElement.id), 'title', JSON.stringify(await p.evaluate(()=>document.querySelector('#inTitle').value)));
await p.keyboard.type('دفتر'); await p.screenshot({path:'f_other.png'});
await p.evaluate(()=>document.querySelector('#cta').click()); await p.waitForTimeout(1600);
console.log('saved', await p.evaluate(()=>{const a=__app.ADDR.find(a=>a.title==='دفتر'); return a && [a.kind, a.line]}), errs); await b.close();})();
