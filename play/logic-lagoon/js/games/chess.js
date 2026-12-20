"use strict";
// One moving piece. Friends stay put. Only a marked capture target can be taken.
const chess = (()=>{
 const names={R:'rook',B:'bishop',N:'knight',K:'king',Q:'queen',P:'pawn'};
 const traits={R:'castle top',B:'tall hat with a slit',N:'horse head',K:'cross on top',Q:'pointy crown',P:'round head'};
 const rules={
  R:'A rook slides up, down or sideways.',
  B:'A bishop slides diagonally. It stays on one colour.',
  N:'A knight jumps in an L. Go two squares, then one to the side.',
  K:'A king steps one square in any direction. It must stay safe.',
  Q:'A queen slides straight or diagonally.',
  P:'Our pawn walks up one square. It takes a piece one square diagonally ahead.'
 };
 const back='RNBQKBNR',setup={};
 for(let i=0;i<8;i++){
  setup[i]=back[i].toLowerCase();setup[i+8]='p';
  setup[48+i]='P';setup[56+i]=back[i];
 }
 const levels=LEVELS.chess=[];
 function add(w,kind,piece,start,goal,fixed,prompt,guide,recap,opts={}){
  const given=Array(w*w).fill(0);
  if(start!==null)given[start]=1;
  levels.push({w,h:w,kind,piece,start,goal,fixed,prompt,guide,recap,given,...opts});
 }
 const trip=(w,...args)=>add(w,'trip',...args);
 const first=[
  ['R',12,15,'Slide the rook!','Tap the star. The rook goes sideways.',[2,8,13,11],'BNRQ'],
  ['B',12,3,'Glide with Bishop!','Tap the star. Slide from corner to corner.',[0,6,12,15],'QBRP'],
  ['K',9,5,'One little step!','Tap the star just above the king.',[1,7,8,14],'RQPK'],
  ['Q',14,2,'Queen on the move!','Tap the star. The queen can slide up.',[0,6,9,15],'QKBN'],
  ['N',13,6,'Jump, knight!','Two up, one right. Tap the star!',[3,4,11,13],'PRNK'],
  ['P',10,6,'March, pawn!','Tap the star. Walk one square up.',[1,7,8,14],'KPBQ']
 ];
 for(const [piece,a,b,title,guide,spots,order] of first){
  trip(4,piece,a,b,{},title,guide,rules[piece]);
  const fixed=Object.fromEntries(spots.map((i,j)=>[i,order[j]]));
  add(4,'find',piece,null,spots[order.indexOf(piece)],fixed,`Find the ${names[piece]}!`,`Tap the piece with the ${traits[piece]}.`,rules[piece]);
 }
 // Learn the orientation and fill the empty places from White's point of view.
 add(8,'corner',null,null,63,{},'Light on the right!','Tap the bottom right corner of the board.','A chessboard has 8 rows of 8 squares. A light square sits on your right.');
 for(const [piece,goal,guide] of [
  ['R',56,'Tap the empty corner for the white rook.'],
  ['N',62,'A knight sits next to a rook. Tap the gap.'],
  ['B',58,'Tap the gap beside the white knight.'],
  ['Q',59,'The white queen starts on a light square. Tap her spot.'],
  ['K',60,'Tap the dark gap beside the white queen.'],
  ['P',51,'Pawns stand in front. Tap the gap in their row.']
 ]){
  const fixed={...setup};delete fixed[goal];
  add(8,'home',piece,null,goal,fixed,`Place the ${names[piece]}!`,guide,'White moves first. Each player starts with 16 pieces.');
 }
 trip(6,'R',31,1,{19:'P'},'Go around!','Reach the star. The rook cannot jump over a friend.',rules.R);
 trip(6,'N',26,15,{20:'P',27:'P',25:'P'},'Jump over friends!','Leap to the star. Two up, one right.',rules.N);
 trip(6,'B',30,5,{18:'P',26:'R'},'Follow the colour!','Slide to the star on the same colour.',rules.B);
 trip(8,'P',52,36,{},'A big first step!','Tap the star. On its first move a pawn may go two squares.','Both squares ahead must be empty for a double step.',{double:true});
 trip(6,'P',20,15,{14:'P'},'Take the pawn!','Tap the dark pawn. Capture one step diagonally up.',rules.P,{capture:true});
 // Longer paths. A fresh shortest route is computed from any reachable square.
 const route=(piece,a,b,fixed,title,guide,opts={})=>trip(8,piece,a,b,fixed,title,guide,rules[piece],opts);
 route('R',56,7,{},'Turn the corner!','Reach the star. Slide straight, then turn on your next move.');
 route('B',58,62,{49:'P',55:'P'},'Bishop zigzag!','Stay on one colour. Find a path to the star.');
 route('N',57,27,{49:'P',50:'P',41:'P'},'Two big jumps!','Can you reach the star in two L-shaped jumps?');
 route('Q',59,14,{51:'P',52:'P',50:'P'},'Queen’s getaway!','Slide out sideways. Then find a path to the star.');
 route('P',49,25,{},'Race up the file!','Reach the star in two moves. Try a big first step.',{double:true});
 route('K',60,35,{51:'P',52:'P',53:'P'},'Walk around!','Take one step at a time. Walk around the pawns.');
 route('R',63,7,{39:'P',54:'P',23:'P'},'Rook rescue!','Go around your friends and take the dark pawn.',{capture:true});
 route('B',61,16,{43:'P',52:'P'},'Bishop detour!','Find a way around the pawns to take the dark pawn.',{capture:true});
 route('N',62,19,{54:'P',53:'P',46:'P',43:'P'},'Knight flight!','Jump over friends and land on the dark pawn.',{capture:true});
 route('Q',56,5,{49:'P',48:'P',26:'B',31:'P'},'Queen’s quest!','Find a clear path. Take the dark pawn.',{capture:true});
 route('K',60,12,{35:'r',36:'P'},'Watch the rook!','Reach the star. Stay off the red squares the rook guards.',{guard:true});
 route('K',57,13,{19:'r',35:'P',26:'P',20:'P'},'A safe path!','Walk to the star. A friend can block the dark rook.',{guard:true});
 const xy=(i,w)=>[i%w,Math.floor(i/w)];
 const square=(i,w)=>String.fromCharCode(97+i%w)+(w-Math.floor(i/w));
 function clear(p,a,b){
  const [x,y]=xy(a,p.w),[u,v]=xy(b,p.w);
  const step=Math.sign(u-x)+p.w*Math.sign(v-y);
  for(let i=a+step;i!==b;i+=step)if(p.fixed[i])return false;
  return true;
 }
 function danger(p,i){
  if(!p.guard)return false;
  const rook=Number(Object.keys(p.fixed).find(k=>p.fixed[k]==='r'));
  return i!==rook&&(i%p.w===rook%p.w||Math.floor(i/p.w)===Math.floor(rook/p.w))&&clear(p,rook,i);
 }
 function legal(p,a,b){
  if(b===a||b<0||b>=p.w*p.w||p.fixed[b]||danger(p,b))return false;
  const [x,y]=xy(a,p.w),[u,v]=xy(b,p.w);
  const dx=Math.abs(u-x),dy=Math.abs(v-y);
  if(p.piece==='N')return dx*dy===2;
  if(p.piece==='K')return Math.max(dx,dy)===1;
  if(p.piece==='P'){
   if(p.capture&&b===p.goal)return dx===1&&y-v===1;
   return !dx&&(y-v===1||p.double&&a===p.start&&y-v===2&&!p.fixed[a-p.w]);
  }
  return ((p.piece!=='B'&&(!dx||!dy))||(p.piece!=='R'&&dx===dy))&&clear(p,a,b);
 }
 function path(p,start){
  if(p.kind!=='trip')return [p.goal];
  const q=[[start]],seen=new Set([start]);
  for(const trail of q){
   const a=trail.at(-1);
   if(a===p.goal)return trail.slice(1);
   for(let i=0;i<p.w*p.w;i++){
    if(!seen.has(i)&&legal(p,a,i)){q.push([...trail,i]);seen.add(i)}
   }
  }
  throw Error('No path for '+p.prompt+' from '+start);
 }
 function lesson(p){
  const board=p.w<8?`This is a ${p.w} by ${p.w} practice board. A full chessboard is 8 by 8.`:'White starts at the bottom. A light square goes at the bottom right.';
  const how=p.kind==='trip'?'Tap a square to move. Tap your piece to see the dots for possible moves. '+(p.capture?'Land on the dark pawn to capture it.':'Land on the star to finish.'):p.guide;
  return {prompt:p.prompt,guide:p.guide,recap:p.recap,rules:[board,how,...(p.piece?[rules[p.piece]]:[]),...(p.guard?['The dark rook guards straight lines. Your king cannot step into check.']:[])],
   coach:p.piece?bigBuddy(p.piece,p.kind==='home'||p.classic):`<span class="fox chess-friend" aria-hidden="true">${chessStar()}</span>`};
 }
 function apply(s,i){s.board.fill(0);s.board[i]=1;s.dots=false}
 function play(s,i){
  const {p,board}=s,a=board.indexOf(1);
  if(p.kind!=='trip'){
   if(i===p.goal){apply(s,i);return}
   if(p.kind==='choice'){
    if(i===a){s.dots=!s.dots;return}
    if(p.lesson==='fork')return 'Count the two L-shaped jumps from the landing square.';
    if(p.lesson==='escape')return 'The king needs a safe square just one step away.';
    if(p.options)return p.options.includes(i)?'Look at the dark king. Try a different move.':'Tap the white piece to see its moves.';
    if(p.lesson==='blocked')return 'A friend is in the way. Try the other star.';
    return rules[p.piece];
   }
   if(p.kind==='find'&&p.fixed[i])return `That’s a ${names[p.fixed[i]]}. Look for the ${traits[p.piece]}.`;
   return p.guide;
  }
  if(i===a){s.dots=!s.dots;return}
  if(!legal(p,a,i)){
   s.dots=true;
   if(p.fixed[i]==='r')return 'Leave the rook in place. Find a safe dot.';
   if(danger(p,i))return 'The rook guards that square. Try a safe dot.';
   if(p.fixed[i])return 'A friend is there. Try a free square.';
   if(p.piece==='R'||p.piece==='B'||p.piece==='Q'){
    const [x,y]=xy(a,p.w),[u,v]=xy(i,p.w);
    if((x===u||y===v||Math.abs(x-u)===Math.abs(y-v))&&!clear(p,a,i))return 'A friend blocks the way. Go around!';
   }
   return rules[p.piece];
  }
  apply(s,i);
 }
 function hint(s){
  const {p,board}=s,a=board.indexOf(1),i=path(p,a)[0];
  const msg=p.kind==='choice'?'Move the '+names[p.piece]+' to the orange square.':p.kind==='trip'?`Move the ${names[p.piece]} to ${square(i,p.w)}.`:p.kind==='corner'?'Tap the light square at the bottom right.':`Tap ${square(i,p.w)} for the ${names[p.piece]}.`;
  return {index:i,cells:[i],msg};
 }
 function guide(s){
  const {p,board}=s,a=board.indexOf(1);
  if(p.kind!=='trip'||a===p.start||p.guard||a===p.goal)return p.guide;
  if(p.capture)return 'Keep going! Land on the dark pawn to capture it.';
  if(p.piece==='P')return 'Move one square up to the star.';
  return 'Reach the star. Tap the '+names[p.piece]+' to see where it can go.';
 }
 function draw(s,prefix='sq'){
  const {p,board}=s,a=board.indexOf(1),done=board[p.goal]===1;
  const dots=!done&&(p.kind==='trip'&&(s.n<12||s.dots)||p.kind==='choice'&&s.dots);
  const html=range(p.w*p.w).map(i=>{
   const [x,y]=xy(i,p.w),dark=(x+y)%2,target=i===p.goal;
   const piece=p.fixed[i]||(i===a?p.piece:target&&p.capture?'p':null);
   const hero=i===a&&(p.kind==='trip'||p.kind==='choice'),star=!done&&(p.stars?.includes(i)||target&&p.kind==='trip'&&!p.capture);
   const dangerCell=danger(p,i)&&!piece,can=dots&&(p.options?p.options.includes(i):legal(p,a,i));
   const take=!done&&(p.enemies?p.enemies.includes(i):target&&p.capture);
   const classes=[dark?'sea':'sand',hero?'hero-piece':'',can?'can-go':'',dangerCell?'unsafe':'',target&&done?'found':'',take?'take':'',p.classic&&hero&&!done?'active-man':''].join(' ');
   const desc=[square(i,p.w),dark?'dark':'light',piece?(piece===piece.toLowerCase()?'black ':p.kind==='home'?'white ':'')+names[piece.toUpperCase()]:'',star?'star':'',can?'possible move':'',dangerCell?'guarded':''].filter(Boolean).join(', ');
   const body=piece?chessArt(piece,prefix+i,p.kind==='home'||p.classic):star?chessStar():dangerCell?icon('close'):can?'<i class="chess-dot"></i>':'';
   return cell(s,i,body,desc,classes);
  }).join('');
  return boardGrid(s,html,'size-'+p.w);
 }
 function book(page){
  sound.quiet();
  const pages=[
   ['The chessboard','Eight rows of eight squares make 64. Put a light square on your right. White moves first. Then take turns.'],
   ...first.map(([k])=>['The '+names[k],rules[k]+' The dots show where it can go.']),
   ['Check!','The dark rook attacks the king. That is check! The king must get safe. Here it can step onto a dot.'],
   ['Checkmate!','The dark queen gives check. The dark king protects her. Our king has no safe move and no help. Checkmate ends the game!']
  ];
  let p={w:8,h:8,kind:'home',fixed:setup},a=-1;
  if(page>=1&&page<=6){
   a=20;
   p={w:6,h:6,kind:'trip',fixed:{},piece:first[page-1][0]};
  }else if(page===7){
   a=60;p={w:8,h:8,kind:'trip',fixed:{4:'r',7:'k'},guard:true,piece:'K'};
  }else if(page===8){
   p={w:8,h:8,kind:'home',fixed:{56:'K',49:'q',42:'k'}};
  }
  const board=Array(p.w*p.w).fill(0);
  if(a>=0)board[a]=1;
  const demo=draw({p,board,n:0,id:'chess',game:games.chess},'book');
  const [title,copy]=pages[page];
  openModal(title,`<div class="demo theme-chess" inert>${demo}</div>
   <div class="book-line"><p class="book-copy">${copy}</p>${icoBtn('book-read','sound','Read this page aloud')}</div>
   <div class="stepper">${page?btn('book-'+(page-1),'Back','','soft'):''}<b>${page+1} / ${pages.length}</b>
   ${page===pages.length-1?btn('close','Play','','sun'):btn('book-'+(page+1),'Next','','sun')}</div>`,'example chess-pages');
 }
 return {names,rules,lesson,apply,play,hint,draw,path,legal,danger,setup,guide,book};
})();
games.chess={
 title:'Chess Buddies',desc:'Meet the pieces and move!',skill:'Chess basics and planning ahead',
 recap:'Learn the shapes, try each move, then plan a route on the full board.',
 lesson:chess.lesson,draw:chess.draw,play:chess.play,hint:chess.hint,apply:chess.apply,
 solved:s=>!!s.board[s.p.goal],count:s=>[Number(!!s.board[s.p.goal]),1,'Goal']
};
