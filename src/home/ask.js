/* «تحویل به …؟» card (state A) — runs inside the embedded home, injected into HOME_BRIDGE by build.py.
   Asked on every app start; a chip (or the picker) answers it and it turns into the usual «تحویل به» line (state B).
   Uses the bridge's own post / rect / apply / chk / title / TXT. Plain ES5: it ships inside a template string. */
var ask=null,aqBusy=0,aqEl=null,
  PIN='<svg class="aq__pin" viewBox="0 0 24 24" fill="currentColor"><path d="M11.99 2.00122C16.65 2.00122 20.5 5.72122 20.5 10.3212C20.5 12.6412 19.66 14.7912 18.27 16.6112C16.74 18.6212 14.85 20.3712 12.73 21.7512C12.24 22.0712 11.81 22.0912 11.27 21.7512C9.13 20.3712 7.25 18.6212 5.73 16.6112C4.34 14.7912 3.5 12.6312 3.5 10.3212C3.5 5.72122 7.34 2.00122 11.99 2.00122ZM11.99 7.78122C10.45 7.78122 9.19 9.05122 9.19 10.5812C9.19 12.1112 10.45 13.3312 11.99 13.3312C13.53 13.3312 14.8 12.1212 14.8 10.5812C14.8 9.04122 13.53 7.78122 11.99 7.78122Z"/></svg>',
  PEN='<svg class="aq__pen" viewBox="0 0 24 24" fill="currentColor"><path d="M20.5394 20.1847C20.5394 20.6304 20.1698 21 19.724 21H13.1579C12.7122 21 12.3426 20.6304 12.3426 20.1847C12.3426 19.739 12.7122 19.3693 13.1579 19.3693H19.724C20.1698 19.3693 20.5394 19.739 20.5394 20.1847ZM15.0495 10.9986L9.58134 6.98718C9.44001 6.87847 9.23346 6.91109 9.12475 7.06328L4.26538 13.7925C3.7327 14.5535 3.45005 15.4666 3.46092 16.4015V18.3257C3.47179 18.3909 3.47179 18.4562 3.48266 18.5214C3.48266 18.5323 3.48266 18.554 3.48266 18.5649V18.978C3.49353 20.0325 4.50455 20.7934 5.51556 20.4999L6.1352 20.3151L7.9398 19.7824C8.9182 19.4998 9.76615 18.891 10.3423 18.0648L15.1147 11.4552C15.2234 11.3139 15.1908 11.1073 15.0386 10.9986H15.0495ZM16.0061 9.67234C16.1475 9.78105 16.354 9.74844 16.4627 9.59624L17.2998 8.43304C18.1369 7.29157 17.8868 5.69353 16.7454 4.86732L14.8538 3.4867C13.7232 2.66049 12.1143 2.91053 11.2881 4.05199L10.451 5.20433C10.3423 5.34565 10.3749 5.5522 10.5163 5.66091C11.462 6.35666 14.7125 8.73743 15.9953 9.68321L16.0061 9.67234Z"/></svg>',
  MPIN='<svg viewBox="0 0 36 39.6"><path fill="#ED1944" d="M36 17.9965C36 26.276 30.4053 33.2581 22.7782 35.3505C21.6083 35.673 20.5658 36.3555 19.8759 37.3604L18.5335 39.3178C18.2785 39.6928 17.7235 39.6928 17.461 39.3178L16.1786 37.4504C15.4811 36.4305 14.4537 35.688 13.2613 35.358C5.0192 33.1231 -0.875472 25.1586 0.106974 16.0016C1.00692 7.72203 7.64406 1.0474 15.9236 0.117451C26.7905 -1.10498 36 7.37705 36 18.004V17.9965Z"/><circle cx="18" cy="18" r="7" fill="#fff"/></svg>',
  EASE='cubic-bezier(.32,.72,0,1)',OUT='cubic-bezier(.22,1,.36,1)',H=132,HB=52;
