"use strict";
{
 function flip(s,i){
   const n=s.p.w;
   for(const j of [i,i-n,i+n,i-1,i+1]){
     if(j>=0&&j<n*n&&Math.abs(j%n-i%n)<=1)s.board[j]^=1;
   }
 }
 // Every top-row choice forces every row below it. Pick a shortest finish from the current state.
 function solution(s){
   const n=s.p.w;
   let best=null;
   for(let mask=0;mask<2**n;mask++){
     const copy={p:s.p,board:s.board.slice()},steps=[];
     for(let i=0;i<n*n;i++){
       if(i<n?mask>>i&1:!copy.board[i-n]){
         flip(copy,i);
         steps.push(i);
       }
     }
     if(copy.board.every(Boolean)&&(!best||steps.length<best.length))best=steps;
   }
   return best;
 }
 function hint(s){
   const steps=solution(s),index=steps[0];
   if(index===undefined)return null;
   const n=s.p.w;
   const msg=steps.length===1?'This switch lights the last dark bulbs.':index<n?'Start here so the lower rows can finish the pattern.':'This switch lights the dark bulb above it without changing earlier rows.';
   return {index,cells:[index],msg:`Tap ${spot(index,n)}. ${msg}`};
 }
 function draw(s){
   return boardGrid(s,s.board.map((v,i)=>cell(s,i,icon('bulb',38),loc(i,s.p.w)+(v?', lit':', dark'),v?'lit':'')).join(''));
 }
 games.lights={title:'Light Switch',desc:'Switch on every bulb.',skill:'Planning and cause & effect',draw,hint,apply:flip,play:flip,
   count:s=>[sum(s.board),s.board.length,'Bulbs glowing'],
   solved:s=>s.board.every(Boolean),prompt:'Light up every bulb.',
   guide:'Tap a bulb to flip it and its neighbors up, down, left and right.',
   rules:['A tap swaps on and off for a bulb and the bulbs directly beside it. Diagonals stay the same.','Tap a bulb twice to undo its effect. Try starting at the top.','To fix a dark bulb in a row, tap the bulb right below it. Get them all glowing at once.'],
   recap:'Two flips cancel out. Once the top switches are chosen, each dark bulb forces a move in the row below.'};
}
