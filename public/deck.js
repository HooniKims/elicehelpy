(() => {
'use strict';
const stage=document.getElementById('stage'), slides=[...document.querySelectorAll('.slide')], trans=document.getElementById('transition');
const query=new URLSearchParams(location.search), print=query.has('print');
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
let cur=0,step=0,live=[],notes=null,lock=false,staticMode=false;
const all=(s,q)=>[...s.querySelectorAll(q)];
const record=t=>{if(t)live.push(t);return t};
const G=window.gsap;
function fit(){if(print)return;const z=Math.min(innerWidth/1920,innerHeight/1080);stage.style.transform=`translate(${(innerWidth-1920*z)/2}px,${(innerHeight-1080*z)/2}px) scale(${z})`}
addEventListener('resize',fit);fit();
all(document,'[data-copy]').forEach(e=>{e.dataset.full=e.textContent;if(e.hasAttribute('data-editorial-title'))e.dataset.fullHtml=e.innerHTML});
function kill(){live.forEach(t=>t.kill?.());live=[];if(G)G.killTweensOf(trans.children);trans.style.visibility='hidden'}
function restore(s){all(s,'[data-copy]').forEach(e=>{if(e.dataset.fullHtml!==undefined)e.innerHTML=e.dataset.fullHtml;else if(e.dataset.full!==undefined)e.textContent=e.dataset.full});all(s,'[data-step]').forEach(e=>e.classList.remove('revealed'));s.classList.remove('solved');if(G){G.set(all(s,'.enter,.step,.deco,.product,.mascot,.tool-shot,.greet-art,.hl-bar,.hl-txt,.editorial-lead,.tilefield i,.tokenlayers i,.paperresult,.lane,.window-dots i,.diagram,.gauge i'),{clearProps:'transform,opacity,visibility,clipPath,filter,strokeDasharray,strokeDashoffset,backgroundColor,color'});}}
function typing(el,seconds=1.5){const text=el.dataset.full||el.textContent; if(!G||reduced()||staticMode){el.textContent=text;return}const obj={n:0};el.textContent='';record(G.to(obj,{n:text.length,duration:seconds,ease:'none',onUpdate:()=>el.textContent=text.slice(0,Math.round(obj.n)),onComplete:()=>el.textContent=text}))}
function count(el,sec=.92){const text=el.dataset.full||el.textContent;if(!G||reduced()||staticMode){el.textContent=text;return}
 let pos=text.lastIndexOf(' · ');let a=pos>=0?text.slice(0,pos+3):'',b=pos>=0?text.slice(pos+3):text;
 let matches=[...b.matchAll(/[0-9][0-9,]*/g)], obj={p:0};if(!matches.length)return;
 const render=()=>{let z='',i=0;for(const m of matches){z+=b.slice(i,m.index);let target=Number(m[0].replace(/,/g,'')),v=Math.round(obj.p*target);z+=m[0].includes(',')?v.toLocaleString('en-US'):String(v);i=m.index+m[0].length}el.textContent=a+z+b.slice(i)};
 render();record(G.to(obj,{p:1,duration:sec,ease:'power3.out',onUpdate:render,onComplete:()=>el.textContent=text}));}
function animateEnter(s){
 if(!G||reduced()||staticMode)return;
 const type=s.dataset.motion, heading=s.querySelector('.title'),decor=all(s,'.deco,.tilefield i'),parts=all(s,'.enter').filter(e=>e!==heading&&!e.classList.contains('mascot')&&!e.closest('[data-step]')),imgs=all(s,'.mascot');
 const dofrom=(targets,vars)=>{if(targets&&(!Array.isArray(targets)||targets.length))record(G.from(targets,{duration:.68,ease:'power3.out',...vars}))};
 const fx={
 poster:{x:-240,autoAlpha:0,duration:.9},type:{x:-35,autoAlpha:0,duration:.6},impact:{scale:1.18,y:90,autoAlpha:0,ease:'back.out(1.3)'},stamp:{y:42,autoAlpha:0},route:{x:-100,autoAlpha:0},split:{y:-75,autoAlpha:0},riso:{x:-200,autoAlpha:0,rotation:-3},docstack:{x:-120,autoAlpha:0},cutout:{rotation:-4,x:-115,autoAlpha:0},sketch:{clipPath:'inset(0 100% 0 0)'},marker:{clipPath:'inset(0 100% 0 0)',y:12,duration:.78},count:{y:-60,autoAlpha:0},panels:{scale:.84,autoAlpha:0},sticker:{y:-55,scale:.91,autoAlpha:0,ease:'back.out(1.5)'},prompt:{x:80,autoAlpha:0},sun:{y:100,autoAlpha:0,ease:'back.out(1.3)'},hop:{y:120,rotation:2,autoAlpha:0,ease:'bounce.out'},rules:{x:-100,autoAlpha:0},balloon:{scale:.88,autoAlpha:0,ease:'back.out(2)'},glide:{x:120,autoAlpha:0},paper:{y:-85,autoAlpha:0},designer:{clipPath:'inset(0 0 100% 0)'},sketchcards:{clipPath:'inset(0 100% 0 0)'},newsreel:{scale:.94,autoAlpha:0,duration:.45,ease:'power4.out'},columns:{y:55,autoAlpha:0},pop:{x:-310,scale:.95,autoAlpha:0,duration:.85},draw:{clipPath:'inset(0 100% 0 0)'},terminal:{y:35,autoAlpha:0},hud:{scale:1.12,autoAlpha:0},morph:{y:34,scale:.92,autoAlpha:0},build:{y:60,autoAlpha:0},spreadsheet:{x:-64,autoAlpha:0},files:{y:60,autoAlpha:0},assembly:{x:-150,autoAlpha:0,duration:.74},clay:{y:-60,autoAlpha:0,ease:'back.out(1.4)'},shapes:{rotation:-3,y:35,autoAlpha:0},pencil:{clipPath:'inset(0 100% 0 0)'},token:{y:110,autoAlpha:0},scan:{clipPath:'inset(0 0 100% 0)'},flip:{rotationX:-45,autoAlpha:0},dashboard:{y:-40,autoAlpha:0},layers:{y:95,autoAlpha:0},swiss:{x:-180,autoAlpha:0},brick:{y:-70,autoAlpha:0},geometry:{rotate:-4,autoAlpha:0},dial:{rotate:4,scale:.95,autoAlpha:0},book:{rotationY:-25,autoAlpha:0},metrics:{y:42,autoAlpha:0},desk:{x:175,autoAlpha:0},curtain:{scale:.9,autoAlpha:0}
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
 if(type==='cutout'||type==='sketch'||type==='marker'||type==='sticker'||type==='hop'||type==='balloon'||type==='paper'||type==='designer'||type==='newsreel'||type==='hud'||type==='assembly'||type==='scan') {
 const frame=s.querySelector('.vframe'); if(frame){dofrom(frame,{scale:type==='newsreel'?.96:.98,x:type==='assembly'?-95:0,y:type==='hop'?80:type==='assembly'?0:35,autoAlpha:0,delay:.18,duration:.64,ease:type==='hop'?'back.out(1.1)':'power2.out'});}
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
}
function animateStep(e,s,instant){
 e.classList.add('revealed');
 if(instant||staticMode||reduced()||!G){if(e.dataset.full)e.textContent=e.dataset.full;return}
 const t=s.dataset.motion;
 const f={
 stamp:{scale:.82,y:40,rotate:-3,ease:'back.out(2)'},route:{scale:.85,x:-35,ease:'back.out(1.6)'},split:{scale:.76,y:16,duration:.42,ease:'back.out(1.8)'},docstack:{x:-130,y:25,rotate:-1.7},count:{x:90},prompt:{scale:.9,y:35},rules:{clipPath:'inset(0 100% 0 0)'},glide:{x:-120},sketchcards:{rotate:-4,y:65,scale:.94},draw:{clipPath:'inset(0 100% 0 0)'},morph:{scaleX:.66,scaleY:.8,y:25},build:{y:130,scale:.9},spreadsheet:{clipPath:'inset(0 100% 0 0)'},files:{y:-130,rotate:3},clay:{y:-130,ease:'back.out(1.5)'},shapes:{scale:.8,x:30,ease:'back.out(1.2)'},token:{y:100},flip:{rotationY:70},dashboard:{scale:.84,y:40,ease:'back.out(1.2)'},layers:{y:-95,rotationX:22},geometry:{x:120,rotate:-3},dial:{scale:.8},book:{rotationY:-55,transformOrigin:'left center'},metrics:{scale:.78,y:80,ease:'back.out(1.2)'}
 };
 record(G.from(e,{duration:.62,ease:'power3.out',autoAlpha:0,...(f[t]||{y:48})}));
 if(t==='draw'){all(e,'.diagram path').forEach(p=>{const L=p.getTotalLength();G.set(p,{strokeDasharray:L,strokeDashoffset:L});record(G.to(p,{strokeDashoffset:0,duration:.85}))})}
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
 let v=s.querySelector('video');if(v&&!staticMode){let rp=s.querySelector('.replay');rp.hidden=true;try{v.currentTime=0}catch{};if(!reduced())v.play().catch(()=>{rp.hidden=false});else rp.hidden=false;
 v.onended=()=>rp.hidden=false;v.onclick=()=>v.paused?v.play().catch(()=>{}):v.pause();rp.onclick=()=>{v.currentTime=0;rp.hidden=true;v.play().catch(()=>{})}}
 if(!print)history.replaceState(null,'','#'+(cur+1));syncNotes();fit();
}
function next(){let s=slides[cur],steps=all(s,'[data-step]');if(step<steps.length){animateStep(steps[step],s,false);step++;
 if(s.dataset.motion==='docstack'&&step===steps.length){s.classList.add('solved');record(G?.to(all(s,'.paperresult'),{autoAlpha:1,x:0,duration:.55,stagger:.16}));}
 }else if(cur<slides.length-1)go(cur+1)}
function prev(){let s=slides[cur],steps=all(s,'[data-step]');if(step>0){let e=steps[--step];G?.killTweensOf(e);G?.set(e,{clearProps:'transform,opacity,visibility'});e.classList.remove('revealed');if(e.dataset.full)e.textContent=e.dataset.full;if(s.dataset.motion==='docstack'){s.classList.remove('solved');G?.set(all(s,'.paperresult'),{autoAlpha:0})}}else if(cur>0)go(cur-1,true)}
document.getElementById('listGrid').innerHTML=slides.map((s,i)=>`<button class="listitem" data-goto="${i}"><span>${i+1} / ${slides.length}</span>${s.dataset.title.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</button>`).join('');
document.addEventListener('click',e=>{let j=e.target.closest('[data-jump]');if(j){go(Number(j.dataset.jump)-1);return}let k=e.target.closest('[data-goto]');if(k){document.getElementById('listView').hidden=true;go(Number(k.dataset.goto));}});
function vis(id){let node=document.getElementById(id);node.hidden=!node.hidden;return !node.hidden}
async function full(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}fit()}
addEventListener('keydown',e=>{let k=e.key;if(k==='Escape'){document.getElementById('listView').hidden=true;document.getElementById('scriptView').hidden=true;return}if(['o','O','ㅇ'].includes(k)){vis('listView');return}if(['n','N','ㄴ'].includes(k)){if(vis('scriptView'))loadNotes();return}if(['f','F'].includes(k)){full();return}if(!document.getElementById('listView').hidden||!document.getElementById('scriptView').hidden)return;const v=slides[cur].querySelector('video');if(['r','R','ㄹ'].includes(k)&&v){v.currentTime=0;slides[cur].querySelector('.replay').hidden=true;v.play().catch(()=>{});return}if(k==='ArrowRight'||k==='ArrowDown'||k==='PageDown'){e.preventDefault();next()}else if(k==='ArrowLeft'||k==='ArrowUp'||k==='PageUp'){e.preventDefault();prev()}else if(k===' '){e.preventDefault();if(v){v.paused?v.play().catch(()=>{}):v.pause()}else next()}else if(k==='Home'){e.preventDefault();go(0)}else if(k==='End'){e.preventDefault();go(slides.length-1)}});
addEventListener('hashchange',()=>{let n=Number(location.hash.slice(1));if(n>=1&&n<=slides.length&&n-1!==cur)go(n-1)});
window.deckGo=(n,all=true,still=true)=>go(n-1,all,still);
window.deckNext=next;window.deckPrev=prev;window.deckState=()=>({slide:cur+1,step,total:slides.length,staticMode});
window.deckText=()=>slides.map(s=>({n:Number(s.dataset.n),texts:all(s,'[data-copy]').map(e=>e.dataset.full||e.textContent)}));
if(print){document.body.classList.add('print','static');slides.forEach(s=>{s.classList.add('active','solved');all(s,'[data-step]').forEach(e=>e.classList.add('revealed'))});}
else{let start=Number(location.hash.slice(1))||1;go(start-1,false,false)}
document.fonts.ready.then(fit);
})();
