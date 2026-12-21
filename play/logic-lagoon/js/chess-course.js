"use strict";
const chessCourse=(()=>{
 // The first three blocks belong to the original edition. Keep their IDs.
 const chapters=[
  [0,'Meet the pieces'],[3,'Find my twin'],[4,'Straight or diagonal?'],[5,'Royal steps'],[6,'Jumps and marches'],
  [1,'Set up and play'],[7,'First captures'],[8,'Blocked paths'],[9,'Star trails'],[10,'Knight trails'],
  [2,'Plan a route'],[11,'Knight forks'],[12,'Escape check'],[13,'Give check'],[14,'Checkmate in one']
 ];
 const block=n=>Math.floor(n/perTier);
 const page=n=>chapters.findIndex(c=>c[0]===block(n));
 const order=chapters.flatMap(([id])=>range(perTier).map(i=>id*perTier+i));
 const tier=n=>Math.floor(page(n)/5);
 const label=n=>'Ch '+(page(n)+1)+' · '+(n%perTier+1);
 const indexOf=(t,n)=>chapters[t][0]*perTier+n;
 const next=n=>order[order.indexOf(n)+1];
 const count=t=>range(perTier).filter(i=>dataOf('chess',indexOf(t,i)).won).length;
 const tips={
  R:'Look along a row or a column.',B:'Follow a diagonal of one colour.',N:'Jump two squares, then one to the side.',
  K:'Look just one square away.',Q:'Look straight or diagonally.',P:'Walk one square up.'
 };
 for(const p of chessBoards){
  const name=chess.names[p.piece],tip=tips[p.piece];
  const text={
   stars:[`Which star?`,`Which star can the ${name} reach in one move?`,tip],
   take:['Take a pawn!',`Which dark pawn can the ${name} take now?`,p.piece==='P'?'A pawn captures one step diagonally ahead.':tip],
   blocked:['Find a clear path!',`Which star can the ${name} reach without jumping?`,'A friend blocks the other path.'],
   fork:['Knight fork!','Jump to a square that attacks both dark pieces.','One knight can threaten two pieces at once.'],
   escape:['Get out of check!','Tap the only safe square for the white king.','Your king is safe outside the attack.'],
   check:['Give check!',`Move the white ${name} to attack the dark king.`,'Check means the other king is under attack.'],
   mate:['Checkmate in one!',`Move the white ${name}. Give check with no escape!`,'The dark king cannot escape, block or capture the attacker.']
  };
  const [prompt,guide,recap]=p.kind==='find'?[`Find the ${name}!`,'Tap the piece that matches my shape.',tip]:
   p.kind==='trip'?[`${p.steps} moves to the star!`,`Can the ${name} get there in ${p.steps} moves?`,tip]:text[p.lesson];
  const given=Array(p.w*p.w).fill(0);
  if(p.start!==null)given[p.start]=1;
  LEVELS.chess.push({...p,prompt,guide,recap,h:p.w,given});
 }
 function menu(t){
  const group=Math.floor(t/5),n=session.n;
  const tabs=tiers.map((label,i)=>`<button data-action="tier-${i}" aria-pressed="${group===i}">${label}</button>`).join('');
  const topics=range(5).map(j=>{
   const k=group*5+j;
   return `<button data-action="chapter-${k}" aria-pressed="${k===t}"><b>${k+1}</b>${chapters[k][1]}<small>${count(k)} / 12</small></button>`;
  }).join('');
  const grid=range(12).map(i=>{
   const id=indexOf(t,i),p=LEVELS.chess[id],r=dataOf('chess',id);
   const picture=p.piece?chessArt(p.piece,'choice'+id,p.kind==='home'||p.classic):icon('grid',32);
   return btn('level-'+id,picture+(i+1)+(r.won?icon('star',16):''),label(id)+', '+p.prompt+(r.won?', solved':''),'chess-choice '+(id===n?'chosen':''));
  }).join('');
  openModal('15 chapters · 180 puzzles',`<div class="tabs">${tabs}</div><div class="chapter-list">${topics}</div>
    <div class="choices">${grid}</div>`,'course-menu');
  if(innerHeight<710&&t!==page(n))$('.choices',modal).scrollIntoView({block:'nearest'});
 }
 return {chapters,order,page,tier,label,next,menu};
})();
