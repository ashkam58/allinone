"use strict";
const hasNumberPad=s=>s.id==='gator'||s.id==='sudoku';
const settle='cubic-bezier(.18,.76,.24,1)';

// Board templates have fixed cell order. Keep the real buttons, keyboard focus,
// pointer targets and unfinished transitions when only a few values change.
function updateSurface(host,html){
 const template=document.createElement('template');
 template.innerHTML=html;
 function syncChildren(parent,incoming){
   const nodes=Array.from(incoming.childNodes);
   for(let i=0;i<nodes.length;i++){
     const next=nodes[i],old=parent.childNodes[i];
     if(!old){parent.append(next);continue}
     if(old.isEqualNode(next))continue;
     if(old.nodeName!==next.nodeName||old.nodeType!==1){old.replaceWith(next);continue}
     for(const attr of Array.from(old.attributes))if(!next.hasAttribute(attr.name))old.removeAttribute(attr.name);
     for(const attr of next.attributes)if(old.getAttribute(attr.name)!==attr.value)old.setAttribute(attr.name,attr.value);
     syncChildren(old,next);
   }
   while(parent.childNodes.length>nodes.length)parent.lastChild.remove();
 }
 syncChildren(host,template.content);
}

function easeNode(el,frames,duration=280,delay=0){
 if(!el||reduce()||!el.animate)return;
 el.lagoonTween?.cancel();
 const fx=el.animate(frames,{duration,delay,easing:settle,fill:'backwards'});
 el.lagoonTween=fx;
 fx.onfinish=()=>{if(el.lagoonTween===fx)delete el.lagoonTween};
 return fx;
}
function stopMotion(){
 for(const el of $$('main *'))el.lagoonTween?.cancel();
 for(const layer of $$('.confetti-layer,.comic-pop,.number-flight')){
   gsap.killTweensOf([layer,...layer.children]);layer.remove();
 }
}
function arrive(){
 easeNode($('.playmat'),[{opacity:.62,transform:'translateY(7px)'},{opacity:1,transform:'none'}],340);
 easeNode($('.task'),[{opacity:.55,transform:'translateY(4px)'},{opacity:1,transform:'none'}],310,30);
}
function gatorCoach(){
 return `<span class="fox gator-coach" aria-hidden="true"><svg viewBox="0 0 96 88">
 <g stroke="#143750" stroke-linejoin="round" stroke-linecap="round" stroke-width="3.7">
 <path fill="#299d69" d="M14 41 3 34 8 50 3 54 19 68 38 47"/>
 <path fill="#a2e862" d="M11 44C8 32 13 9 29 9Q37 9 42 16C49 4 69 9 67 31L80 33Q94 33 93 49L88 59C88 79 61 83 37 77Q11 72 11 44"/>
 <path fill="#fff6bd" stroke="none" d="M18 56Q38 62 89 52Q91 75 59 77Q25 79 18 56"/>
 <g class="eyes">
 <ellipse cx="29" cy="31" rx="12" ry="15" fill="#fff"/><ellipse cx="52" cy="29" rx="11" ry="14" fill="#fff"/>
 <g fill="#143750" stroke="none"><ellipse cx="32" cy="33" rx="5" ry="8"/><ellipse cx="55" cy="31" rx="5" ry="8"/>
 <circle fill="white" cx="33" cy="30" r="2"/><circle fill="white" cx="56" cy="28" r="2"/></g></g>
 <path d="M36 47Q53 29 77 33C96 34 96 56 83 59Q59 65 34 56" fill="#92df5d"/>
 <g class="smile"><path fill="#fff" stroke-width="2.7" d="m43 58 6 10 5-8m14 1 5 7 5-9"/>
 <path d="M33 55Q60 67 86 58M30 57l5-5" fill="none"/></g>
 <path d="M70 42l1 2m10-3 1 2"/><ellipse cx="21" cy="50" rx="6" ry="4" fill="#ff997a" stroke="none"/>
 </g></svg></span>`;
}
function coachReaction(kind){
 const coach=$('.coach .fox');
 if(!coach||reduce())return;
 const nod=kind==='win'?-7:kind==='hint'?5:-3;
 easeNode(coach,[{transform:'none'},{transform:`translateY(${kind==='win'?-5:-2}px) rotate(${nod}deg)`,offset:.35},{transform:'none'}],kind==='win'?700:520);
 easeNode($('.eyes',coach),[{transform:'scaleY(1)'},{transform:'scaleY(.13)'},{transform:'scaleY(1)'}],230,120);
}
function animateFeedback(s,oldCount,previousMessage){
 const feedback=$('.feedback');
 if(feedback.classList.contains('active')){
   if(feedback.textContent!==previousMessage){
     easeNode(feedback,[{opacity:.65,transform:'translateY(3px)'},{opacity:1,transform:'none'}],280);
     coachReaction(s.hint?'hint':'message');
   }
   return;
 }
 const now=$$('.live-track i.on').length;
 if(now!==oldCount){
   easeNode($('.live b'),[{opacity:.62,transform:'translateY(3px)'},{opacity:1,transform:'none'}],250);
   $$('.live-track .on').slice(oldCount).forEach((el,i)=>{
     easeNode(el,[{opacity:.3,transform:'scaleX(.3)'},{opacity:1,transform:'none'}],290,Math.min(i*35,120));
   });
 }
}
function highlightChoice(s,previous){
 if(s.selected===null||s.selected===previous)return;
 const target=$('.puzzle [data-cell="'+s.selected+'"]');
 easeNode($('.digit,.crate,.land',target),[{scale:'.96'},{scale:'1'}],240);
 if(hasNumberPad(s)){
   $$('.puzzle .peer').forEach((cell,i)=>{
     easeNode(cell,[{filter:'brightness(1.055)'},{filter:'none'}],250,Math.min(i*18,100));
   });
 }
}
function animateNumber(s,index,fromKey){
 const v=s.board[index],el=$('.puzzle [data-cell="'+index+'"]'),digit=$('.digit',el);
 if(!digit)return;
 const key=fromKey&&$('.toolbox [data-action="num-'+v+'"]');
 if(key){
   const from=key.getBoundingClientRect(),to=el.getBoundingClientRect();
   const dx=from.left+from.width/2-to.left-to.width/2;
   const dy=from.top+from.height/2-to.top-to.height/2;
   const chip=document.createElement('span');
   chip.className='number-flight';chip.textContent=v;chip.setAttribute('aria-hidden','true');
   chip.style.left=(to.left+to.width/2)+'px';chip.style.top=(to.top+to.height/2)+'px';
   document.body.append(chip);
   const flight=easeNode(chip,[
     {transform:`translate(${dx}px,${dy}px) scale(.85)`,opacity:.25},
     {transform:`translate(${dx*.44}px,${dy*.42-12}px) scale(1)`,opacity:.95,offset:.53},
     {transform:'none',opacity:0}
   ],315);
   if(flight)flight.onfinish=()=>chip.remove();else chip.remove();
 }
 easeNode(digit,[{opacity:.2,transform:'translateY(5px) scale(.8)'},{opacity:1,transform:'none'}],280,key?120:0);
 if(s.id==='gator'){
   const mouths=$$('.puzzle .mouth');
   s.p.signs.forEach(([a,b],i)=>{
     if(index===a||index===b){
       easeNode($('path',mouths[i]),[{transform:'scaleY(1)'},{transform:'scaleY(.58)'},{transform:'scaleY(1)'}],410,key?130:0);
     }
   });
 }
}
function animateMove(s,before,changed,from,source){
 if(!changed.length||reduce())return;
 const board=$('.puzzle .board');
 if(s.id==='chess')chessMotion(s,before.indexOf(1),s.board.indexOf(1));
 else if(hasNumberPad(s))animateNumber(s,changed[0],source==='num');
 else if(comicGames.includes(s.id))animateComic(s,before,changed,source);
 else if(s.p.edges){
   const [a,b]=s.p.edges[changed[0]],across=Math.floor(s.p.cells[a]/s.p.w)===Math.floor(s.p.cells[b]/s.p.w);
   const group=$('[data-edge="'+changed[0]+'"]',board);
   const start=from===b?'100%':'0%';
   for(const band of $$('.rail,.track,.planks',group)){
     const origin=across?start+' 50%':'50% '+start;
     easeNode(band,[{transformOrigin:origin,transform:across?'scaleX(0)':'scaleY(0)'},{transformOrigin:origin,transform:'none'}],300);
   }
   for(const i of [a,b]){
     easeNode($('[data-cell="'+i+'"] .land',board),[{scale:'.97'},{scale:'1.045'},{scale:'1'}],390,i===from?0:80);
   }
 }else{
   for(const i of changed){
     const node=$('[data-cell="'+i+'"]',board);
     if(s.id==='lights'){
       easeNode($('svg',node),[{scale:'.88',opacity:.65},{scale:'1',opacity:1}],340,i===source?0:65);
     }else if(s.id==='treasure'){
       easeNode($('svg',node),[{opacity:.1,transform:'translateY(-5px) scale(.76)'},{opacity:1,transform:'none'}],320);
     }else if(s.id==='pixel'){
       easeNode(node,[{filter:'brightness(1.18)',scale:'.94'},{filter:'none',scale:'1'}],230);
     }
   }
 }
 if(s.finished)finishMotion(s);
}
function finishMotion(s){
 coachReaction('win');
 easeNode($('.reward .star'),[{transform:'rotate(-15deg) scale(.68)'},{transform:'none'}],440);
 easeNode($('.meter .current'),[{scale:'.9'},{scale:'1.13'},{scale:'1'}],490);
 if(comicGames.includes(s.id))comicFinish(s);
}

