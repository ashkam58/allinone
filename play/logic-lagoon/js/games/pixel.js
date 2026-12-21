"use strict";
{
 const runs=a=>a.map(v=>v===1?'1':'0').join('').split('0').filter(Boolean).map(x=>x.length).join(' ')||'0';
 const line=(n,i,col)=>range(n).map(j=>col?i+j*n:i*n+j);
 const get=(arr,idx)=>idx.map(i=>arr[i]);
 function draw(s){
   const {board,p}=s,n=p.w;
   function clue(i,col){
     const ids=line(n,i,col),goal=runs(get(p.answer,ids)),done=goal===runs(get(board,ids));
     return `<span class="clue ${done?'met':''} ${col?'vertical':''}">${goal.replaceAll(' ',col?'<br>':' ')}</span>`;
   }
   let out='<span></span>'+range(n).map(i=>clue(i,true)).join('');
   board.forEach((v,i)=>{
     if(i%n===0)out+=clue(Math.floor(i/n),false);
     out+=cell(s,i,(v===-1?icon('close'):p.given[i]?'•':''),loc(i,n)+', '+(v===1?'filled':v?'cross':'empty'),v===1?'filled':'');
   });
   return boardGrid(s,out);
 }
 function play(s,i){
   if(s.p.given[i])return 'This painted tile is a clue. Keep it filled.';
   s.board[i]=s.board[i]===s.tool?0:s.tool;
 }
 function hint(s){
   const {p,board}=s;
   let index=board.findIndex((v,i)=>v===1&&!p.answer[i]||v===-1&&p.answer[i]);
   if(index>=0)return {index,cells:[index],value:0,msg:`Clear ${spot(index,p.w)}. That mark doesn’t fit the finished picture.`};
   const n=p.w;
   for(const col of [false,true])for(let i=0;i<n;i++){
     const ids=line(n,i,col),goal=runs(get(p.answer,ids));
     const possible=range(2**n).map(a=>range(n).map(k=>a>>k&1)).filter(row=>runs(row)===goal&&row.every((v,j)=>!board[ids[j]]||v===Number(board[ids[j]]===1)));
     const j=ids.findIndex((idx,k)=>!board[idx]&&possible.length&&possible.every(row=>row[k]));
     if(j>=0){
       index=ids[j];
       return {index,cells:[index],value:1,msg:`Paint ${spot(index,n)}. Every way to fit “${goal}” in this ${col?'column':'row'} covers it.`};
     }
   }
   index=p.answer.findIndex((v,i)=>v&&!board[i]);
   if(index<0)return null;
   return {index,cells:[index],value:1,msg:`Paint ${spot(index,n)} to make the row and column clues fit together.`};
 }
 games.pixel={title:'Pixel Pictures',desc:'Reveal a hidden picture.',skill:'Visual reasoning',draw,play,hint,apply:change,
   count:s=>[range(s.p.w*2).filter(i=>{
     const ids=line(s.p.w,i%s.p.w,i>=s.p.w);
     return runs(get(s.board,ids))===runs(get(s.p.answer,ids));
   }).length,2*s.p.w,'Clues matched'],
   tools:s=>tools(s,[[1,icon('grid')+' Paint'],[-1,icon('close')+' Mark']]),
   solved:s=>s.board.every((v,i)=>(v===1)===!!s.p.answer[i]),prompt:'Paint the secret picture.',
   guide:'Numbers show groups of painted tiles. Leave a gap between groups.',
   rules:['Each clue counts a run of painted tiles across that row or down that column. A zero means leave it empty.','For “2 1”, paint two together, leave at least one gap, then paint one. A dot marks a given tile.','Use × to mark empty tiles or just leave them blank. Tap again to undo a mark.'],
   recap:'A tile belongs to both a row and a column. Checking both clues helps you decide what to paint.'};
}
