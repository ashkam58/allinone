"use strict";
{
 const ordered=s=>range(s.board.length).filter(i=>s.board[i]).sort((a,b)=>s.board[a]-s.board[b]);
 function tally(s){
   const n=s.p.w,rows=Array(n).fill(0),cols=rows.slice();
   s.board.forEach((v,i)=>{if(v){rows[Math.floor(i/n)]++;cols[i%n]++}});
   return {rows,cols};
 }
 const adjacent=(a,b,n)=>Math.abs(a%n-b%n)+Math.abs(Math.floor(a/n)-Math.floor(b/n))===1;
 const train=`<svg class="engine" viewBox="0 0 64 64" aria-hidden="true">
  <g stroke="#20294b" stroke-width="3" stroke-linejoin="round">
   <path fill="#df3e49" d="M10 49V13Q10 6 32 6T54 13V49Z"/>
   <rect x="16" y="15" width="32" height="17" rx="4" fill="#b3f5fb"/>
   <path d="M32 15V32M16 47 7 60M48 47l9 13M11 55h42"/>
   <path d="M13 49h38" stroke-width="8" stroke-linecap="round"/>
   <circle cx="20" cy="40" r="5" fill="#ffed59"/><circle cx="44" cy="40" r="5" fill="#ffed59"/>
  </g></svg>`;
 const flag=`<svg viewBox="0 0 40 40" class="station" aria-hidden="true"><path d="M9 36V5M4 36h11" stroke="#153052" stroke-width="4" stroke-linecap="round"/><path fill="#ffb91c" stroke="#153052" stroke-width="2.4" d="M10 4 36 14 10 24Z"/></svg>`;
 function draw(s){
   const {p,board}=s,n=p.w,path=ordered(s),last=path.at(-1),counts=tally(s);
   function label(i,horizontal){
     const axis=horizontal?'rows':'cols',v=p[axis][i],current=counts[axis][i];
     return `<span class="target ${current===v?'met':''}" aria-label="${horizontal?'Row':'Column'} ${i+1}, ${current} of ${v}">${v}</span>`;
   }
   let out='<span></span>'+range(n).map(i=>label(i,false)).join('');
   board.forEach((v,i)=>{
     if(i%n===0)out+=label(Math.floor(i/n),true);
     const rock=p.rocks.includes(i),here=i===last,goal=i===p.end;
     const beside=adjacent(i,last,n)&&!rock&&!v;
     const content=here?train:goal?flag:rock?'<span class="boulder"></span>':i===p.start?'<b>A</b>':'';
     const desc=here?'Train':goal?'Finish':rock?'Rock':v?'Track '+v:'Grass';
     out+=cell(s,i,content,`${loc(i,n)}, ${desc}`,[beside?'beside':'',rock?'rock':'',goal?'finish':'',v?'used':''].join(' '));
   });
   const points=path.map(i=>`${i%n+.5},${Math.floor(i/n)+.5}`).join(' ');
   if(path.length>1)out+=`<svg class="rails" viewBox="0 0 ${n} ${n}" aria-hidden="true"><polyline points="${points}" stroke="#60391e" stroke-width=".43"/><polyline points="${points}" stroke="#ffc76a" stroke-width=".31"/><polyline points="${points}" stroke="#955534" stroke-width=".29" stroke-dasharray=".075 .12"/></svg>`;
   return boardGrid(s,out,'comic-board');
 }
 function play(s,i){
   const {p,board}=s,n=p.w,path=ordered(s),last=path.at(-1);
   if(board[i]){
     const keep=Math.max(1,board[i]-Number(i===last));
     path.slice(keep).forEach(j=>board[j]=0);
     return;
   }
   if(p.rocks.includes(i))return 'That rock blocks the track. Try another way.';
   if(!adjacent(last,i,n))return 'Go one square from the train, across or down the grid.';
   const {rows,cols}=tally(s),r=Math.floor(i/n),c=i%n;
   if(rows[r]>=p.rows[r]||cols[c]>=p.cols[c])return 'This line has enough track. Try a different direction.';
   if(i===p.end&&path.length+1!==p.answer.length)return 'Save the flag for last. Some lines still need more track.';
   board[i]=path.length+1;
   if(!path.every((v,j)=>v===p.answer[j])||p.answer[path.length]!==i){
     if(!range(n*n).some(j=>!board[j]&&!p.rocks.includes(j)&&adjacent(i,j,n)
       &&rows[Math.floor(j/n)]+Number(r===Math.floor(j/n))<p.rows[Math.floor(j/n)]
       &&cols[j%n]+Number(c===j%n)<p.cols[j%n]))return 'A dead end! Tap an earlier piece of track to try a new turn.';
   }
 }
 function hint(s){
   const path=ordered(s),{answer,w}=s.p;
   if(path.some((v,j)=>v!==answer[j])){
     const index=path.at(-1);
     return {index,cells:[index],msg:'Tap the train to back up. This branch leaves too little room for the other tracks.'};
   }
   const index=answer[path.length];
   if(index===undefined)return null;
   const {rows,cols}=tally(s),r=Math.floor(index/w),c=index%w;
   return {index,cells:[index],msg:`Head to ${spot(index,w)}. The row needs ${s.p.rows[r]-rows[r]} more, and the column needs ${s.p.cols[c]-cols[c]}.`};
 }
 games.tracks={
   title:'Rail Rush',desc:'Build a track to the flag.',skill:'Route planning and totals',
   prompt:'Reach the flag!',guide:'Tap or drag from the train. Match the track totals along both edges.',
   rules:['Each edge number counts the squares with track in that row or column. The starting square and the finish both count.',
     'Move one square at a time. Stay off rocks and avoid crossing your own track. A green number means the line is full.',
     'Tap earlier track to rewind, or tap the train to back up one step. Reach the flag last.'],
   recap:'Each square of track counts twice, once for its row and once for its column.',
   draw,play,hint,apply:play,drag:'trace',count:s=>[ordered(s).length,s.p.answer.length,'Track squares'],
   solved:s=>s.p.answer.every((i,j)=>s.board[i]===j+1)
 };
}
