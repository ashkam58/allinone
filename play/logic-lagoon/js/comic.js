"use strict";
const comicGames=['chess','tracks','gator','eclipse','pipes','vault','cargo'];

function animateComic(s,before,changed,source){
 const board=$('.puzzle .board'),tile=i=>$('[data-cell="'+i+'"]',board);
 const stamp=(node,delay=0)=>easeNode(node,[{scale:'.91'},{scale:'1.05'},{scale:'1'}],370,delay);
 if(s.id==='tracks'){
   const from=tile(before.indexOf(Math.max(...before)));
   const to=tile(s.board.indexOf(Math.max(...s.board)));
   easeNode($('.engine',to),[
     {transform:`translate(${from.offsetLeft-to.offsetLeft}px,${from.offsetTop-to.offsetTop}px) rotate(${from.offsetLeft>to.offsetLeft?6:-6}deg)`},
     {transform:'none'}
   ],280);
   const targets=$$('.target',board);
   for(const i of changed){
     const row=s.p.w+Math.floor(i/s.p.w),col=i%s.p.w;
     for(const index of [row,col])if(targets[index].classList.contains('met'))stamp(targets[index],80);
   }
 }else if(s.id==='eclipse'){
   easeNode($('.celestial',tile(changed[0])),[{scale:'.74',rotate:'-12deg',opacity:.35},{scale:'1',rotate:'0deg',opacity:1}],325);
 }else if(s.id==='pipes'){
   const i=changed[0],pipe=$('.fitting',tile(i));
   const turn=source==='undo'?90:-90;
   easeNode(pipe,[{rotate:turn+'deg'},{rotate:'0deg'}],305);
 }else if(s.id==='vault'){
   for(const i of changed) easeNode($('.symbol',tile(i)),[{transform:'translateY(-32%)',opacity:0},{transform:'none',opacity:1}],300);
 }else if(s.id==='cargo'){
   const [a,b]=changed.map(tile);
   for(const [from,to] of [[a,b],[b,a]]){
     const held=drag?.origin===from&&drag.used;
     const dx=from.offsetLeft-to.offsetLeft+(held?drag.dx:0),dy=from.offsetTop-to.offsetTop+(held?drag.dy:0);
     easeNode($('.crate',to),[
       {transform:`translate(${dx}px,${dy}px)`},
       {transform:`translate(${dx*.5-dy*.16}px,${dy*.5+dx*.16}px) scale(1.04)`,offset:.5},
       {transform:'none'}
     ],430);
   }
   s.p.sums.forEach(([i,j,total],k)=>{
     if(before[i]+before[j]!==total&&s.board[i]+s.board[j]===total)stamp($$('.dock b',board)[k],230);
   });
 }
}
function comicFinish(s){
 const badge=document.createElement('span');
 badge.className='comic-pop';
 badge.setAttribute('aria-hidden','true');
 badge.textContent={tracks:'CHOO!',gator:'CHOMP!',eclipse:'WOW!',pipes:'ZAP!',vault:'CLICK!',cargo:'BOOM!'}[s.id];
 if(s.id==='chess')badge.textContent=s.p.piece==='N'?'HOP!':s.p.capture?'GOT IT!':'YAY!';
 $('.playmat').append(badge);
 gsap.timeline({onComplete:()=>badge.remove()})
   .fromTo(badge,{scale:.8,rotation:-12,opacity:0},{scale:1,rotation:-8,opacity:1,duration:.42,ease:'power2.out'},.18)
   .to(badge,{y:-8,opacity:0,duration:.44,ease:'sine.inOut'},1.15);
}
