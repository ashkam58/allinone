"use strict";
// Individual vector pieces keep faces and silhouettes crisp at every board size.
function chessArt(code,key,classic=false){
 const k=code.toUpperCase(),black=k!==code;
 const palette={
  R:['#fff29c','#ffca13','#f07a00'],B:['#ead2ff','#ba82fb','#7143dc'],
  K:['#aff0ff','#54bfff','#2460da'],Q:['#ffd6ec','#ff709d','#d62f71'],
  N:['#bcfff4','#0fe0bc','#008e9c'],P:['#e7ff9a','#96db47','#409440'],
  ivory:['#fff','#fff4da','#dfb182'],dark:['#8995c4','#434973','#212240']
 };
 const [lit,mid,low]=palette[black?'dark':classic?'ivory':k],ink='#10294e';
 const id='chess-'+key,fill=`url(#${id})`,eye=black?'#fff':ink;
 const cap={
  R:`<path d="M18 32 15 12Q15 8 21 8H31V20H41V7H59V20H69V8H79Q85 8 85 12L82 32Q81 38 74 38H26Q19 38 18 32Z"/><path d="M24 29Q51 25 76 29" stroke="${lit}" stroke-width="4"/>`,
  B:`<circle cx="50" cy="9" r="6"/><path d="M25 40Q13 30 48 11Q51 9 55 13Q85 31 75 40Z"/><path d="M64 21 53 32" fill="none" stroke-width="5"/>`,
  K:`<path d="M44 32V20H34V10H44V2H56V10H66V20H56V32Z"/><path d="M27 41Q7 15 49 27Q91 15 73 41Z"/>`,
  Q:`<path d="M26 41 14 15 35 26 50 7 65 26 86 15 74 41Z"/><circle cx="14" cy="15" r="5"/><circle cx="50" cy="8" r="5"/><circle cx="86" cy="15" r="5"/><path d="M29 34Q50 29 71 34" stroke="${lit}" stroke-width="3"/>`
 };
 const eyes=(x,y,scale)=>`<g transform="translate(${x} ${y}) scale(${scale})" stroke="none">
 <g class="eyes">${[-1,1].map(d=>`<ellipse cx="${d*12}" cy="0" rx="5" ry="7.1" fill="${eye}"/><circle cx="${d*12-1.4}" cy="-2.7" r="1.9" fill="${black?ink:'#fff'}"/>`).join('')}</g>
 <ellipse cx="-19" cy="6" rx="5.3" ry="3.2" fill="#ff7d8e"/><ellipse cx="19" cy="6" rx="5.3" ry="3.2" fill="#ff7d8e"/>
 <path d="M-6 5Q0 7 6 5C6 18-6 18-6 5Z" fill="#532343" stroke="${eye}" stroke-width="1.6"/><path d="M-4 11Q0 8 4 11Q0 17-4 11" fill="#ff7993"/></g>`;
 const body=k==='N'?`
 <path fill="${low}" d="M24 71 10 64 20 52 8 50Q15 15 48 17L51 68Z"/>
 <path d="M21 73Q22 45 35 28L29 9Q39 7 48 19L61 10 62 24Q72 28 75 36Q96 46 85 58Q77 68 58 56L64 73Z"/>
 <path fill="${low}" d="M49 19Q32 23 31 36Q41 30 50 34L48 28 62 30Q57 20 49 19"/>
 <ellipse cx="58" cy="39" rx="5" ry="7" fill="${eye}" stroke="none" class="eyes"/><circle cx="57" cy="36" r="2" fill="${black?ink:'#fff'}" stroke="none"/>
 <ellipse cx="49" cy="49" rx="6" ry="3.5" fill="#ff8193" stroke="none"/><path d="M79 47v1M68 51Q72 57 78 54" fill="none" stroke="${eye}" stroke-width="3"/>`
 :k==='P'?`<path d="M36 45Q38 67 26 76H74Q62 67 64 45Z"/><circle cx="50" cy="35" r="28"/><path d="M31 24Q35 17 44 16" stroke="white" fill="none" opacity=".84"/>${eyes(50,35,1)}`
 :`<path d="M26 29Q27 62 18 76H82Q73 62 74 29Z"/>${cap[k]}${eyes(50,50,1)}`;
 return `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" class="chessman piece-${k}"><defs>
 <linearGradient id="${id}" x2="1" y2=".12">${[low,mid,lit,mid,mid,low].map((c,i)=>`<stop offset="${[0,.13,.29,.46,.7,1][i]}" stop-color="${c}"/>`).join('')}</linearGradient></defs>
 <ellipse cx="50" cy="91" rx="44" ry="7" fill="#0b2958" opacity=".28"/>
 <g stroke="${ink}" fill="${fill}" stroke-width="3.7" stroke-linejoin="round" stroke-linecap="round">
 ${body}<path d="M23 80C11 78 16 69 24 69Q50 65 76 69C84 69 89 78 77 80Z"/>
 <path d="M14 91Q12 78 25 77Q50 74 75 77Q88 78 86 91Q50 97 14 91Z"/>
 <path stroke="${low}" stroke-width="4" fill="none" d="M18 88Q50 92 82 88"/><path stroke="#fff" opacity=".83" d="M24 83 36 81" stroke-width="3.5"/>
 </g></svg>`;
}
function bigBuddy(piece,classic){
 return btn('inspect',chessArt(piece,'coach',classic),'See the '+chess.names[piece.toUpperCase()]+' up close','fox chess-friend close-up');
}
function inspectBuddy(s){
 const k=s.match?(s.selected===null?'N':s.board[s.selected]):s.p.piece;
 if(!k)return;
 const name=chess.names[k],copy=chess.rules[k];
 openModal('The '+name,`<div class="big-piece">${chessArt(k,'large',s.match||s.p.kind==='home'||s.p.classic)}</div>
 <div class="book-line"><p class="book-copy">${copy}</p>${icoBtn('book-read','sound','Read aloud')}</div>
 ${btn('close','Back to the board','','primary wide')}`,'chess-pages inspect');
}
function zoomChess(){
 const host=$('.theme-chess.play-area'),on=host.classList.toggle('magnified');
 const button=$('[data-action="zoom"]');
 button.textContent=on?'1×':'2×';
 button.setAttribute('aria-label',on?'Fit the board':'Double the board size');
 button.setAttribute('aria-pressed',String(on));
 if(on){
   const box=$('.puzzle'),piece=$('.puzzle .picked,.puzzle .hero-piece,.puzzle .piece-K');
   const tile=piece?.closest('.cell');
   box.scrollTop=tile?tile.offsetTop+tile.offsetHeight/2-box.clientHeight/2:box.scrollHeight;
   box.scrollLeft=tile?tile.offsetLeft+tile.offsetWidth/2-box.clientWidth/2:box.scrollWidth/4;
   notify('Scroll to explore. Tap 1× to see the whole board.');
 }
}
function chessStar(){
 return `<svg class="chess-star" viewBox="0 0 100 100" aria-hidden="true">
 <path d="M50 8Q54 8 64 32L91 36Q98 38 92 45L73 63 77 88Q78 96 69 92L50 81 28 93Q20 95 22 86L26 63 7 44Q2 37 11 35L36 32Q46 8 50 8Z" stroke="#15325a" stroke-width="5" fill="#f38c0c"/>
 <path d="M50 11 63 35 91 39 70 58 74 83 50 71 26 83 30 58 9 39 38 35Z" fill="#ffda17" stroke="#fff68f" stroke-linejoin="round" stroke-width="4"/>
 <path d="M40 45v6M60 45v6M45 57Q50 63 55 57" stroke="#442449" stroke-width="4" fill="none" stroke-linecap="round"/>
 <path d="M38 37 48 21" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>`;
}
function chessMotion(s,a,b,preview=false){
 const grid=$('.puzzle .chess'),tile=i=>$(`[data-cell="${i}"]`,grid);
 if(!grid||b<0)return;
 if(preview||a<0){
  easeNode(tile(b),[{filter:'none'},{filter:'brightness(1.3)',boxShadow:'inset 0 0 0 6px #fb9200'},{filter:'none'}],1500);
 }
 if(a<0||!['trip','choice'].includes(s.p.kind))return;
 const source=tile(a),dest=tile(b),actor=$('.chessman',preview?source:dest);
 const dx=dest.offsetLeft-source.offsetLeft,dy=dest.offsetTop-source.offsetTop;
 const pos=(x,y)=>`translate(${x-(preview?0:dx)}px,${y-(preview?0:dy)}px)`;
 const jump=s.p.piece==='N';
 const frames=[{transform:pos(0,0),offset:0}];
 if(jump){
  const mid= Math.abs(dx)>Math.abs(dy)?[dx,0]:[0,dy];
  frames.push({transform:pos(...mid)+' scale(1.22) rotate(-8deg)',offset:.48});
 }
 frames.push({transform:pos(dx,dy),offset:preview?.69:.85},{transform:pos(dx,dy)+' scale(1.06,.93)',offset:preview?.77:.93},{transform:pos(dx,dy),offset:1});
 const flight=easeNode(actor,frames,preview?1550:jump?640:480);
 if(flight)flight.effect.updateTiming({easing:'ease-in-out'});
}
