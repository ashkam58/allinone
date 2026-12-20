"use strict";
{
 const bodies=['empty','Sun','Moon'];
 function face(v){
   if(!v)return '';
   const shape=v===1?`<g fill="#ffba0d" stroke="#8b4616" stroke-width="2.2"><path d="M32 1 39 12 51 7 52 21 63 28 53 39 55 52 41 52 32 63 23 52 9 53 11 39 1 28 12 21 13 7 25 12Z"/><circle cx="32" cy="32" r="20" fill="#ffdf50"/></g>`:
     `<path d="M40 6A27 27 0 1 0 58 47Q28 48 40 6" fill="#cbd4ff" stroke="#2d387a" stroke-width="3"/><path d="m50 10 3 7 8 2-8 3-3 8-3-8-8-3 8-2Z" fill="#fff1a2"/>`;
   return `<svg aria-hidden="true" class="celestial" viewBox="0 0 64 64">${shape}<g transform="translate(${v===1?'0 0':'-9 4'})" fill="#182c52"><ellipse cx="24" cy="30" rx="2.6" ry="4"/><ellipse cx="40" cy="30" rx="2.6" ry="4"/><path d="M27 37q5 7 10 0" fill="none" stroke="#182c52" stroke-linecap="round" stroke-width="3"/></g></svg>`;
 }
 const groups={};
 function lines(n){
   if(groups[n])return groups[n];
   const runs=[];
   for(let r=0;r<n;r++)for(let c=0;c<n;c++){
     for(const [x,y] of [[1,0],[0,1],[1,1],[-1,1]]){
       if(c+3*x>=0&&c+3*x<n&&r+3*y<n)runs.push(range(4).map(k=>(r+y*k)*n+c+x*k));
     }
   }
   return groups[n]=runs;
 }
 const bad=s=>lines(s.p.w).filter(run=>run.every(i=>s.board[i]&&s.board[i]===s.board[run[0]]));
 function draw(s){
   const conflicts=new Set(bad(s).flat());
   return boardGrid(s,s.board.map((v,i)=>cell(s,i,face(v),loc(i,s.p.w)+', '+bodies[v]+(s.p.given[i]?', fixed':''),
     [s.p.given[i]?'fixed':'',conflicts.has(i)?'conflict':'',v?'occupied':''].join(' '))).join(''),'comic-board');
 }
 function play(s,i){
   if(s.p.given[i])return 'The dark squares are clues. Fill a light square.';
   s.board[i]=s.board[i]===s.tool?0:s.tool;
   if(bad(s).some(line=>line.includes(i)))return 'Four in a line! Change one of the marked tiles to break it up.';
 }
 function hint(s){
   const {board,p}=s;
   const error=board.findIndex((v,i)=>v&&v!==p.answer[i]);
   if(error>=0)return {index:error,cells:[error],value:0,msg:`Lift the ${bodies[board[error]]} at ${spot(error,p.w)}. It would force four in a line.`};
   for(const run of lines(p.w)){
     const index=run.find(i=>!board[i]);
     if(index===undefined)continue;
     const others=run.filter(i=>i!==index);
     if(others.every(i=>board[i]&&board[i]===board[others[0]])){
       const value=3-board[others[0]];
       return {index,cells:[index],value,msg:`Three ${bodies[3-value]}s already line up. Place a ${bodies[value]} at ${spot(index,p.w)}.`};
     }
   }
   return null;
 }
 games.eclipse={
   title:'Sun & Moon',desc:'Keep four from lining up.',skill:'Spotting forced moves',
   prompt:'Break up every four!',guide:'Fill the sky. Avoid four matching tiles in a line, even diagonally.',
   rules:['Choose Sun or Moon, then tap an open square. The dark squares stay fixed.',
     'No four matching symbols can sit together across, down or diagonally. Three together is fine.',
     'Look for a line of four with three matching symbols. Tap a tile with the other brush to switch it.'],
   recap:'Three matching symbols in a stretch of four force the last tile to be different.',
   draw,play,hint,apply:change,count:games.sudoku.count,
   tools:s=>tools(s,[[1,face(1)+' Sun'],[2,face(2)+' Moon']]),
   solved:s=>s.board.every(Boolean)&&!bad(s).length
 };
}
