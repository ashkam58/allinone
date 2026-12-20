"use strict";
{
 const line=(i,j,n)=>i!==j&&(i%n===j%n||Math.floor(i/n)===Math.floor(j/n));
 const wrong=(s,a,b)=>s.board[a]&&s.board[b]&&s.board[a]>=s.board[b];
 const duplicate=(s,i)=>s.board.some((v,j)=>v&&v===s.board[i]&&line(i,j,s.p.w));
 function draw(s){
   const {p,board,selected}=s,n=p.w;
   const out=board.map((v,i)=>{
     const peer=selected!==null&&line(i,selected,n);
     const relation=p.signs.filter(e=>e.includes(i)).map(([a,b])=>a===i?'less than '+spot(b,n):'greater than '+spot(a,n));
     const css=[p.given[i]?'given':'',peer?'peer':'',duplicate(s,i)?'clash':''].join(' ');
     return cell(s,i,v?`<span class="digit">${v}</span>`:'', [loc(i,n),v||'empty',p.given[i]?'given':'',...relation].filter(Boolean).join(', '),css);
   }).join('');
   const signs=p.signs.map(([a,b])=>{
     const vertical=Math.abs(a-b)>1;
     const angle=vertical?(b>a?90:-90):b>a?0:180;
     const x=((a%n+b%n+1)*50/n),y=(Math.floor(a/n)+Math.floor(b/n)+1)*50/n;
     const state=(wrong(s,a,b)?'bad':board[a]&&board[b]?'ok':'')+([a,b].includes(selected)?' comparing':'');
     return `<svg viewBox="0 0 36 36" aria-hidden="true" class="mouth ${state}" style="left:${x}%;top:${y}%;transform:translate(-50%,-50%) rotate(${angle}deg)"><circle cx="18" cy="18" r="17"/><path d="M26 7 8 18l18 11" stroke="currentColor" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
   }).join('');
   return boardGrid(s,out+signs,'comic-board');
 }
 function play(s,i,type){
   if(type==='cell'){
     if(s.p.given[i])return 'Keep this clue. Pick a blank square.';
     s.selected=s.selected===i?null:i;
     return;
   }
   if(i>s.p.w)return;
   const k=s.selected;
   if(k===null)return 'Choose a square before picking a number.';
   s.board[k]=i;
   if(duplicate(s,k))return `There’s already a ${i} in this row or column.`;
   if(s.p.signs.some(([a,b])=>(k===a||k===b)&&wrong(s,a,b)))return 'Check the open mouth. The bigger number goes on the wide side.';
   s.selected=null;
 }
 function hint(s){
   const {board,p}=s,n=p.w;
   let index=board.findIndex((v,i)=>v&&v!==p.answer[i]);
   if(index>=0)return {index,cells:[index],value:0,msg:`Clear ${spot(index,n)}. That number blocks a comparison or a neighbour.`};
   const candidates=board.map((v,i)=>v?[v]:range(n).map(x=>x+1).filter(x=>!board.some((b,j)=>b===x&&line(i,j,n))));
   for(let k=0;k<n;k++)for(const [a,b] of p.signs){
     candidates[a]=candidates[a].filter(v=>v<Math.max(...candidates[b]));
     candidates[b]=candidates[b].filter(v=>v>Math.min(...candidates[a]));
   }
   const free=range(board.length).filter(i=>!board[i]);
   index=free.sort((a,b)=>candidates[a].length-candidates[b].length)[0];
   if(index===undefined)return null;
   const value=p.answer[index];
   const reason=candidates[index].length===1?'Only this number fits the row, column and mouths.':'Other numbers block a later comparison or repeat in a line.';
   return {index,cells:[index],value,msg:`Use ${value} at ${spot(index,n)}. ${reason}`};
 }
 games.gator={
   title:'Gator Grid',desc:'Feed the bigger number.',skill:'Inequalities and elimination',
   prompt:'Feed the hungry gators!',guide:'Use each number once per row and column. The open mouth faces the bigger number.',
   rules:['This is Futoshiki. Tap a white tile and a number in either order, or drag a number onto a tile. Green tiles are clues.',
     'In 2 < 3, the wide part opens toward 3. The point faces the smaller number. The signs can face up and down too.',
     'A row or column uses each number once. Check every sign before you finish.'],
   recap:'A chain of comparisons narrows the choices. A number smaller than its neighbor cannot be the biggest one.',
   draw,play,hint,apply:change,numeric:true,tools:games.sudoku.tools,count:games.sudoku.count,
   solved:s=>s.board.every((v,i)=>v&&!duplicate(s,i))&&s.p.signs.every(([a,b])=>s.board[a]<s.board[b])
 };
}
