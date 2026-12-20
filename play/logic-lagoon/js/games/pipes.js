"use strict";
{
 // Each pipe has exactly two ends, stored clockwise from north.
 const ends=[1,2,4,8],names=['up','right','down','left'];
 function joins(s,i){
   const n=s.p.w;
   return ends.flatMap((bit,d)=>{
     const j=i+[-n,1,n,-1][d];
     if(!(bit&s.board[i])||Math.abs(i%n-j%n)>1||!(s.board[j]&ends[(d+2)%4]))return [];
     return [j];
   });
 }
 function connected(s){
   const seen=new Set([s.board.findIndex(Boolean)]);
   for(const i of seen)for(const j of joins(s,i))seen.add(j);
   return seen;
 }
 function shape(mask){
   const angle={3:0,6:90,12:180,9:270,5:0,10:90}[mask];
   const line=mask===5||mask===10?'M50 -2V102':'M50 -2V21Q50 50 79 50H102';
   const collar=`<rect x="27" y="3" width="46" height="12" rx="4" fill="#e7f5ff" stroke="#26315e" stroke-width="4"/>`;
   return `<svg class="fitting" viewBox="0 0 100 100" aria-hidden="true"><g transform="rotate(${angle} 50 50)" stroke-linejoin="round">
    <path d="${line}" fill="none" stroke="#102248" stroke-width="43"/>
    <path d="${line}" fill="none" stroke="#fb9d27" stroke-width="34"/>
    <path d="${line}" fill="none" class="filament" stroke="#ffdf69" stroke-width="16"/>
    <path d="${line}" class="current" fill="none" stroke="#fffbd9" stroke-width="5"/>
    ${collar}<g transform="rotate(${mask===5||mask===10?180:90} 50 50)">${collar}</g></g></svg>`;
 }
 function draw(s){
   const on=connected(s);
   return boardGrid(s,s.board.map((v,i)=>{
     if(!v)return `<span aria-hidden="true" class="insulator"></span>`;
     const desc=names.filter((_,d)=>v&ends[d]).join(' and ');
     return cell(s,i,shape(v),`${loc(i,s.p.w)}, pipe pointing ${desc}${on.has(i)?', powered':''}`,on.has(i)?'powered':'');
   }).join(''),'comic-board');
 }
 function play(s,i){
   const v=s.board[i];
   if(v)s.board[i]=((v<<1)&15)|(v>>3);
 }
 function hint(s){
   const index=s.board.findIndex((v,i)=>v!==s.p.answer[i]);
   if(index<0)return null;
   const n=s.p.w;
   const reason=index<n||index%n===0?'Keep both ends inside the board.':'Fit the pipes above and to the left before moving on.';
   return {index,cells:[index],msg:`Turn ${spot(index,n)} one click. ${reason}`};
 }
 games.pipes={
   title:'Power Loop',desc:'Twist the pipes into a loop.',skill:'Rotation and connectivity',
   prompt:'Power up one loop!',guide:'Tap pipes to rotate them. Connect all the ends into one glowing loop.',
   rules:['Tap a tile for a quarter turn clockwise. The bolts are empty spaces.',
     'Start at a corner. No pipe can point into a bolt or out of the grid.',
     'Gold pipes connect to the first pipe. Make every pipe glow and close the last two ends.'],
   recap:'Every pipe has two neighbors. When the last ends meet, energy can travel all the way around.',
   draw,play,hint,apply:play,
   count:s=>[s.board.filter((v,i)=>v&&joins(s,i).length===2).length,s.board.filter(Boolean).length,'Pipes joined at both ends'],
   solved:s=>s.board.every((v,i)=>!v||joins(s,i).length===2)&&connected(s).size===s.board.filter(Boolean).length
 };
}