// Keep digit drags independent from board drawing gestures such as tracing a loop.
let heldKey=null,ignoreDropClick=false;
function releaseDigit(){
 if(!heldKey)return;
 heldKey.key.classList.remove('lifting');
 heldKey.over?.classList.remove('drop-number');
 heldKey.chip?.remove();
 heldKey=null;
}
document.addEventListener('pointerdown',e=>{
 ignoreDropClick=false;
 if(!session||session.finished||!hasNumberPad(session)||modal.open||e.button!==0||!e.isPrimary)return;
 const key=e.target.closest('.toolbox [data-action^="num-"]');
 if(!key)return;
 releaseDigit();
 heldKey={key,pointer:e.pointerId,value:+key.dataset.action.slice(4),x:e.clientX,y:e.clientY};
});
function dropTile(e){
 const el=document.elementFromPoint(e.clientX,e.clientY)?.closest('.puzzle [data-cell]');
 return el&&!session.p.given[+el.dataset.cell]?el:null;
}
document.addEventListener('pointermove',e=>{
 const d=heldKey;
 if(!d||d.pointer!==e.pointerId)return;
 if(!d.chip){
   if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<7)return;
   d.chip=document.createElement('span');
   d.chip.className='number-drag';
   d.chip.setAttribute('aria-hidden','true');
   d.chip.textContent=d.value||'×';
   d.key.classList.add('lifting');
   document.body.append(d.chip);
 }
 d.chip.style.transform=`translate3d(${e.clientX}px,${e.clientY-19}px,0)`;
 const tile=dropTile(e);
 if(d.over!==tile){
   d.over?.classList.remove('drop-number');
   d.over=tile;
   d.over?.classList.add('drop-number');
 }
});
document.addEventListener('pointerup',e=>{
 if(!heldKey||heldKey.pointer!==e.pointerId)return;
 const {chip,value}=heldKey;
 const tile=chip&&dropTile(e);
 releaseDigit();
 if(!chip)return;
 ignoreDropClick=true;
 if(tile){
   session.selected=+tile.dataset.cell;
   move(value,'place');
 }
});
document.addEventListener('pointercancel',releaseDigit);
window.addEventListener('blur',releaseDigit);
window.addEventListener('hashchange',releaseDigit);
