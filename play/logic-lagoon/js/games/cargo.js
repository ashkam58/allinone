"use strict";
{
 const correct=(s,[a,b,total])=>s.board[a]+s.board[b]===total;
 const swap=(s,a,b)=>{[s.board[a],s.board[b]]=[s.board[b],s.board[a]]};
 function draw(s){
   const {board,p}=s,w=p.w,h=p.h;
   const crates=board.map((v,i)=>{
     const targets=p.sums.filter(([a,b])=>a===i||b===i).map(([a,b,n])=>`${n} with ${spot(a===i?b:a,w)}`);
     return cell(s,i,`<span class="crate"><b>${v}</b></span>`,`${loc(i,w)}, crate ${v}. Need ${targets.join(', ')}.`);
   }).join('');
   const links=p.sums.map(([a,b,n])=>{
     const x=((a%w+b%w+1)*50/w),y=((Math.floor(a/w)+Math.floor(b/w)+1)*50/h);
     return `<span aria-hidden="true" class="dock ${b-a>1?'downward':''} ${correct(s,[a,b,n])?'balanced':''}" style="left:${x}%;top:${y}%"><b>${n}</b></span>`;
   }).join('');
   return boardGrid(s,crates+links,'comic-board');
 }
 function play(s,i){
   if(s.selected===null){
     s.selected=i;
     return 'Choose another crate to swap their places.';
   }
   swap(s,s.selected,i);s.selected=null;
 }
 function hint(s){
   const {board,p}=s;
   // Prefer a crate beside an already correct neighbour, so the child can subtract.
   const wrong=range(board.length).filter(i=>board[i]!==p.answer[i]);
   if(!wrong.length)return null;
   let index=wrong[0],reason='';
   for(const i of wrong){
     for(const [a,b,v] of p.sums){
       if(a!==i&&b!==i)continue;
       const j=a===i?b:a;
       if(board[j]===p.answer[j]){
         index=i;reason=`Keep ${board[j]} at ${spot(j,p.w)}. ${v} minus ${board[j]} makes ${p.answer[i]}.`;
         break;
       }
     }
     if(reason)break;
   }
   const value=board.indexOf(p.answer[index]);
   if(!reason){
     const need=p.sums.filter(([a,b])=>a===index||b===index).map(link=>link[2]);
     reason=`Crate ${p.answer[index]} fits the ${need.length===1?'total':'totals'} ${need.join(' and ')} at ${spot(index,p.w)}.`;
   }
   return {index,value,cells:[index,value],msg:`${reason} Swap ${spot(index,p.w)} and ${spot(value,p.w)}.`};
 }
 games.cargo={
   title:'Cargo Sums',desc:'Swap crates to match sums.',skill:'Addition and missing numbers',
   prompt:'Balance every bridge!',guide:'Swap two crates. Each bridge shows the total its two crates must make.',
   rules:['Tap two crates to swap them, or drag one onto another. A number in a circle is a target.',
     'A bridge turns green and shows a check when the two crates at its ends add up to its target.',
     'One crate may touch several bridges. Try the smallest or largest total first. Match all the bridges at once.'],
   recap:'A crate can change more than one sum. Subtract a known crate from the target to find its partner.',
   draw,play,hint,apply:swap,drag:'swap',
   count:s=>[s.p.sums.filter(e=>correct(s,e)).length,s.p.sums.length,'Bridges balanced'],
   solved:s=>s.p.sums.every(e=>correct(s,e))
 };
}
