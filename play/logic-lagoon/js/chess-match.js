"use strict";
const matchPlay=(()=>{
 const E=chessEngine;
 const title=c=>chess.names[c.toUpperCase()];
 const notation=m=>E.name(m.a)+E.name(m.b)+(m.promote||'');
 function append(s,m){
  const next=E.play(s.pos,m);
  s.pos=next;s.board=next.board;s.moves=E.moves(next);
  s.keys.push(E.key(next,s.moves));s.turns.push(m);
  s.outcome=E.result(next,s.moves,s.keys);
  s.finished=!!s.outcome;s.selected=null;s.hint=null;
 }
 function persist(s){
  profile.match={challenge:s.challenge,turns:s.turns.map(notation)};
  save();
 }
 function start(turns=profile.match?.turns){
  const pos=E.initial();
  const s=session={id:'chess',match:true,game:games.chess,p:{w:8,h:8,kind:'trip'},pos,board:pos.board,
    moves:E.moves(pos),turns:[],keys:[E.key(pos)],challenge:!!profile.match?.challenge,selected:null,hint:null,outcome:'',finished:false};
  drag=null;
  if(Array.isArray(turns))for(const text of turns){
   const m=s.moves.find(v=>notation(v)===text);
   if(!m||s.finished)break;
   append(s,m);
  }
  main.innerHTML=`<div class="wrap play-area theme-chess comic-game match">
   <div class="play-head">
    ${btn('lessons',icon('grid',18)+'Lessons','Back to lessons','level-btn')}
    <div class="rivals">${btn('buddy','Buddy','Easy computer')}${btn('challenge','Challenge','Stronger computer')}</div>
    ${btn('book-0',icon('book')+'<span>Chess book</span>','Chess book','how')}
   </div>
   <div class="stage"><aside class="coach">
    <div class="task">${bigBuddy('N',true)}<h1></h1>${icoBtn('read','sound','Read aloud')}</div>
    <p class="guide" role="status"></p>
    <div class="match-log"></div>
    <div class="play-buttons">${btn('undo',icon('undo')+'Undo','','soft')}${btn('fresh',icon('reset')+'New game','','soft')}${btn('hint',icon('bulb')+'Hint','','sun')}</div>
   </aside>
   <div class="playmat"><div class="puzzle"></div></div></div></div>`;
  render(s);arrive();schedule(s);
  if(prefs.voice&&prefs.sound&&prefs.volume)speak();
 }
 function speak(){
  sound.speak($('.task h1').textContent+' '+$('.guide').textContent,$('.guide'));
 }
 function describe(m,i){
  const side=i%2?'Computer':'You';
  if(m.rook!==undefined)return side+' castled';
  return side+' · '+E.name(m.a)+' to '+E.name(m.b)+(m.promote?' ('+title(m.promote)+')':'');
 }
 function render(s,msg=''){
  for(const node of $$('.puzzle .chessman,.puzzle .cell'))node.lagoonTween?.cancel();
  const {pos,board,moves,turns,selected,outcome,finished}=s;
  const buddy=selected===null?'N':board[selected];
  if(!$('.close-up .piece-'+buddy))$('.task .close-up').outerHTML=bigBuddy(buddy,true);
  const last=turns.at(-1),checked=E.check(pos),king=board.indexOf(pos.white?'K':'k');
  const options=moves.filter(m=>m.a===selected);
  const html=board.map((c,i)=>{
   const legal=options.some(m=>m.b===i),piece=c!=='.';
   const classes=[(i%8+(i>>3))%2?'sea':'sand',last&&(i===last.a||i===last.b)?'recent':'',
    last?.b===i?'hero-piece':'',legal&&piece?'take':'',checked&&king===i?'in-check':''].join(' ');
   const label=E.name(i)+(piece?', '+(E.white(c)?'white ':'black ')+title(c):', empty')+
    (legal?', possible move':'')+(selected===i?', selected':'')+(checked&&king===i?', in check':'');
   const body=piece?chessArt(c,'match'+i,true):legal?'<i class="chess-dot"></i>':'';
   return cell(s,i,body,label,classes);
  }).join('');
  updateSurface($('.puzzle'),boardGrid(s,html,'match-board'));
  let heading=pos.white?'Your turn!':'My turn…';
  let guide=turns.length?'Tap a white piece. Then tap a dot or a ring.':'You play white. Tap a pawn or a knight to start.';
  if(!pos.white)guide='Watch the dark pieces. I’m choosing a move.';
  if(checked&&pos.white){heading='Check!';guide='Keep your king safe. Tap Hint for a way out.'}
  if(selected!==null){
   heading=(checked?'Check! ':'')+'Your '+title(board[selected]);
   guide=options.length?'Tap a dot to move or a ring to capture.':'No safe moves here. Pick another white piece.';
  }
  if(finished){
   heading=outcome==='White wins'?'You won!':outcome==='Black wins'?'Black wins!':'A draw!';
   guide=outcome.endsWith('wins')?'Checkmate! The king has no escape.':outcome+'. Try another game!';
  }
  $('.task h1').textContent=heading;
  $('.guide').textContent=msg||guide;
  updateSurface($('.match-log'),turns.length?turns.slice(-2).map((m,j)=>`<b>${describe(m,Math.max(0,turns.length-2)+j)}</b>`).join(''):`<b>${icon('play',15)} White goes first</b>`);
  $('[data-action="undo"]').disabled=!turns.length;
  $('[data-action="hint"]').disabled=!pos.white||finished;
  for(const v of ['buddy','challenge'])$('[data-action="'+v+'"]').setAttribute('aria-pressed',String((v==='challenge')===s.challenge));
 }
 function schedule(s){
  if(s.finished||s.pos.white)return;
  const at=s.pos;
  function reply(){
   if(session!==s||s.pos!==at)return;
   if(modal.open||document.hidden){s.timer=setTimeout(reply,450);return}
   commit(s,E.choose(s.pos,s.moves,s.challenge));
  }
  s.timer=setTimeout(reply,1000);
 }
 function commit(s,m){
  sound.quiet();
  const piece=s.board[m.a].toUpperCase();
  append(s,m);persist(s);render(s);
  chessMotion({p:{kind:'trip',piece}},m.a,m.b);
  if(m.rook!==undefined)chessMotion({p:{kind:'trip',piece:'R'}},m.rook,(m.a+m.b)/2);
  if(s.outcome==='White wins'){celebrateBoard();sound.ping('win')}
  else sound.ping(E.check(s.pos)?'hint':'move',s.turns.length%5);
  if(prefs.voice&&prefs.sound&&prefs.volume&&(s.pos.white||s.finished))speak();
  schedule(s);
 }
 function tap(i){
  const s=session;
  if(s.finished||!s.pos.white||modal.open)return;
  s.hint=null;
  if(E.white(s.board[i])){
   s.selected=s.selected===i?null:i;
   sound.ping('select');render(s);return;
  }
  const options=s.moves.filter(m=>m.a===s.selected&&m.b===i);
  if(!options.length){
   sound.ping('retry');
   render(s,s.selected===null?'Choose one of your white pieces first.':'Try a marked square or choose another white piece.');
   return;
  }
  if(options.length>1){
   s.promotions=options;
   openModal('Choose a new piece',`<p>Your pawn made it across!</p><div class="promotions">${options.map(m=>btn('promote-'+m.promote,chessArt(m.promote,'promo'+m.promote)+title(m.promote))).join('')}</div>`);
   return;
  }
  commit(s,options[0]);
 }
 function action(s,a){
  if(a==='lessons'){go('play/chess/'+nextBoard('chess'));return}
  if(a==='read'){speak();return}
  if(a==='buddy'||a==='challenge'){
   s.challenge=a==='challenge';persist(s);
   render(s,s.finished?'':s.challenge?'Challenge looks ahead before moving.':'Buddy lets you practise at an easier pace.');
   return;
  }
  if(a==='fresh'){
   if(!s.finished&&s.turns.length){
    openModal('Start a new game?',`<p>This replaces your current match. Your lesson stars stay safe.</p>${btn('restart','New game','','primary wide')}${btn('close','Keep playing','','text-btn wide')}`);
    return;
   }
   a='restart';
  }
  if(a==='restart'||a==='undo'){
   if(modal.open)modal.close();
   clearTimeout(s.timer);sound.quiet();
   const count=s.pos.white?2:1;
   start(a==='restart'?[]:s.turns.slice(0,-count).map(notation));persist(session);return;
  }
  if(s.finished||!s.pos.white)return;
  if(a.startsWith('promote-')){
   const m=s.promotions?.find(m=>m.promote===a.slice(8));
   if(m&&s.moves.includes(m)){modal.close();commit(s,m)}
   return;
  }
  if(a==='hint'){
   const m=E.choose(s.pos,s.moves,true);
   s.selected=m.a;s.hint={cells:[m.b]};
   render(s,'Try the '+title(s.board[m.a])+'. Tap the orange square.');
   sound.ping('hint');chessMotion({p:{kind:'trip',piece:s.board[m.a]}},m.a,m.b,true);
  }
 }
 return {start,action,tap,render};
})();
