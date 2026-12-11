(() => {
'use strict';
const stage=document.getElementById('stage'), slides=[...document.querySelectorAll('.slide')], trans=document.getElementById('transition');
const mobileUi=document.getElementById('mobileUi'), mPage=document.getElementById('mPage');
const query=new URLSearchParams(location.search), print=query.has('print');
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
let cur=0,step=0,live=[],notes=null,lock=false,staticMode=false,touchSeen=false,dimTimer=null,parallaxOff=null;
const all=(s,q)=>[...s.querySelectorAll(q)];
const record=t=>{if(t)live.push(t);return t};
const G=window.gsap;
function isTouchDevice(){
 const coarse=matchMedia('(hover: none) and (pointer: coarse)').matches;
 const fine=matchMedia('(hover: hover) and (pointer: fine)').matches;
 if(fine && !coarse && navigator.maxTouchPoints===0)touchSeen=false;
 return coarse || navigator.maxTouchPoints>0 || touchSeen;
}
function wakeDock(){
 if(!mobileUi)return;
 mobileUi.classList.remove('dim');
 clearTimeout(dimTimer);
 if(document.body.classList.contains('is-touch') && document.body.classList.contains('landscape')){
  dimTimer=setTimeout(()=>mobileUi.classList.add('dim'),3000);
 }
}
function fit(){
 if(print)return;
 const vw=window.visualViewport?window.visualViewport.width:innerWidth;
 const vh=window.visualViewport?window.visualViewport.height:innerHeight;
 const touch=isTouchDevice(), port=vh>vw;
 document.body.classList.toggle('is-touch',touch);
 document.body.classList.toggle('portrait',port);
 document.body.classList.toggle('landscape',!port);
 const z=Math.min(vw/1920,vh/1080);
 const sw=1920*z, sh=1080*z;
 const x=(vw-sw)/2;
 let y=(vh-sh)/2;
 if(touch && port){
  const uiH=132;
  y=Math.max(18,Math.round((vh-sh-uiH)*0.46));
  if(mobileUi)mobileUi.style.top=Math.round(y+sh+28)+'px';
 }else if(mobileUi){
  mobileUi.style.top='';
 }
 stage.style.transform=`translate(${x}px,${y}px) scale(${z})`;
 wakeDock();
}
addEventListener('resize',fit);
addEventListener('orientationchange',()=>setTimeout(fit,80));
if(window.visualViewport)window.visualViewport.addEventListener('resize',fit);
fit();
all(document,'[data-copy]').forEach(e=>{e.dataset.full=e.textContent;if(e.hasAttribute('data-editorial-title'))e.dataset.fullHtml=e.innerHTML});
function kill(){if(parallaxOff){parallaxOff();parallaxOff=null}live.forEach(t=>t.kill?.());live=[];if(G)G.killTweensOf(trans.children);trans.style.visibility='hidden'}
function restore(s){all(s,'[data-copy]').forEach(e=>{if(e.dataset.fullHtml!==undefined)e.innerHTML=e.dataset.fullHtml;else if(e.dataset.full!==undefined)e.textContent=e.dataset.full});all(s,'[data-step]').forEach(e=>e.classList.remove('revealed'));s.classList.remove('solved');all(s,'.metrics-stage').forEach(e=>e.classList.remove('summarized'));if(G){G.set(all(s,'.enter,.step,.deco,.product,.mascot,.tool-shot,.greet-art,.scene-wrap,.scene-art,.dash-box,.dash-box rect,.clay-bar,.orb,.concentric,.hl-bar,.hl-txt,.editorial-lead,.tilefield i,.tokenlayers i,.paperresult,.lane,.window-dots i,.diagram,.diagram path,.gauge i,.metricsgrid,.metric,.metric-sparks i,.metrics-summary,.metrics-card,.metrics-total,.metrics-glow'),{clearProps:'transform,opacity,visibility,clipPath,filter,strokeDasharray,strokeDashoffset,backgroundColor,color,transformOrigin'});}}
function typing(el,seconds=1.5){const text=el.dataset.full||el.textContent; if(!G||reduced()||staticMode){el.textContent=text;return}const obj={n:0};el.textContent='';record(G.to(obj,{n:text.length,duration:seconds,ease:'none',onUpdate:()=>el.textContent=text.slice(0,Math.round(obj.n)),onComplete:()=>el.textContent=text}))}
function count(el,sec=.92){const text=el.dataset.full||el.textContent;if(!G||reduced()||staticMode){el.textContent=text;return}
 let pos=text.lastIndexOf(' · ');let a=pos>=0?text.slice(0,pos+3):'',b=pos>=0?text.slice(pos+3):text;
 let matches=[...b.matchAll(/[0-9][0-9,]*/g)], obj={p:0};if(!matches.length)return;
 const render=()=>{let z='',i=0;for(const m of matches){z+=b.slice(i,m.index);let target=Number(m[0].replace(/,/g,'')),v=Math.round(obj.p*target);z+=m[0].includes(',')?v.toLocaleString('en-US'):String(v);i=m.index+m[0].length}el.textContent=a+z+b.slice(i)};
 render();record(G.to(obj,{p:1,duration:sec,ease:'power3.out',onUpdate:render,onComplete:()=>el.textContent=text}));}
function countTime(el,sec=1.2){const text=(el.dataset.full||el.textContent).trim();if(!G||reduced()||staticMode){el.textContent=text;return}
 const mm=text.match(/^(\d+)분\s*(\d+)초$/), ss=text.match(/^(\d+)초$/);
 if(mm){const target=Number(mm[1])*60+Number(mm[2]), obj={v:0};el.textContent='0분 0초';record(G.to(obj,{v:target,duration:sec,ease:'power2.out',onUpdate:()=>{const k=Math.round(obj.v);el.textContent=`${Math.floor(k/60)}분 ${k%60}초`},onComplete:()=>el.textContent=text}));return}
 if(ss){const target=Number(ss[1]), obj={v:0};el.textContent='0초';record(G.to(obj,{v:target,duration:sec,ease:'power2.out',onUpdate:()=>{el.textContent=`${Math.round(obj.v)}초`},onComplete:()=>el.textContent=text}));return}
 count(el,sec);}
function animateSceneArt(s){
 const wrap=s.querySelector('.scene-wrap');
 if(!wrap||!G||reduced()||staticMode)return;
 const img=wrap.querySelector('.scene-art');
 if(!img)return;
 const enter=wrap.dataset.artEnter||'', idle=wrap.dataset.artIdle||'';
 const d=.24;
 if(enter==='fold'){
  record(G.from(img,{scaleY:0,y:34,transformOrigin:'50% 100%',autoAlpha:0,duration:.82,delay:d,ease:'power3.out'}));
 }else if(enter==='blur-rise'){
  record(G.fromTo(img,{y:44,autoAlpha:0,filter:'blur(14px)'},{y:0,autoAlpha:1,filter:'blur(0px)',duration:.88,delay:d,ease:'power3.out',clearProps:'filter'}));
 }else if(enter==='slide-tilt'){
  record(G.from(img,{x:110,rotation:5.5,autoAlpha:0,duration:.84,delay:d,ease:'power3.out'}));
 }else if(enter==='circle-open'){
  record(G.fromTo(wrap,{clipPath:'circle(0% at 50% 50%)'},{clipPath:'circle(76% at 50% 50%)',duration:.9,delay:d,ease:'power2.out',clearProps:'clipPath'}));
  record(G.from(img,{scale:.92,duration:.9,delay:d,ease:'power2.out'}));
 }else if(enter==='diag-wipe'){
  record(G.fromTo(wrap,{clipPath:'polygon(0 0,0 0,0 100%,0 100%)'},{clipPath:'polygon(0 0,100% 0,100% 100%,0 100%)',duration:.88,delay:d,ease:'power3.inOut',clearProps:'clipPath'}));
 }else if(enter==='clip-steps'){
  const tl=G.timeline({delay:d});record(tl);
  tl.set(wrap,{clipPath:'inset(0 100% 0 0)'})
    .to(wrap,{clipPath:'inset(0 60% 0 0)',duration:.26,ease:'power2.out'})
    .to(wrap,{clipPath:'inset(0 25% 0 0)',duration:.26,ease:'power2.out'})
    .to(wrap,{clipPath:'inset(0 0% 0 0)',duration:.28,ease:'power2.out',clearProps:'clipPath'});
 }else if(enter==='dash-reveal'){
  const box=wrap.querySelector('.dash-box'), rect=box?.querySelector('rect');
  const tl=G.timeline({delay:d});record(tl);
  G.set(img,{autoAlpha:0,scale:.95});
  if(box&&rect){
   const L=rect.getTotalLength?rect.getTotalLength():1960;
   G.set(box,{opacity:1});G.set(rect,{strokeDasharray:L,strokeDashoffset:L});
   tl.to(rect,{strokeDashoffset:0,duration:.55,ease:'power2.inOut'})
     .to(img,{autoAlpha:1,scale:1,duration:.5,ease:'power2.out'},'-=.12')
     .to(box,{opacity:0,duration:.45,ease:'power1.out'});
  }else{
   tl.to(img,{autoAlpha:1,scale:1,duration:.6,ease:'power2.out'});
  }
 }else if(enter==='elastic-pop'){
  record(G.from(img,{scale:.72,autoAlpha:0,duration:.84,delay:d,ease:'back.out(1.75)'}));
 }else if(enter==='cam-zoom'){
  record(G.from(img,{scale:1.15,autoAlpha:0,duration:.92,delay:d,ease:'power2.out'}));
  const bar=s.querySelector('.clay-bar');
  if(bar)record(G.from(bar,{scaleX:0,transformOrigin:'center center',duration:.72,delay:.35,ease:'power2.out'}));
 }else if(enter==='drop-settle'){
  record(G.from(img,{y:-82,autoAlpha:0,duration:.9,delay:d,ease:'bounce.out'}));
 }else if(enter==='page-flip'){
  record(G.from(img,{rotationY:-72,transformPerspective:1000,transformOrigin:'0% 50%',autoAlpha:0,duration:.86,delay:d,ease:'power3.out'}));
 }else if(enter==='blinds'){
  record(G.fromTo(wrap,{clipPath:'inset(50% 0 50% 0)'},{clipPath:'inset(0% 0 0% 0)',duration:.84,delay:d,ease:'power3.out',clearProps:'clipPath'}));
  record(G.from(img,{scale:.95,duration:.84,delay:d,ease:'power2.out'}));
 }else if(enter==='fog-clear'){
  record(G.fromTo(img,{autoAlpha:0,scale:1.06,filter:'blur(18px) brightness(1.06)'},{autoAlpha:1,scale:1,filter:'blur(0px) brightness(1)',duration:.95,delay:d,ease:'power2.out',clearProps:'filter'}));
 }else if(enter==='blink-on'){
  const tl=G.timeline({delay:d});record(tl);
  tl.set(img,{opacity:0,scale:.95})
    .to(img,{opacity:.86,scale:1,duration:.14,ease:'power1.out'})
    .to(img,{opacity:.22,duration:.10,ease:'none'})
    .to(img,{opacity:1,duration:.24,ease:'power2.out'});
 }else if(enter==='wave-settle'){
  const tl=G.timeline({delay:d});record(tl);
  tl.set(img,{x:-64,y:26,rotation:-4.5,autoAlpha:0})
    .to(img,{x:-10,y:-8,rotation:1.8,autoAlpha:1,duration:.46,ease:'power2.out'})
    .to(img,{x:0,y:0,rotation:0,duration:.42,ease:'sine.out'});
 }
 // Subtle idle motion per slide (desktop-only parallax)
 if(idle==='float'){
  record(G.to(img,{y:-6,duration:3.1,delay:1.35,repeat:-1,yoyo:true,ease:'sine.inOut'}));
 }else if(idle==='tilt'){
  record(G.to(img,{rotation:1.5,duration:3.4,delay:1.35,repeat:-1,yoyo:true,ease:'sine.inOut'}));
 }else if(idle==='breath'){
  record(G.to(img,{scale:1.018,duration:3.3,delay:1.35,repeat:-1,yoyo:true,ease:'sine.inOut'}));
 }else if(idle==='shadow-drift'){
  record(G.to(img,{x:4,y:-4,duration:3.5,delay:1.35,repeat:-1,yoyo:true,ease:'sine.inOut'}));
 }else if(idle==='parallax' && !isTouchDevice()){
  const onMove=ev=>{
   const nx=(ev.clientX/Math.max(1,innerWidth)-.5)*2;
   const ny=(ev.clientY/Math.max(1,innerHeight)-.5)*2;
   G.to(wrap,{x:nx*10,y:ny*7,duration:.6,ease:'power2.out',overwrite:'auto'});
  };
  addEventListener('pointermove',onMove,{passive:true});
  parallaxOff=()=>{removeEventListener('pointermove',onMove);G.killTweensOf(wrap)};
 }
}
function animateEnter(s){
 if(!G||reduced()||staticMode)return;
 const type=s.dataset.motion, heading=s.querySelector('.title'),decor=all(s,'.deco,.tilefield i'),parts=all(s,'.enter').filter(e=>e!==heading&&!e.classList.contains('mascot')&&!e.closest('[data-step]')),imgs=all(s,'.mascot');
 const dofrom=(targets,vars)=>{if(targets&&(!Array.isArray(targets)||targets.length))record(G.from(targets,{duration:.68,ease:'power3.out',...vars}))};
 const fx={
 poster:{x:-240,autoAlpha:0,duration:.9},type:{x:-35,autoAlpha:0,duration:.6},impact:{scale:1.18,y:90,autoAlpha:0,ease:'back.out(1.3)'},stamp:{y:42,autoAlpha:0},route:{x:-100,autoAlpha:0},split:{y:-75,autoAlpha:0},riso:{x:-200,autoAlpha:0,rotation:-3},docstack:{x:-120,autoAlpha:0},cutout:{rotation:-4,x:-115,autoAlpha:0},sketch:{clipPath:'inset(0 100% 0 0)'},marker:{clipPath:'inset(0 100% 0 0)',y:12,duration:.78},guidebook:{x:-130,autoAlpha:0,duration:.74},count:{y:-60,autoAlpha:0},panels:{scale:.84,autoAlpha:0},sticker:{y:-55,scale:.91,autoAlpha:0,ease:'back.out(1.5)'},prompt:{x:80,autoAlpha:0},gallery:{y:46,scale:.95,autoAlpha:0,duration:.72},sun:{y:100,autoAlpha:0,ease:'back.out(1.3)'},hop:{y:120,rotation:2,autoAlpha:0,ease:'bounce.out'},rules:{x:-100,autoAlpha:0},balloon:{scale:.88,autoAlpha:0,ease:'back.out(2)'},chalkboard:{clipPath:'inset(0 100% 0 0)',duration:.82},glide:{x:120,autoAlpha:0},paper:{y:-85,autoAlpha:0},designer:{clipPath:'inset(0 0 100% 0)'},sketchcards:{clipPath:'inset(0 100% 0 0)'},newsreel:{scale:.94,autoAlpha:0,duration:.45,ease:'power4.out'},columns:{y:55,autoAlpha:0},pop:{x:-310,scale:.95,autoAlpha:0,duration:.85},draw:{clipPath:'inset(0 100% 0 0)'},terminal:{y:35,autoAlpha:0},hud:{scale:1.12,autoAlpha:0},morph:{y:34,scale:.92,autoAlpha:0},build:{y:60,autoAlpha:0},spreadsheet:{x:-64,autoAlpha:0},files:{y:60,autoAlpha:0},assembly:{x:-150,autoAlpha:0,duration:.74},clay:{y:-60,autoAlpha:0,ease:'back.out(1.4)'},quizshow:{scale:.86,rotation:-2,autoAlpha:0,ease:'back.out(1.45)'},shapes:{rotation:-3,y:35,autoAlpha:0},pencil:{clipPath:'inset(0 100% 0 0)'},token:{y:110,autoAlpha:0},scan:{clipPath:'inset(0 0 100% 0)'},flip:{rotationX:-45,autoAlpha:0},dashboard:{y:-40,autoAlpha:0},layers:{y:95,autoAlpha:0},swiss:{x:-180,autoAlpha:0},brick:{y:-70,autoAlpha:0},geometry:{rotate:-4,autoAlpha:0},dial:{rotate:4,scale:.95,autoAlpha:0},book:{rotationY:-25,autoAlpha:0},metrics:{y:42,autoAlpha:0},desk:{x:175,autoAlpha:0},curtain:{scale:.9,autoAlpha:0}
 };
 if(type==='type'){
  const ed=s.querySelector('[data-editorial-title]'),lead=s.querySelector('.editorial-lead'),art=s.querySelector('.greet-art');
  if(ed){
   const full=ed.dataset.full||ed.textContent, brIdx=full.indexOf('서울에서 ')+5;
   const obj={n:0};
   const renderTyped=()=>{
    const k=Math.round(obj.n);
    const caret='<span class="typing-caret" aria-hidden="true"></span>';
    if(brIdx>4 && k>brIdx){
     ed.innerHTML=full.slice(0,brIdx)+'<br>'+full.slice(brIdx,k)+caret;
    }else{
     ed.innerHTML=full.slice(0,k)+caret;
    }
   };
   if(lead)G.set(lead,{autoAlpha:0,y:24});
   if(art)G.set(art,{x:52,y:22,autoAlpha:0,filter:'blur(12px)'});
   renderTyped();
   const tl=G.timeline();record(tl);
   tl.to(obj,{n:full.length,duration:1.5,ease:'none',onUpdate:renderTyped,onComplete:()=>{
    ed.innerHTML=ed.dataset.fullHtml;
    const bars=all(ed,'.hl-bar'), txts=all(ed,'.hl-txt');
    G.set(bars,{scaleX:0,transformOrigin:'left center'});
    G.set(txts,{color:'#191F28'});
    const htl=G.timeline();record(htl);
    if(bars[0]){
     htl.to(bars[0],{scaleX:1,duration:.4,ease:'power2.out'},.05);
     if(txts[0])htl.to(txts[0],{color:'#7A10B8',duration:.35,ease:'power2.out'},.08);
    }
    if(bars[1]){
     htl.to(bars[1],{scaleX:1,duration:.4,ease:'power2.out'},.65);
     if(txts[1])htl.to(txts[1],{color:'#7A10B8',duration:.35,ease:'power2.out'},.68);
    }
   }});
   if(art){
    tl.to(art,{x:0,y:0,autoAlpha:1,filter:'blur(0px)',duration:.8,ease:'power3.out'},1.75);
    record(G.to(art,{y:-6,duration:3,delay:2.65,repeat:-1,yoyo:true,ease:'sine.inOut'}));
   }
   if(lead)tl.to(lead,{y:0,autoAlpha:1,duration:.55,ease:'power2.out'},2.65);
  }
  return;
 }
 dofrom(heading,fx[type]||{y:60,autoAlpha:0});
 const decorFX={riso:{x:180,rotation:6},panels:{scale:.35,rotation:10,autoAlpha:0,stagger:.07},sun:{scale:.45,rotation:-20},paper:{y:350,stagger:.11},pop:{x:300},pencil:{scaleX:0,transformOrigin:'left'},swiss:{scale:.15,rotation:15,stagger:.08},poster:{x:200,scale:.9},impact:{scale:.22,rotation:45,stagger:.09},geometry:{x:800},desk:{x:-140},curtain:{x:(_i)=>_i===0?-260:260}};
 if(decor.length)dofrom(decor,{duration:.82,stagger:.07,...(decorFX[type]||{scale:.95,y:44,autoAlpha:0})});
 let pfx={y:35,autoAlpha:0,stagger:.13,delay:.19};
 if(type==='split'||type==='columns')pfx={x:(i)=>i%2?130:-130,autoAlpha:0,delay:.2,stagger:.14,duration:.83};
 if(type==='docstack')pfx={x:140,autoAlpha:0,delay:.3,stagger:.1};
 if(type==='brick')pfx={y:-200,autoAlpha:0,stagger:.12,delay:.18,ease:'bounce.out',duration:.8};
 if(type==='cutout'||type==='sketch'||type==='marker'||type==='guidebook'||type==='sticker'||type==='gallery'||type==='hop'||type==='balloon'||type==='chalkboard'||type==='paper'||type==='designer'||type==='newsreel'||type==='hud'||type==='assembly'||type==='quizshow'||type==='scan') {
 const frame=s.querySelector('.vframe'); if(frame){dofrom(frame,{scale:type==='newsreel'||type==='gallery'?.95:type==='quizshow'?.92:.98,x:type==='assembly'||type==='guidebook'?-90:0,y:type==='hop'?80:type==='assembly'||type==='guidebook'?0:35,autoAlpha:0,delay:.18,duration:.66,ease:type==='hop'||type==='quizshow'?'back.out(1.2)':'power2.out'});}
 }
 const others=parts.filter(e=>!e.classList.contains('vframe')&&!e.classList.contains('paperresult'));
 dofrom(others,pfx);
 if(type==='columns'){const lanes=all(s,'.lane');dofrom(lanes,{x:(i)=>i?220:-140,autoAlpha:0,stagger:.33,delay:.27,duration:.85})}
 if(type==='docstack'){G.set(all(s,'.paperresult'),{autoAlpha:0})}
 if(type==='token')dofrom(all(s,'.tokenlayers i'),{y:-110,autoAlpha:0,stagger:.09,delay:.3,ease:'back.out(1.5)'});
 if(type==='poster')dofrom(all(s,'.cover-star,.cover-code'),{y:90,rotation:-10,autoAlpha:0,stagger:.2,delay:.3,ease:'back.out(1.2)'});
 if(type==='split')dofrom(all(s,'.tool-shot'),{y:28,scale:.96,autoAlpha:0,stagger:.16,delay:.42,duration:.62});
 // Official mascots move as a whole without changing shape, opacity, scale or colors.
 imgs.forEach((e,i)=>{dofrom(e,{x:i%2?180:100,y:type==='sun'||type==='riso'||type==='pop'?190:60,duration:1.05,delay:.25+i*.12,ease:'back.out(1.16)'});record(G.to(e,{y:-10,duration:2.1+i*.3,delay:1.35+i*.15,repeat:-1,yoyo:true,ease:'sine.inOut'}))});
 all(s,'[data-type]').filter(e=>!e.closest('[data-step]')).forEach(e=>typing(e,type==='terminal'?3.1:1.9));
 all(s,'[data-count]').filter(e=>!e.closest('[data-step]')).forEach(e=>count(e,1.2));
 // Quiet idle motion stays off text and official image shapes.
 const idle=decor.filter(e=>!e.classList.contains('cover-grid')&&!e.classList.contains('swiss-grid')).slice(0,2);
 if(idle.length&&!s.classList.contains('section'))record(G.to(idle,{y:'+=6',duration:2.5,yoyo:true,repeat:-1,delay:1.6,ease:'sine.inOut',stagger:.2}));
 if(type==='draw'||type==='route'||type==='pencil'){
  all(s,'.diagram path').forEach(p=>{const L=p.getTotalLength();G.set(p,{strokeDasharray:L,strokeDashoffset:L});record(G.to(p,{strokeDashoffset:0,duration:1.4,ease:'power2.inOut'}))});
 }
 animateSceneArt(s);
}
function animateStep(e,s,instant){
 e.classList.add('revealed');
 if(e.hasAttribute('data-metrics-all')){
  if(instant||staticMode||reduced()||!G){all(e,'[data-count]').forEach(v=>{if(v.dataset.full)v.textContent=v.dataset.full});return}
  const cards=all(e,'.metric');
  record(G.from(cards,{y:46,scale:.9,autoAlpha:0,duration:.54,stagger:.05,ease:'back.out(1.28)'}));
  all(e,'[data-count]').forEach(v=>countTime(v,1.2));
  return;
 }
 if(e.hasAttribute('data-metrics-sum')){
  const stageBox=s.querySelector('.metrics-stage'), grid=s.querySelector('.metricsgrid.metrics7');
  const cards=all(s,'.metricsgrid.metrics7 .metric'), sparks=all(s,'.metric-sparks i');
  const cardBox=e.querySelector('.metrics-card'), hlBar=e.querySelector('.hl-bar');
  const totalEl=e.querySelector('[data-sum-count]'), glow=e.querySelector('.metrics-glow');
  if(instant||staticMode||reduced()||!G){
   stageBox?.classList.add('summarized');
   if(totalEl&&totalEl.dataset.full)totalEl.textContent=totalEl.dataset.full;
   return;
  }
  const sw=stageBox?stageBox.offsetWidth:1744, sh=stageBox?stageBox.offsetHeight:720;
  const tx=sw/2, ty=sh*0.62;
  const fullTotal=(totalEl?.dataset.full||totalEl?.textContent||'17분 4초').trim();
  const mm=fullTotal.match(/^(\d+)분\s*(\d+)초$/), targetSec=mm?(Number(mm[1])*60+Number(mm[2])):1024;
  if(cardBox)G.set(cardBox,{autoAlpha:0,y:34,scale:.95});
  if(hlBar)G.set(hlBar,{scaleX:0,transformOrigin:'left center'});
  if(glow)G.set(glow,{opacity:0,scale:.68});
  if(totalEl)totalEl.textContent='0분 0초';
  const tl=G.timeline();record(tl);
  if(grid)tl.to(grid,{opacity:.25,scale:.96,filter:'blur(2px)',duration:.55,ease:'power2.out',onComplete:()=>stageBox?.classList.add('summarized')},0);
  sparks.forEach((sp,idx)=>{
   const c=cards[idx];
   const sx=c?(c.offsetLeft+c.offsetWidth/2):sw*((idx+1)/8);
   const sy=c?(c.offsetTop+c.offsetHeight/2):sh*0.5;
   G.set(sp,{x:sx,y:sy,scale:.55,opacity:0});
   const d=idx*0.025;
   tl.to(sp,{opacity:1,scale:1.25,duration:.14,ease:'power2.out'},d)
     .to(sp,{x:tx,y:ty,scale:.4,duration:.54,ease:'power3.inOut'},d+.08)
     .to(sp,{opacity:0,scale:0,duration:.1,ease:'power1.in'},d+.58);
  });
  if(cardBox)tl.to(cardBox,{autoAlpha:1,y:0,scale:1,duration:.5,ease:'power3.out'},.62);
  if(hlBar)tl.to(hlBar,{scaleX:1,duration:.42,ease:'power2.out'},.88);
  if(totalEl){
   const obj={v:0};
   tl.to(obj,{v:targetSec,duration:1.0,ease:'power2.out',onUpdate:()=>{const k=Math.round(obj.v);totalEl.textContent=`${Math.floor(k/60)}분 ${k%60}초`},onComplete:()=>{totalEl.textContent=fullTotal}},1.0);
   tl.to(totalEl,{scale:1.08,duration:.16,ease:'power2.out'},2.0)
     .to(totalEl,{scale:1,duration:.24,ease:'elastic.out(1,0.55)'},2.16);
  }
  if(glow){
   tl.to(glow,{opacity:.9,scale:1.25,duration:.2,ease:'power2.out'},2.0)
     .to(glow,{opacity:0,scale:1.5,duration:.45,ease:'power2.out'},2.2);
  }
  return;
 }
 if(instant||staticMode||reduced()||!G){if(e.dataset.full)e.textContent=e.dataset.full;return}
 const t=s.dataset.motion;
 const inAfter=Boolean(e.closest('.after'));
 const f={
 stamp:{scale:1.1,y:-14,rotate:-2.5,ease:'back.out(2.2)'},
 route:{scale:.82,x:-45,ease:'back.out(1.7)'},
 split:{scale:.74,y:18,duration:.42,ease:'back.out(1.9)'},
 docstack:{x:-130,y:25,rotate:-1.7},
 count:{clipPath:'inset(0 100% 0 0)',duration:.68,clearProps:'clipPath'},
 prompt:{rotationX:-34,y:24,transformPerspective:900,ease:'power3.out'},
 rules:{clipPath:'inset(0 100% 0 0)',clearProps:'clipPath'},
 glide:{x:-88,filter:'blur(8px)',duration:.66,clearProps:'filter'},
 sketchcards:{rotate:-5,y:55,scale:.92,ease:'back.out(1.5)'},
 draw:{clipPath:'inset(0 100% 0 0)',clearProps:'clipPath'},
 morph:{scaleX:.56,scaleY:.84,y:22,ease:'back.out(1.5)'},
 build:{y:115,scale:.92},
 spreadsheet:{clipPath:'inset(0 100% 0 0)',clearProps:'clipPath'},
 files:{y:-95,rotate:4,ease:'back.out(1.4)'},
 clay:{scale:.84,y:65,ease:'back.out(1.7)'},
 shapes:{x:inAfter?72:-72,scale:.88,ease:'back.out(1.3)'},
 token:{y:82,scale:.95,ease:'power3.out'},
 flip:{rotationX:-52,transformPerspective:1000,transformOrigin:'50% 0%',ease:'power3.out'},
 dashboard:{scaleY:.55,y:-28,transformOrigin:'50% 0%',ease:'back.out(1.4)'},
 layers:{y:-75,rotationX:26,transformPerspective:900},
 geometry:{x:120,y:24,rotate:-3},
 dial:{scale:.8,ease:'back.out(1.4)'},
 book:{rotationY:-55,transformOrigin:'left center'},
 metrics:{scale:.78,y:68,ease:'back.out(1.4)'}
 };
 record(G.from(e,{duration:.62,ease:'power3.out',autoAlpha:0,...(f[t]||{y:48})}));
 if(t==='draw'||t==='sketchcards'||t==='flip'){all(e,'.diagram path').forEach(p=>{const L=p.getTotalLength();G.set(p,{strokeDasharray:L,strokeDashoffset:L});record(G.to(p,{strokeDashoffset:0,duration:.82,ease:'power2.out'}))})}
 if(t==='clay'){const orb=e.querySelector('.orb');if(orb)record(G.from(orb,{scale:.64,duration:.6,delay:.14,ease:'back.out(1.8)'}))}
 if(t==='geometry'){const cc=e.querySelector('.concentric');if(cc)record(G.from(cc,{scale:.4,rotation:-90,duration:.64,delay:.1,ease:'back.out(1.6)'}))}
 if(t==='token'){const bars=all(s,'.tokenlayers i');if(bars.length)record(G.fromTo(bars,{scaleX:.96},{scaleX:1.03,duration:.22,yoyo:true,repeat:1,stagger:.04,ease:'sine.inOut'}))}
 if(t==='dial'){record(G.from(e.querySelector('.gauge i'),{rotation:-150,duration:1,ease:'power3.out'}))}
 if(t==='spreadsheet'){const r=e.querySelector('.right');if(r)record(G.from(r,{x:40,autoAlpha:0,delay:.28,duration:.48}))}
 if(t==='book'){record(G.from(e.querySelector('.booknew'),{x:55,autoAlpha:0,duration:.6,delay:.22}))}
 if(e.hasAttribute('data-type'))typing(e,Math.min(1.7,Math.max(.7,(e.dataset.full||'').length*.026)));
 all(e,'[data-count]').forEach(v=>count(v));if(e.hasAttribute('data-count'))count(e);
}
function transition(n){
 if(!G||staticMode||reduced())return;
 const elements=[...trans.children], m=n%12;trans.style.visibility='visible';G.set(elements,{clearProps:'all'});G.set(trans,{clearProps:'clipPath,opacity'});
 const tl=G.timeline({onComplete:()=>trans.style.visibility='hidden'});record(tl)
 const vars=[
 {xPercent:110,stagger:.035},{yPercent:110,stagger:.05},{scaleY:0,stagger:.035},{scaleX:0,stagger:.04},
 {rotation:25,yPercent:-125,stagger:.045},{scale:0,stagger:.035},{xPercent:-115,rotation:-5,stagger:.038},
 {yPercent:-125,stagger:.033},{opacity:0,scaleX:.6,stagger:.04},{yPercent:110,scaleY:.5,stagger:.04},
 {opacity:0,rotationY:80,stagger:.04},{rotationX:85,scaleY:.15,stagger:.04}
 ][m];tl.to(elements,{...vars,duration:.38,ease:'power3.inOut'});
}
function syncNotes(){
 const box=document.getElementById('scriptBody');
 if(!notes){box.textContent='대본 준비 중';return}
 const re=new RegExp('^#{1,6}\\s*'+(cur+1)+'(?:\\s|[.·:])[^\\n]*','m');const m=notes.match(re);
 if(!m){box.textContent='대본 준비 중';return}
 const start=notes.indexOf(m[0])+m[0].length;let end=notes.slice(start).search(/^#{1,6}\s*\d+(?:\s|[.·:])/m);
 box.textContent=notes.slice(start,end<0?undefined:start+end).trim()||'대본 준비 중';
}
async function loadNotes(){try{let r=await fetch('notes.md',{cache:'no-store'});if(r.ok)notes=await r.text();else notes=null}catch{notes=null}syncNotes()}
function go(n,allSteps=false,still=false){
 kill(); staticMode=still||print;document.body.classList.toggle('static',staticMode);let prev=cur;
 slides.forEach(s=>{s.classList.remove('active');let v=s.querySelector('video');if(v)v.pause()});
 cur=Math.min(slides.length-1,Math.max(0,n));step=0;let s=slides[cur];restore(s);s.classList.add('active');
 if(staticMode||allSteps){all(s,'[data-step]').forEach(e=>animateStep(e,s,true));step=all(s,'[data-step]').length;s.classList.add('solved');all(s,'.paperresult').forEach(e=>e.style.visibility='visible')}
 else{if(prev!==cur)transition(cur);animateEnter(s)}
 let v=s.querySelector('video');if(v&&!staticMode){let rp=s.querySelector('.replay');rp.hidden=true;v.muted=true;v.playsInline=true;try{v.currentTime=0}catch{};if(!reduced())v.play().catch(()=>{rp.hidden=false});else rp.hidden=false;
 v.onended=()=>rp.hidden=false;v.onclick=()=>{if(v.paused){rp.hidden=true;v.play().catch(()=>{rp.hidden=false})}else v.pause()};rp.onclick=()=>{v.currentTime=0;rp.hidden=true;v.play().catch(()=>{rp.hidden=false})}}
 if(mPage)mPage.textContent=`${cur+1} / ${slides.length}`;
 if(!print)history.replaceState(null,'','#'+(cur+1));syncNotes();fit();
}
function next(){let s=slides[cur],steps=all(s,'[data-step]');if(step<steps.length){animateStep(steps[step],s,false);step++;
 if(s.dataset.motion==='docstack'&&step===steps.length){s.classList.add('solved');record(G?.to(all(s,'.paperresult'),{autoAlpha:1,x:0,duration:.55,stagger:.16}));}
 }else if(cur<slides.length-1)go(cur+1)}
function prev(){let s=slides[cur],steps=all(s,'[data-step]');if(step>0){let e=steps[--step];G?.killTweensOf(e);G?.set(e,{clearProps:'transform,opacity,visibility'});e.classList.remove('revealed');if(e.dataset.full)e.textContent=e.dataset.full;if(e.hasAttribute('data-metrics-sum')){kill();const stageBox=s.querySelector('.metrics-stage'),grid=s.querySelector('.metricsgrid.metrics7');stageBox?.classList.remove('summarized');if(G){G.set(grid,{clearProps:'opacity,transform,filter'});G.set(all(s,'.metric-sparks i,.metrics-card,.metrics-total,.metrics-glow,.hl-bar'),{clearProps:'transform,opacity,visibility,filter'})}all(e,'[data-copy]').forEach(c=>{if(c.dataset.fullHtml!==undefined)c.innerHTML=c.dataset.fullHtml;else if(c.dataset.full!==undefined)c.textContent=c.dataset.full})}if(e.hasAttribute('data-metrics-all')){kill();G?.set(all(e,'.metric'),{clearProps:'transform,opacity,visibility'});all(e,'[data-count]').forEach(v=>{if(v.dataset.full)v.textContent=v.dataset.full})}if(s.dataset.motion==='docstack'){s.classList.remove('solved');G?.set(all(s,'.paperresult'),{autoAlpha:0})}}else if(cur>0)go(cur-1,true)}
document.getElementById('listGrid').innerHTML=slides.map((s,i)=>`<button class="listitem" data-goto="${i}"><span>${i+1} / ${slides.length}</span>${s.dataset.title.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</button>`).join('');
document.addEventListener('click',e=>{
 if(e.target.closest('#mPrev')){wakeDock();prev();return}
 if(e.target.closest('#mNext')){wakeDock();next();return}
 if(e.target.closest('#mList')){wakeDock();vis('listView');return}
 if(e.target.closest('#listClose')){document.getElementById('listView').hidden=true;return}
 let j=e.target.closest('[data-jump]');if(j){go(Number(j.dataset.jump)-1);return}
 let k=e.target.closest('[data-goto]');if(k){document.getElementById('listView').hidden=true;go(Number(k.dataset.goto));}
});
// Touch swipe & tap navigation for mobile
let ts=null;
document.addEventListener('touchstart',e=>{
 if(!touchSeen){touchSeen=true;fit();}
 wakeDock();
 if(print || !document.getElementById('listView').hidden || !document.getElementById('scriptView').hidden){ts=null;return}
 if(e.touches.length!==1){ts=null;return}
 if(e.target.closest('a,button,.replay,#mobileUi,#listView,#scriptView,[data-jump],[data-goto]')){ts=null;return}
 const t=e.touches[0];
 ts={x:t.clientX,y:t.clientY,t:Date.now(),onVideo:Boolean(e.target.closest('video'))};
},{passive:true});
document.addEventListener('touchend',e=>{
 if(!ts||e.changedTouches.length!==1){ts=null;return}
 const t=e.changedTouches[0], dx=t.clientX-ts.x, dy=t.clientY-ts.y, dt=Date.now()-ts.t, onVideo=ts.onVideo;
 ts=null;
 if(dt>700)return;
 if(Math.abs(dx)>=40 && Math.abs(dx)>Math.abs(dy)){
  if(dx<0)next(); else prev();
 }else if(!onVideo && Math.abs(dx)<15 && Math.abs(dy)<15){
  const vw=window.visualViewport?window.visualViewport.width:innerWidth;
  if(t.clientX<vw/3)prev(); else next();
 }
 wakeDock();
},{passive:true});
document.addEventListener('touchcancel',()=>{ts=null;},{passive:true});
function vis(id){let node=document.getElementById(id);node.hidden=!node.hidden;return !node.hidden}
async function full(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}fit()}
addEventListener('keydown',e=>{let k=e.key;if(k==='Escape'){document.getElementById('listView').hidden=true;document.getElementById('scriptView').hidden=true;return}if(['o','O','ㅇ'].includes(k)){vis('listView');return}if(['n','N','ㄴ'].includes(k)){if(vis('scriptView'))loadNotes();return}if(['f','F'].includes(k)){full();return}if(!document.getElementById('listView').hidden||!document.getElementById('scriptView').hidden)return;const v=slides[cur].querySelector('video');if(['r','R','ㄹ'].includes(k)&&v){v.currentTime=0;slides[cur].querySelector('.replay').hidden=true;v.play().catch(()=>{});return}if(k==='ArrowRight'||k==='ArrowDown'||k==='PageDown'){e.preventDefault();next()}else if(k==='ArrowLeft'||k==='ArrowUp'||k==='PageUp'){e.preventDefault();prev()}else if(k===' '){e.preventDefault();if(v){v.paused?v.play().catch(()=>{}):v.pause()}else next()}else if(k==='Home'){e.preventDefault();go(0)}else if(k==='End'){e.preventDefault();go(slides.length-1)}});
addEventListener('hashchange',()=>{let n=Number(location.hash.slice(1));if(n>=1&&n<=slides.length&&n-1!==cur)go(n-1)});
window.deckGo=(n,all=true,still=true)=>go(n-1,all,still);
window.deckNext=next;window.deckPrev=prev;window.deckState=()=>({slide:cur+1,step,total:slides.length,staticMode});
window.deckText=()=>slides.map(s=>({n:Number(s.dataset.n),texts:all(s,'[data-copy]').map(e=>e.dataset.full||e.textContent)}));
if(print){document.body.classList.add('print','static');slides.forEach(s=>{s.classList.add('active','solved');all(s,'[data-step]').forEach(e=>e.classList.add('revealed'));all(s,'.metrics-stage').forEach(e=>e.classList.add('summarized'))});}
else{let start=Number(location.hash.slice(1))||1;go(start-1,false,false)}
document.fonts.ready.then(fit);
})();
