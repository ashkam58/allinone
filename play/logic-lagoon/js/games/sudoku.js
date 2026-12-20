"use strict";
{
 function unit(i,j,n){
   if(i===j)return '';
   if(Math.floor(i/n)===Math.floor(j/n))return 'row';
   if(i%n===j%n)return 'column';
   if(Math.floor(i/(2*n))===Math.floor(j/(2*n)) && (i%n<n/2)===(j%n<n/2))return 'box';
   return '';
 }
 const labels=(s,i)=>s.board.map((v,j)=>unit(i,j,s.p.w)?v:0);
 const conflict=(s,i)=>s.board[i] && labels(s,i).includes(s.board[i]);
 function draw(s){
   const n=s.p.w;
   return boardGrid(s,s.board.map((v,i)=>{
     const fixed=s.p.given[i],peer=s.selected!==null&&unit(i,s.selected,n);
     const classes=[fixed?'fixed':'',conflict(s,i)?'clash':'',peer?'peer':'',i%n===n/2?'left-border':'',i%(n*2)<n&&i>=2*n?'top-border':''].join(' ');
     return cell(s,i,v?`<span class="digit">${v}</span>`:'',loc(i,n)+', '+(v||'empty')+(fixed?', given':''),classes);
   }).join(''));
 }
 function play(s,i,type){
   if(type==='cell'){
     if(s.p.given[i])return 'That number is a clue. Choose an empty square.';
     s.selected=s.selected===i?null:i;
     return;
   }
   if(i>s.p.w)return;
   const k=s.selected;
   if(k===null)return 'Tap an empty square first, then choose its number.';
   s.board[k]=i;
   if(conflict(s,k)){
     const j=s.board.findIndex((v,j)=>v===i&&unit(k,j,s.p.w));
     return `There’s another ${i} in this ${unit(k,j,s.p.w)}. Try a different number.`;
   }
   s.selected=null;
 }
 function hint(s){
   const {board,p}=s;
   let index=board.findIndex((v,i)=>v&&v!==p.answer[i]);
   if(index>=0)return {index,cells:[index],value:0,msg:`Clear ${spot(index,p.w)}. That choice leaves a clash later.`};
   const free=board.map((v,i)=>v?[]:range(p.w).map(a=>a+1).filter(x=>!labels(s,i).includes(x)));
   index=free.findIndex(a=>a.length===1);
   let why='Only one number is missing after you check this row, column and box.';
   if(index<0){
     for(const kind of ['row','column','box']){
       index=free.findIndex((opts,i)=>opts.length && !free.some((o,j)=>unit(i,j,p.w)===kind&&o.includes(p.answer[i])));
       why=`This is the only spot in its ${kind} that can hold ${p.answer[index]}.`;
       if(index>=0)break;
     }
   }
   if(index<0){
     index=board.indexOf(0);
     why='Other choices here would lead to a repeated number later.';
   }
   if(index<0)return null;
   return {index,cells:[index],value:p.answer[index],msg:`${spot(index,p.w)} fits ${p.answer[index]}. ${why}`};
 }
 games.sudoku={title:'Mini Sudoku',desc:'Fill the grid without repeats.',skill:'Elimination',draw,play,hint,apply:change,
   count:s=>[s.board.filter((v,i)=>v&&!s.p.given[i]).length,s.p.given.filter(v=>!v).length,'Squares filled'],
   tools:s=>range(s.p.w+1).map(i=>i===s.p.w?btn('num-0',icon('erase'),'Erase number'):btn('num-'+(i+1),i+1)).join(''),
   solved:s=>s.board.every((v,i)=>v===s.p.answer[i]),prompt:'Fill the empty squares.',
   guide:'Tap a square, then a number. No repeats in a row, column or box.',
   rules:['Tap a square and a number in either order, drag a number into place, or use the keyboard. The dark numbers are clues.','Use each number once per row, column and thick-bordered box.','Look for a row missing just one number. Use the eraser or Backspace to clear your entry.'],
   recap:'Each row, column and box needs a full set. A number already there rules it out for the other spaces.'};
}
