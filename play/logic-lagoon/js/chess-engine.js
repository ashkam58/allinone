"use strict";
// A position is immutable. Uppercase is White, square 0 is a8.
const chessEngine=(()=>{
 const home='rnbqkbnrpppppppp' + '.'.repeat(32)+'PPPPPPPPRNBQKBNR';
 const initial=()=>({board:[...home],white:true,rights:'KQkq',ep:-1,quiet:0});
 const white=c=>c!=='.'&&c===c.toUpperCase();
 const own=(c,w)=>c!=='.'&&white(c)===w;
 const name=i=>'abcdefgh'[i%8]+(8-(i>>3));
 const rays=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
 const jumps=[[1,2],[1,-2],[-1,2],[-1,-2],[2,1],[2,-1],[-2,1],[-2,-1]];
 const offset=(a,x,y)=>{
  const col=(a&7)+x,row=(a>>3)+y;
  return col>=0&&col<8&&row>=0&&row<8?row*8+col:-1;
 };
 function attacked(board,b,w){
  for(const [x,y] of jumps)if(board[offset(b,x,y)]===(w?'N':'n'))return true;
  for(let i=0;i<8;i++){
   const [x,y]=rays[i];
   for(let j=1;j<8;j++){
    const a=offset(b,x*j,y*j);
    if(a<0)break;
    const c=board[a];
    if(c==='.')continue;
    if(own(c,w)){
     const k=c.toUpperCase();
     if(k==='Q'||k===(i<4?'R':'B')||j===1&&(k==='K'||k==='P'&&i>=4&&y===(w?1:-1)))return true;
    }
    break;
   }
  }
  return false;
 }
 const check=(s,w=s.white)=>attacked(s.board,s.board.indexOf(w?'K':'k'),!w);
 const rightsAt={0:'q',4:'kq',7:'k',56:'Q',60:'KQ',63:'K'};
 function play(s,m){
  const {a,b,promote}=m,board=s.board.slice(),piece=board[a],pawn=piece.toUpperCase()==='P';
  const quiet=pawn||board[b]!=='.'?0:s.quiet+1;
  if(pawn&&b===s.ep)board[b+(s.white?8:-8)]='.';
  if(m.rook!==undefined){board[(a+b)/2]=board[m.rook];board[m.rook]='.'}
  board[b]=promote||piece;board[a]='.';
  let rights=s.rights;
  for(const i of [a,b])for(const r of rightsAt[i]||'')rights=rights.replace(r,'');
  return {board,white:!s.white,rights,quiet,ep:pawn&&Math.abs(a-b)===16?(a+b)/2:-1};
 }
 function moves(s){
  const {board,white:w}=s,legal=[];
  function add(a,b,extra){
   const m={a,b,...extra};
   if(!check(play(s,m),w))legal.push(m);
  }
  for(let a=0;a<64;a++){
   if(!own(board[a],w))continue;
   const k=board[a].toUpperCase();
   if(k==='P'){
    const d=w?-1:1,f=offset(a,0,d);
    const advance=b=>{
     if(b<8||b>=56)for(const promote of w?'QRBN':'qrbn')add(a,b,{promote});
     else add(a,b);
    };
    if(board[f]==='.'){
     advance(f);
     const two=offset(a,0,2*d);
     if((a>>3)===(w?6:1)&&board[two]==='.')add(a,two);
    }
    for(const x of [-1,1]){
     const b=offset(a,x,d);
     if(b>=0&&(b===s.ep||own(board[b],!w)))advance(b);
    }
    continue;
   }
   if(k==='K'&&a===(w?60:4)&&!check(s)){
    for(const sign of [1,-1]){
     const right=sign>0?'K':'Q',rook=a+(sign>0?3:-4);
     if(!s.rights.includes(w?right:right.toLowerCase())||board[rook]!== (w?'R':'r'))continue;
     if(board[a+sign]!=='.'||board[a+2*sign]!=='.'||sign<0&&board[a-3]!=='.')continue;
     if(!attacked(board,a+sign,!w))add(a,a+2*sign,{rook});
    }
   }
   const dirs=k==='N'?jumps:rays;
   for(let i=0;i<dirs.length;i++){
    if(k==='R'&&i>=4||k==='B'&&i<4)continue;
    const [x,y]=dirs[i];
    for(let j=1;j<8;j++){
     const b=offset(a,x*j,y*j);
     if(b<0||own(board[b],w))break;
     add(a,b);
     if(k==='K'||k==='N'||board[b]!=='.')break;
    }
   }
  }
  return legal;
 }
 function key(s,legal){
  const ep=s.ep>=0&&(legal||moves(s)).some(m=>m.b===s.ep&&s.board[m.a].toUpperCase()==='P')?s.ep:-1;
  return s.board.join('')+'/'+s.white+'/'+s.rights+'/'+ep;
 }
 function result(s,legal,keys){
  if(!legal.length)return check(s)?(s.white?'Black wins':'White wins'):'Stalemate';
  const minor=[];
  for(let a=0;a<64;a++)if(!'.Kk'.includes(s.board[a]))minor.push(a);
  if(!minor.length||minor.length===1&&'Nn'.includes(s.board[minor[0]])||
    minor.every(i=>'Bb'.includes(s.board[i])&&((i+(i>>3))%2===(minor[0]+(minor[0]>>3))%2)))return 'Too few pieces to mate';
  if(s.quiet>=100)return 'Fifty moves without a pawn move or capture';
  if(keys.filter(k=>k===keys.at(-1)).length>=3)return 'Threefold repetition';
  return '';
 }
 const value={P:100,N:310,B:330,R:500,Q:900,K:0};
 function evaluate(s){
  let score=0;
  for(let i=0;i<64;i++){
   const c=s.board[i];
   if(c==='.')continue;
   const k=c.toUpperCase(),row=i>>3,col=i%8;
   const centre=7-Math.abs(3.5-row)-Math.abs(3.5-col);
   const position=k==='P'?(white(c)?6-row:row-1)*6+centre*3:k==='K'?-centre*4:k==='R'?0:centre*4;
   score+=(white(c)?1:-1)*(value[k]+position);
  }
  return score;
 }
 // Buddy samples legal moves. Challenge minimizes the opponent's best reply.
 function choose(s,legal,challenge){
  if(!legal.length)return null;
  if(!challenge&&Math.random()<.72)return legal[Math.floor(Math.random()*legal.length)];
  const sign=s.white?1:-1;
  let best=-Infinity,choice=legal[0];
  for(const m of legal){
   const next=play(s,m),replies=moves(next);
   let score=sign*evaluate(next);
   if(!replies.length)score=check(next)?100000:0;
   else if(challenge){
    score=Infinity;
    for(const reply of replies){
     score=Math.min(score,sign*evaluate(play(next,reply)));
     if(score<best-25)break;
    }
    if(check(next))score+=10;
   }
   score+=Math.random()*(challenge?9:50);
   if(score>best){best=score;choice=m}
  }
  return choice;
 }
 return {initial,moves,play,check,key,result,choose,name,white};
})();
