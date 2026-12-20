"use strict";
{
 const shapes=['empty','star','heart','triangle','diamond','circle','bolt'];
 const glyph=['','M20 2 26 13 38 16 29 25 31 38 20 32 9 38 11 25 2 16 14 13Z',
    'M20 36C-19 11 15 -4 20 12 25 -4 59 11 20 36Z','M20 4 38 35H2Z','M20 2 36 20 20 38 4 20Z',
    'M20 4a16 16 0 1 1 0 32 16 16 0 1 1 0-32','M22 2 5 24H17L13 38 35 14H22L28 2Z'];
 const symbol=v=>v?`<svg class="symbol symbol${v}" viewBox="0 0 40 40" aria-hidden="true"><path d="${glyph[v]}" stroke="#212644" stroke-linejoin="round" stroke-width="2.6"/></svg>`:'?';
 const hits=(guess,code)=>guess.filter((v,i)=>v===code[i]).length;
 const matches=(guess,code)=>guess.filter(v=>code.includes(v)).length;
 const fits=(code,[guess,exact,other])=>hits(guess,code)===exact&&matches(guess,code)===exact+other;
 function draw(s){
   const {p,board}=s;
   const clues=p.clues.map(([guess,exact,other],k)=>{
     const okay=fits(board,p.clues[k]);
     const full=board.every(Boolean);
     const label=`Clue ${k+1}. ${guess.map(v=>shapes[v]).join(', ')}. ${exact} in place, ${other} elsewhere.`;
     return `<div role="img" aria-label="${label}" class="combination ${!full?'':okay?'fits':'miss'}">
      <span class="guess">${guess.map(symbol).join('')}</span><b>${exact}</b><b>${other}</b></div>`;
   }).join('');
   const selected=s.selected??board.indexOf(0);
   const code=board.map((v,i)=>cell(s,i,symbol(v),`Dial ${i+1}, ${shapes[v]}`,i===selected?'active-dial':'')).join('');
   return boardGrid(s,`<div class="clues"><div class="combination clue-header"><b>Clues</b><b>In place</b><b>Move</b></div>${clues}</div>
     <div class="lock">${code}</div>`,'comic-board');
 }
 function play(s,i,type){
   const {board,p}=s;
   if(type==='cell'){s.selected=i;return}
   if(i>p.symbols)return;
   let index=s.selected??board.indexOf(0);
   if(!i&&s.selected===null)index=board.findLastIndex(v=>v!==0);
   if(index<0)return 'Choose a dial to change it.';
   const prev=board.indexOf(i);
   if(i&&prev>=0&&prev!==index)board[prev]=board[index];
   board[index]=i;
   s.selected=null;
   if(board.every(Boolean)){
     const miss=p.clues.findIndex(c=>!fits(board,c));
     if(miss<0)return;
     const [guess,a,b]=p.clues[miss],right=hits(guess,board);
     return `Clue ${miss+1} needs ${a} in place and ${b} to move. Your code gives ${right} and ${matches(guess,board)-right}.`;
   }
 }
 function hint(s){
   const {board,p}=s;
   const error=board.findIndex((v,i)=>v&&v!==p.answer[i]);
   if(error>=0)return {index:error,value:0,cells:[error],msg:`Clear dial ${error+1}. The ${shapes[board[error]]} there prevents the clues from agreeing.`};
   let possible=[[]];
   for(const v of board){
     possible=possible.flatMap(code=>(v?[v]:range(p.symbols).map(j=>j+1)).filter(x=>!code.includes(x)).map(x=>code.concat(x)));
   }
   for(const [k,clue] of p.clues.entries()){
     possible=possible.filter(code=>fits(code,clue));
     const index=board.findIndex((v,i)=>!v&&possible.every(code=>code[i]===p.answer[i]));
     if(index<0)continue;
     const value=p.answer[index];
     const where=k===0?'Clue 1':`Clues 1 to ${k+1}`;
     return {index,value,cells:[index],msg:`${where} leave ${possible.length} possible ${possible.length===1?'code':'codes'}. Dial ${index+1} must be the ${shapes[value]}.`};
   }
   return null;
 }
 games.vault={
   title:'Secret Vault',desc:'Crack the shape clues.',skill:'Combining clues',
   prompt:'Find the secret code!',
   guide:'Use each shape at most once. “In place” means right spot. “Move” means right shape, wrong spot.',
   rules:['Each row is a guess. “In place” counts shapes already in the right spot. “Move” counts correct shapes that need a different spot. The rest are outside the code.',
     'For example, 2 in place and 0 to move in a three-shape guess means two stay exactly there. The other shape is not in the code.',
     'Tap shapes to fill the dials. To change a dial, tap it first. Picking a shape already in use swaps it over. Make every clue row turn green.'],
   recap:'Add the two counts to find how many shapes belong in the code. Compare the rows to work out their spots.',
   draw,play,hint,apply:change,numeric:true,
   tools:s=>range(s.p.symbols).map(j=>btn('num-'+(j+1),symbol(j+1),shapes[j+1],'symbol-key')).join('')+btn('num-0',icon('erase'),'Clear dial'),
   count:s=>[s.board.filter(Boolean).length,s.p.w,'Dials filled'],
   solved:s=>s.board.every(Boolean)&&new Set(s.board).size===s.p.w&&s.p.clues.every(c=>fits(s.board,c))
 };
}
