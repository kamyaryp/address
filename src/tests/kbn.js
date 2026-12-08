const ROOT = 'file://' + require('path').resolve(__dirname, '..', '..') + '/';   // repo root (index.html)
// phones type with their own keyboard: real inputmodes, no in-app keyboard, focus inside the tap; desktop keeps the in-app one with no suggestion bar until typing
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch(); const errs=[];
 const ctx=await b.newContext({...devices['iPhone 13']}); const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message));
 await p.goto(ROOT+'index.html?open'); await p.waitForFunction(()=>window.READY); await p.waitForTimeout(2700);
 console.log('phone: nkb', await p.evaluate(()=>document.body.classList.contains('nkb')), 'kb display', await p.evaluate(()=>getComputedStyle(document.querySelector('#kb')).display));
 console.log('inputmodes', await p.evaluate(()=>['inPlate','inFloor','inUnit','inTitle','inAddr','sIn'].map(id=>id+':'+(document.getElementById(id)||document.querySelector('#search input')).getAttribute('inputmode')).join(' ')));
 await p.tap('#pb'); await p.waitForTimeout(900);
 console.log('search: focused', await p.evaluate(()=>document.activeElement && document.activeElement.closest('#search') ? 'search input' : (document.activeElement||{}).id), 'readOnly', await p.evaluate(()=>document.activeElement.readOnly), 'kb-on', await p.evaluate(()=>document.querySelector('#modal').classList.contains('kb-on')));
 await p.evaluate(()=>{document.activeElement.blur(); document.querySelector('#sBack').click()}); await p.waitForTimeout(1200);
 await p.evaluate(()=>__app.openForm('new')); await p.waitForTimeout(1300);
 await p.tap('#inPlate'); await p.waitForTimeout(300); await p.keyboard.type('12a'); await p.waitForTimeout(200);
 console.log('form: focused', await p.evaluate(()=>document.activeElement.id), 'plate', await p.inputValue('#inPlate'), 'kb-on', await p.evaluate(()=>document.querySelector('#modal').classList.contains('kb-on')));
 await p.keyboard.press('Enter'); await p.waitForTimeout(200); console.log('enter → ', await p.evaluate(()=>document.activeElement.id), 'mode', await p.evaluate(()=>__app.S.mode));
 await p.click('#sugs .sug[data-k="other"]'); await p.waitForTimeout(100); console.log('سایر → focused', await p.evaluate(()=>document.activeElement.id));
 await ctx.close();
 const d=await b.newPage({viewport:{width:1440,height:900}}); d.on('pageerror',e=>errs.push(e.message));
 await d.goto(ROOT+'index.html?open'); await d.waitForFunction(()=>window.READY); await d.waitForTimeout(2700);
 await d.evaluate(()=>__app.openForm('new')); await d.waitForTimeout(1300);
 await d.click('#inFloor'); await d.waitForTimeout(500);
 const st=()=>d.evaluate(()=>({kbOn:document.querySelector('#modal').classList.contains('kb-on'), nopred:document.querySelector('#kb').classList.contains('nopred'), h:document.querySelector('#kb').offsetHeight, preds:[...document.querySelectorAll('#kbPred button')].map(b=>b.textContent).filter(Boolean)}));
 console.log('desktop empty', JSON.stringify(await st()));
 await d.click('#kbRows .k[data-k="ه"]'); await d.waitForTimeout(300); console.log('desktop typed ه', JSON.stringify(await st()));
 await d.click('#kbRows .k[data-k="del"]'); await d.waitForTimeout(300); console.log('desktop cleared', JSON.stringify(await st()));
 console.log(JSON.stringify(errs)); await b.close();})();