document.documentElement.classList.add('ask');
(function(){var st=document.createElement('style');st.textContent=__ASK_CSS__;(document.head||document.documentElement).appendChild(st);})();
function esc(x){return String(x).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function aq(){return aqEl;}
function place(el){el=el||aq();if(!el||!ask)return;var sp=document.querySelector('.home__spacer');if(sp&&el.previousElementSibling!==sp)sp.parentNode.insertBefore(el,sp.nextSibling);}
function chipsHTML(){return ask.chips.map(function(c){return '<button type="button" class="aq__chip'+(c.id==ask.sel?' on':'')+'" data-id="'+esc(c.id)+'" style="width:'+(+c.w||0)+'px"><span class="aq__ic">'+c.icon+'</span><span><span class="aq__tn">'+esc(c.title)+'</span><span class="aq__ts"> ('+esc(c.dist)+')</span></span></button>';}).join('');}
function askSet(d){ask={title:d.title,word:d.word,chips:d.chips,sel:d.sel};aqBusy=0;document.documentElement.classList.add('ask');
  var el=aq();if(!el){el=aqEl=document.createElement('div');el.className='aq';el.__grow=1;el.addEventListener('click',onAq);}
  el.innerHTML='<span class="aq__map"></span><span class="aq__wash"></span>'
    +'<span class="aq__mp"><span class="aq__ring"></span>'+MPIN+'</span>'
    +'<div class="aq__top">'+PIN+'<span class="aq__t">'+(ask.word!=null?'<span class="aq__tq">تحویل به</span> <span class="aq__tw">'+esc(ask.word)+'؟</span>':esc(ask.title))+'</span><button type="button" class="aq__edit" aria-label="انتخاب آدرس دیگر">'+PEN+'</button></div>'
    +'<div class="aq__row">'+chipsHTML()+'</div><span class="aq__veil"></span>'
    +'<span class="aq__edge"></span>';
  place(el);el.querySelector('.aq__row').addEventListener('scroll',rowSync,{passive:true});rowSync();chk();}
function rowSync(){var el=aq();if(!el)return;var r=el.querySelector('.aq__row');if(!r)return;
  var x=Math.abs(r.scrollLeft),m=r.scrollWidth-r.clientWidth;
  el.classList.toggle('s',x>2);el.classList.toggle('e',x>=m-2);}
function mark(id){var l=aq().querySelectorAll('.aq__chip');for(var i=0;i<l.length;i++)l[i].classList.toggle('on',l[i].getAttribute('data-id')==id);}
function onAq(e){var c=e.target.closest('.aq__chip');
  if(c){if(aqBusy)return;aqBusy=1;mark(c.getAttribute('data-id'));post({t:'pick',id:c.getAttribute('data-id')});return;}
  if(e.target.closest('.aq__edit'))post({t:'open',rect:rect()});}
function ghost(text,font,r,fromSource){var g=document.createElement('p');g.className='aq-ghost';g.textContent=text;g.style.font=font+' Digikala,system-ui,sans-serif';g.style.color='#000';
  g.style.top=r.top+'px';g.style.right=(innerWidth-r.right)+'px';g.style.height=r.height+'px';document.body.appendChild(g);return g;}
function anim(n,kf,o){if(n&&n.animate)return n.animate(kf,o);}
/* one-shot fades on the home's own line: cancelled once done, so nothing lingers on those elements */
function once(n,kf,o){var a=anim(n,kf,o);if(a)a.addEventListener('finish',function(){try{a.cancel();}catch(e){}});return a;}
/* entrance: the card grows open (content below slides down), then title, chips and the pin come in */
function askEnter(){var el=aq();if(!el||!el.animate)return;
  if(el.__grow){el.__grow=0;anim(el,[{height:HB+'px',opacity:0},{height:H+'px',opacity:1}],{duration:460,easing:EASE,fill:'backwards'});}
  else anim(el,[{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:420,easing:OUT,fill:'backwards'});
  anim(el.querySelector('.aq__top'),[{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:460,delay:90,easing:OUT,fill:'backwards'});
  var c=el.querySelectorAll('.aq__chip');for(var i=0;i<c.length&&i<4;i++)anim(c[i],[{opacity:0,transform:'translateX(-14px)'},{opacity:1,transform:'none'}],{duration:460,delay:160+i*55,easing:OUT,fill:'backwards'});
  anim(el.querySelector('.aq__mp'),[{opacity:0,transform:'translateY(-8px)'},{opacity:.6,transform:'none'}],{duration:480,delay:340,easing:'cubic-bezier(.34,1.3,.64,1)',fill:'backwards'});}
function unask(){var el=aq();if(el){el.remove();aqEl=null;}document.documentElement.classList.remove('ask');aqBusy=0;post({t:'rect',rect:rect()});}
function lineIn(withText){var q=withText?'.sh__label, .sh__address':'.sh__label';var l=document.querySelectorAll(q);
  for(var i=0;i<l.length;i++)once(l[i],[{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:withText?200:260,delay:l[i].classList.contains('sh__label')?40:0,easing:OUT,fill:'backwards'});}
/* card → «تحویل به» line. With a picked chip in view: the question turns into the answer — «تحویل به» shrinks into the
   line's small label and the chip's title flies into the address (shared elements) while the card folds away; otherwise
   a plain fold + roll. Whatever happens (an animation API that throws, e.g. Safari on partial keyframes), the line
   always comes back: every step is guarded and a watchdog finishes the job. Keyframes are always complete. */
function askFold(id,delay,isTitle){var el=aq();ask=null;
  if(!el){document.documentElement.classList.remove('ask');if(isTitle)apply();return;}
  aqBusy=1;try{if(id!=null)mark(id);}catch(e){}
  setTimeout(function(){
    var done=0,ghosts=[];
    function clear(){for(var i=0;i<ghosts.length;i++)if(ghosts[i].parentNode)ghosts[i].remove();ghosts=[];}
    function plain(){if(done)return;done=1;clear();unask();if(!isTitle)return;
      try{lineIn(false);var l=document.querySelectorAll(TXT);for(var i=0;i<l.length;i++)once(l[i],[{transform:'translateY(16px)',opacity:0},{transform:'none',opacity:1}],{duration:420,easing:OUT});}catch(e){}}
    function shared(){if(done)return;done=1;unask();
      try{var l2=document.querySelectorAll('.sh__label, .sh__address');for(var i=0;i<l2.length;i++)once(l2[i],[{opacity:0},{opacity:1}],{duration:160,easing:'ease-out',fill:'backwards'});}catch(e){}
      /* the real line comes in under the ghosts; then they go — the address one at once (pixel-identical), the label one softly */
      setTimeout(function(){if(ghosts[0])ghosts[0].remove();var g2=ghosts[1];if(g2){var f=null;try{f=anim(g2,[{opacity:1},{opacity:0}],{duration:140,easing:'linear',fill:'forwards'});}catch(e){}
        if(f)f.onfinish=function(){g2.remove();};else g2.remove();}},170);}
    setTimeout(function(){if(!done)plain();},1400);   /* watchdog */
    try{
      if(isTitle)apply();                   /* the hidden line already holds the new title, so it can be measured */
      var chip=id!=null&&el.querySelector('.aq__chip[data-id="'+id+'"]'),tn=chip&&chip.querySelector('.aq__tn'),
          tgt=document.querySelector('.home[data-mode=top] .sh__addressText'),cr=el.getBoundingClientRect(),
          s=tn&&tn.getBoundingClientRect(),t=tgt&&tgt.getBoundingClientRect();
      var ok=!!(s&&t&&t.width&&s.right<=cr.right&&s.left>=cr.left+8&&el.animate);
      var fold=anim(el,[{height:H+'px'},{height:HB+'px'}],{duration:480,easing:EASE,fill:'forwards'});
      if(!fold){plain();return;}
      fold.onfinish=function(){ok?shared():plain();};
      if(!ok){anim(el,[{opacity:1},{opacity:0}],{duration:400,easing:EASE,fill:'forwards'});return;}
      var kids=el.querySelectorAll('.aq__top > svg, .aq__tw, .aq__edit, .aq__mp, .aq__row, .aq__veil');   /* the card's content clears first, out of the ghosts' way */
      for(var i=0;i<kids.length;i++)anim(kids[i],[{opacity:1},{opacity:0}],{duration:140,easing:'ease-out',fill:'forwards'});
      anim(el,[{opacity:1},{opacity:0}],{duration:320,delay:60,easing:'ease-out',fill:'forwards'});
      var g1=ghost(tn.textContent,'700 15px/24px',t);ghosts[0]=g1;tn.style.visibility='hidden';
      var sx=s.right-t.right,sy=(s.top+s.height/2)-(t.top+t.height/2);
      anim(g1,[{transform:'translate('+sx+'px,'+sy+'px)'},{transform:'none'}],{duration:480,easing:EASE,fill:'backwards'});
      anim(g1,[{color:'#fff'},{color:'#000'}],{duration:100,easing:'linear',fill:'backwards'});
      var tq=el.querySelector('.aq__tq'),lb=document.querySelector('.home[data-mode=top] .sh__label'),
          q=tq&&tq.getBoundingClientRect(),l=lb&&lb.getBoundingClientRect();
      if(q&&l&&l.width){var g2=ghost(tq.textContent,'700 19px/30px',q);ghosts[1]=g2;tq.style.visibility='hidden';
        var k=13/19,lx=l.right-q.right,ly=(l.top+l.height/2)-(q.top+q.height/2);
        anim(g2,[{transform:'none',color:'#000'},{transform:'translate('+lx+'px,'+ly+'px) scale('+k+')',color:'#525252'}],{duration:480,easing:EASE,fill:'forwards'});}
    }catch(err){plain();}
  },delay||0);}

/* Mouse drag-scroll for every native horizontal row on the home (this card's chips, the category row, carousels…).
   Touch already scrolls natively; the banner has its own drag. Content follows the pointer (RTL too), keeps a little
   momentum on release, and the click that ends a drag is swallowed so it doesn't pick a chip / open a tile. */
(function(){var D=null,eat=0;
  function scroller(n){for(;n&&n!==document.body;n=n.parentElement){if(n.closest&&n.closest('.banner'))return null;
    if(n.scrollWidth>n.clientWidth+1){var o=getComputedStyle(n).overflowX;if(o==='auto'||o==='scroll')return n;}}return null;}
  addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse'||e.button!==0)return;var s=scroller(e.target);if(!s)return;
    if(s.__aqv)cancelAnimationFrame(s.__aqv);D={s:s,x:e.clientX,sl:s.scrollLeft,on:0,v:0,lx:e.clientX,lt:performance.now()};},true);
  addEventListener('pointermove',function(e){if(!D)return;var dx=e.clientX-D.x;
    if(!D.on){if(Math.abs(dx)<5)return;D.on=1;D.s.style.scrollSnapType='none';D.s.style.scrollBehavior='auto';document.documentElement.classList.add('aq-drag');}
    var t=performance.now(),dt=Math.max(1,t-D.lt);D.v=.8*((e.clientX-D.lx)/dt)+.2*D.v;D.lx=e.clientX;D.lt=t;
    D.s.scrollLeft=D.sl-dx;e.preventDefault();},true);
  function end(){if(!D)return;var d=D;D=null;if(!d.on)return;eat=1;setTimeout(function(){eat=0;},0);document.documentElement.classList.remove('aq-drag');
    var v=performance.now()-d.lt>80?0:d.v,s=d.s,lt=performance.now();
    (function glide(){var t=performance.now(),dt=t-lt;lt=t;if(Math.abs(v)<.02){s.__aqv=0;return;}s.scrollLeft-=v*dt;v*=Math.pow(.94,dt/16);s.__aqv=requestAnimationFrame(glide);})();}
  addEventListener('pointerup',end,true);addEventListener('pointercancel',end,true);
  addEventListener('click',function(e){if(eat){eat=0;e.preventDefault();e.stopPropagation();}},true);
  addEventListener('dragstart',function(e){if(scroller(e.target))e.preventDefault();},true);
})();
