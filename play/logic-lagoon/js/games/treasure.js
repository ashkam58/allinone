"use strict";
{
 const shapes=['●','◆','▲','■','♥','✚'];
 function clash(p,i,j){
   if(i===j)return '';
   const dx=Math.abs(i%p.w-j%p.w),dy=Math.abs(Math.floor(i/p.w)-Math.floor(j/p.w));
   return !dx?'column':!dy?'row':p.zones[i]===p.zones[j]?'region':Math.max(dx,dy)===1?'corner':'';
 }
 const blocked=(s,i)=>s.board.findIndex((v,j)=>v===1&&clash(s.p,i,j));
 function draw(s){
   const {p,board}=s,n=p.w;
   return boardGrid(s,board.map((v,i)=>{
     const z=p.zones[i],bad=v===1&&blocked(s,i)>=0;
     const css=`border-left-width:${i%n&&z!==p.zones[i-1]?3:0}px;border-top-width:${i>=n&&z!==p.zones[i-n]?3:0}px`;
     return cell(s,i,`<small>${shapes[z]}</small>`+(v===1?icon('gem',34):v===-1?icon('close'):''),`${loc(i,n)}, region ${z+1}, ${v===1?'treasure':v?'cross':'empty'}`,'zone z'+z+(bad?' clash':''),css);
   }).join(''));
 }
 function play(s,i){
   s.board[i]=s.board[i]===s.tool?0:s.tool;
   if(s.board[i]===1){
     const other=blocked(s,i);
     if(other<0)return;
     const why=clash(s.p,i,other);
     return why==='corner'?'Gems can’t touch, even at a corner.':`This ${why} has two gems. Which one could you move?`;
   }
 }
 function hint(s){
   const {p,board}=s;
   let index=board.findIndex((v,i)=>v===1&&!p.answer[i]||v===-1&&p.answer[i]);
   if(index>=0)return {index,cells:[index],value:0,msg:`Clear ${spot(index,p.w)}. That mark rules out a needed spot.`};
   const open=board.map((v,i)=>!v&&blocked(s,i)<0);
   let why='A gem here leaves room for the other regions to share the board.';
   for(const [name,key] of [['region',i=>p.zones[i]],['row',i=>Math.floor(i/p.w)],['column',i=>i%p.w]]){
     index=open.findIndex((v,i)=>v&&!open.some((o,j)=>o&&i!==j&&key(i)===key(j)));
     if(index>=0){why=`Only this spot is left in the ${name}.`;break}
   }
   if(index<0)index=p.answer.findIndex((v,i)=>v&&board[i]!==1);
   if(index<0)return null;
   return {index,cells:[index],value:1,msg:`Put a gem in ${spot(index,p.w)}. ${why}`};
 }
 games.treasure={title:'Treasure Hunt',desc:'Find a gem in every region.',skill:'Spatial deduction',draw,play,hint,apply:change,
   count:s=>[new Set(s.p.zones.filter((z,i)=>s.board[i]===1)).size,s.p.w,'Regions with gems'],
   tools:s=>tools(s,[[1,icon('gem')+' Gem'],[-1,icon('close')+' Mark']]),
   solved:s=>s.board.every((v,i)=>(v===1)===!!s.p.answer[i]),prompt:'Hide one gem per color.',
   guide:'One gem in each row, column and color. No touching, even at corners.',
   rules:['Each colored region has its own little symbol. Place exactly one gem per region.','Every row and column needs one gem too. Gems cannot touch, even diagonally.','Mark a space with × to rule it out. Tap again to remove a mark or a gem.'],
   recap:'Each gem rules out its row, its column, its region and all four diagonal neighbors.'};
}
