"use strict";
let session=null,review=null,drag=null,suppressPointer=false;
const coachWords=line=>line.split(' ').map(word=>btn('word',word,'Hear '+word,'word')).join(' ');
const NEXT_DELAY_MS=2500;
function startGame(id,n){
 const s=session=newState(id,n),r=dataOf(id,n);
 if(r.board&&(!r.won||r.replaying)&&r.board.length===s.board.length){
   s.board=r.board.slice();s.history=r.history||[];
 }
 s.start=Date.now();s.chain=0;s.pending=null;
 drag=null;
 profile.last[id]=n;save();
 main.innerHTML=`<div class="wrap play-area theme-${id} ${comicGames.includes(id)?'comic-game':''}">
 <div class="play-head">${btn('levels',icon('grid',19)+levelName(n,id)+icon('down',17),'Choose level','level-btn')}
 <div class="meter" aria-label="${range(perTier).filter(i=>dataOf(id,tierOf(n)*perTier+i).won).length} puzzles solved in this level">${range(perTier).map(i=>{
   const k=tierOf(n)*perTier+i;
   return `<i class="${dataOf(id,k).won?'complete':''} ${k===n?'current':''}"></i>`;
 }).join('')}</div>
 ${id==='chess'?btn('book-0',icon('book')+'<span>Chess book</span>','Chess book','how chess-book'):''}
 ${btn('help',icon('help')+'<span>How to play</span>','How to play','how')}</div>
 <div class="stage"><aside class="coach">
 <div class="task">${s.game.coach||(id==='gator'?gatorCoach():fox())}<h1>${coachWords(s.game.prompt)}</h1>${icoBtn('read','sound','Read the instructions aloud')}</div>
 <p class="guide">${coachWords(s.game.guide)}</p>
 ${id==='chess'?btn('watch',icon('play',18)+'Watch','Watch the next move','chess-watch')+btn('match',icon('games')+'Play computer','Play computer','chess-match'):''}
 <div class="feedback" role="status"></div>
 <div class="play-buttons">${btn('undo',icon('undo')+'Undo','','soft')}${btn('reset',icon('reset')+'Reset','','soft')}${btn('hint',icon('bulb')+'Hint','','sun')}</div>
 </aside><div class="playmat"><div class="puzzle"></div><div class="toolbox"></div></div></div></div>`;
 drawBoard();arrive();
 if(prefs.voice&&prefs.sound&&prefs.volume)readCoach(s);
}
function readCoach(s){
 const clue=$('.feedback.active p');
 if(clue){sound.speak(clue.textContent,clue);return}
 sound.speak(s.game.prompt+' '+s.game.guide,null,$$('.coach .word'));
}
function drawBoard(msg=''){
 const s=session;
 if(!msg&&!s.hint&&s.selected===null&&s.game.recovery)s.hint=s.game.recovery(s)||null;
 if(s.id==='chess'){
   for(const node of $$('.puzzle .chessman,.puzzle .cell'))node.lagoonTween?.cancel();
   s.game.guide=chess.guide(s);
   updateSurface($('.coach .guide'),coachWords(s.game.guide));
 }

 const feedback=$('.feedback'),oldCount=$$('.live-track .on',feedback).length;
 const previousMessage=feedback.textContent;
 updateSurface($('.puzzle'),s.game.draw(s));
 updateSurface($('.toolbox'),s.game.tools?.(s)||'');
 if(hasNumberPad(s)){
   for(const key of $$('.toolbox [data-action]')){
     key.setAttribute('aria-pressed',String(s.pending===Number(key.dataset.action.slice(4))));
   }
 }
 feedback.classList.toggle('active',!!(s.hint||msg));
 if(s.hint||msg){
   const step=s.hint&&s.hint.button!==false?
     btn('step',s.hint.button||'Show me '+icon('next',17),s.hint.button||'Show me this move','text-btn'):'';
   updateSurface(feedback,`<p>${s.hint?.msg||msg}</p>${step}`);
 }else if(s.id==='chess'){
   updateSurface(feedback,'');
 }else{
   const [count,max,label]=s.game.count(s);
   updateSurface(feedback,`<div class="live"><div>${label}<b>${count} / ${max}</b></div>
     <div class="live-track">${range(max).map((_,j)=>`<i class="${j<count?'on':''}"></i>`).join('')}</div></div>`);
 }
 if(!s.finished&&!reduce())animateFeedback(s,oldCount,previousMessage);
 $('[data-action="read"]').setAttribute('aria-label',s.hint?'Read the hint aloud':msg?'Read the message aloud':'Read the instructions aloud');
 $('[data-action="undo"]').disabled=!s.history.length;
}
function recordTime(){
 const s=session;
 if(!s||s.finished||s.match)return;
 const r=dataOf(s.id,s.n);
 if(r.moves||r.hints){
   r.seconds=(r.seconds||0)+Math.max(0,Math.round((Date.now()-s.start)/1000));
   save();
 }
 s.start=Date.now();
}
function record(s,moved,hint=false){
 const r=profile.stats[key(s.id,s.n)]??={};
 if(moved)r.moves=(r.moves||0)+1;
 if(hint)r.hints=(r.hints||0)+1;
 r.board=s.board.slice();
 r.history=s.history.slice(-60);
 if(r.won&&!s.finished)r.replaying=true;
 save();
}
function move(i,type){
 const s=session;
 if(!s||s.finished||modal.open)return;
 const before=s.board.slice(),from=type==='edge'&&drag?drag.i:s.selected;
 let msg;
 if(hasNumberPad(s)&&type==='num'&&s.selected===null){
   if(i>s.p.w)return;
   s.pending=s.pending===i?null:i;
   s.hint=null;
   sound.ping('select');
   drawBoard(s.pending===null?'':i?`Tap a square for ${i}.`:'Tap a number to erase it.');
   return;
 }
 if(hasNumberPad(s)&&type==='cell'&&s.pending!==null&&!s.p.given[i]){
   s.selected=i;
   i=s.pending;type='place';
 }
 if(type==='hint'){
   s.game.apply(s,s.hint.index,s.hint.value);
   s.selected=null;
   s.hint=null;
 }else{
   s.hint=null;
   msg=s.game.play(s,i,type==='place'?'num':type);
 }
 if(type!=='cell'||s.selected!==null)s.pending=null;
 const changed=s.board.flatMap((v,j)=>v===before[j]?[]:[j]);
 if(changed.length){
   s.history.push(before);record(s,true);
   if(s.game.solved(s)){
     win(s);
     animateMove(s,before,changed,from,type);
     return;
   }
   const pitch=hasNumberPad(s)&&s.board[changed[0]]?s.board[changed[0]]-1:[0,1,2,3,4,3,2,1][s.chain%8];
   const removed=changed.length===1&&s.board[changed[0]]===0;
   sound.ping(msg?'retry':removed?'undo':'move',pitch);
   if(!msg)s.chain++;
 }else sound.ping(msg&&s.selected===null?'retry':'select');
 drawBoard(msg);
 if(s.selected!==null)highlightChoice(s,from);
 animateMove(s,before,changed,from,s.id==='lights'?(i??changed[0]):type);
}
function boardClick(el,event){
 if(session.finished||suppressPointer&&event.detail)return;
 if(session.match){matchPlay.tap(+el.dataset.cell);return}
 if(el.dataset.tool){
   sound.ping("select");session.tool=+el.dataset.tool;drawBoard();
 }else if(el.hasAttribute('data-cell'))move(+el.dataset.cell,'cell');
 else if(el.hasAttribute('data-edge'))move(+el.dataset.edge,'edge');
}
function continueGame(){
 const {id,n}=session;
 let next=id==='chess'?chessCourse.next(n)??size(id):n+1,game=id;
 if(next>=size(id)){game=ids[(ids.indexOf(id)+1)%ids.length];next=nextBoard(game)}
 go('play/'+game+'/'+next);
}
function celebrateBoard(){
 if(reduce())return;
 const layer=document.createElement('div');
 layer.className='confetti-layer';
 layer.setAttribute('aria-hidden','true');
 $('.playmat').append(layer);
 const {width,height}=layer.getBoundingClientRect();
 const burst=gsap.timeline({onComplete:()=>layer.remove()});
 for(let i=0;i<26;i++){
   const bit=document.createElement('i'),side=i%2?1:-1;
   bit.style.background=['#ffbd00','#00ac91','#ff437b','#9153ff','#fff','#1773ef'][i%6];
   layer.append(bit);
   const start=(i*7%11)*.018,peak=.58+(i*13%9)*.03;
   const x=side*width*(.46-(i*11%17)*.024);
   burst.fromTo(bit,{x:side*width*.49,y:height*.28,rotation:0},
     {x,y:-height*(.12+(i*5%13)*.029),rotation:side*(120+i*9),duration:peak,ease:'power2.out'},start);
   burst.to(bit,{y:height*.52,x:x-side*width*.095,rotation:side*(300+i*13),opacity:0,duration:1.25,ease:'power2.in'},start+peak);
 }
}
function win(s){
 sound.quiet();
 recordTime();
 s.finished=true;
 const r=dataOf(s.id,s.n),fresh=!r.won;
 r.won=true;r.replaying=false;
 if(!profile.dates.includes(daily()))profile.dates.push(daily());
 save();header();drawBoard();sound.ping('win');
 const milestone=fresh&&stars()%3===0;
 const title=s.id==='pixel'?s.p.name+' revealed!':'Puzzle solved!';
 $('.stage').classList.add('solved');
 $('.meter .current').classList.add('complete');
 $$('.playmat button').forEach(button=>button.disabled=true);
 $('.feedback').classList.add('active');
 $('.feedback').innerHTML=`<strong class="reward">${icon('star',25)} ${title}${fresh?' +1 star':''}</strong><p>${s.game.recap}</p>`;
 const actions=$('.play-buttons');
 actions.replaceChildren();
 celebrateBoard();
 setTimeout(()=>{
   if(session!==s||!s.finished)return;
   const next=s.n===size(s.id)-1?'Next game':s.n%perTier===perTier-1?(s.id==='chess'?'Next chapter':'Next level'):'Next puzzle';
   actions.innerHTML=icoBtn('again','reset','Play again','soft')+
     (milestone?icoBtn('jam','note','Play a tune','soft'):'')+
     btn('continue',next+icon('next'),'','sun');
   if(!reduce())gsap.from(actions,{opacity:0,y:6,duration:.24,ease:'power2.out'});
 },NEXT_DELAY_MS);
}
function levels(t){
 if(session.id==='chess'){chessCourse.menu(t===undefined?chessCourse.page(session.n):t*5);return}
 t??=tierOf(session.n);
 const {id,n}=session;
 openModal('Choose a puzzle',`<div class="tabs">${tiers.map((label,i)=>`<button data-action="tier-${i}" aria-pressed="${i===t}">${label}</button>`).join('')}</div>
 <div class="choices">${range(perTier).map(i=>{
   const j=t*perTier+i,r=dataOf(id,j);
   return btn('level-'+j,(i+1)+(r.won?icon('star',17):r.moves?'•':''),levelName(j)+(r.won?', solved':r.moves?', started':''),j===n?'chosen':'');
 }).join('')}</div>
 <p class="muted">${completed(id,t)} of ${perTier} solved · ${games[id].title}</p>`);
}
function help(){
 const s=session;
 openModal('How to play',`<ol>${s.game.rules.map(step=>'<li>'+step+'</li>').join('')}</ol>
 <p class="muted">${s.id==='chess'?'Tap Watch for a demonstration. Count columns from the left and rows from the bottom.':'Tap Hint for a clue. For coordinates like B2, count columns from the left and rows from the top.'}</p>
 ${btn('example',icon('book')+' Worked solution','','soft wide')}${btn('close','Got it','','primary wide')}`);
}
function showWork(id,n,student=false){
 const s=newState(id,n),steps=[{board:s.board.slice(),msg:s.game.guide}];
 if(student){
   steps.length=0;const r=dataOf(id,n);
   for(const b of [...r.history,r.board])steps.push({board:b,msg:'Saved work · '+levelName(n,id)});
 }else{
   while(!s.game.solved(s)&&steps.length<80){
     const h=s.game.hint(s);
     if(!h)break;
     s.game.apply(s,h.index,h.value);
     steps.push({board:s.board.slice(),msg:h.msg});
   }
 }
 review={s,steps,student,i:student?steps.length-1:0};
 showFrame();
}
function showFrame(){
 const {s,steps,student,i}=review;
 s.board=steps[i].board;
 openModal((student?'Saved work':'Solution')+' · '+levelName(s.n,s.id),`<div class="demo theme-${s.id}" inert>${s.game.draw(s,'example')}</div>
 <p class="step-copy">${steps[i].msg}</p>
 <div class="stepper">${icoBtn('prevFrame','back','Previous step')}<b>Step ${i} of ${steps.length-1}</b>${icoBtn('nextFrame','next','Next step')}</div>
 ${btn('lastFrame',i===steps.length-1?'Back to start':'See final board','','text-btn wide')}`,'example');
 $('[data-action="prevFrame"]').disabled=i===0;
 $('[data-action="nextFrame"]').disabled=i===steps.length-1;
}
function playAction(action,el){
 if(action==='jam'){
   openModal('Play a tune',`<div class="victory">${fox('celebrating')}<div class="jam"><b>Three new stars!</b><div>${['Do','Re','Mi','Sol','La'].map((name,i)=>btn('jam-'+i,name,'Play '+name)).join('')}</div></div></div>`);
   return;
 }
 if(action.startsWith('jam-')){
   if(!prefs.sound||!prefs.effects){el.closest('.jam').querySelector('b').textContent='Sound is muted. You can play along silently.'}
   sound.ping('jam',+action.slice(4));
   if(!reduce())gsap.fromTo('.victory .fox',{y:0,rotation:0},{y:-10,rotation:+action.slice(4)%2?9:-9,duration:.14,repeat:1,yoyo:true,overwrite:true});
   return;
 }
 if(['prevFrame','nextFrame','lastFrame'].includes(action)){
   const last=review.steps.length-1;
   review.i=action==='lastFrame'?(review.i===last?0:last):review.i+(action==='nextFrame'?1:-1);
   showFrame();return;
 }
 const s=session;
 if(!s)return;
 if(s.id==='chess'&&action.startsWith('book-')){
   if(action==='book-read')sound.speak($('.book-copy',modal).textContent,$('.book-copy',modal));
   else chess.book(+action.slice(5));
   return;
 }
 if(action==='focus'){document.body.classList.toggle('focus');header();return}
 if(action==='inspect'){inspectBuddy(s);return}
 if(action==='zoom'){zoomChess();return}
 if(action==='match'){go('match');return}
 if(s.match){matchPlay.action(s,action);return}
 if(action==='levels'){levels();return}
 if(action.startsWith('chapter-')&&s.id==='chess'){chessCourse.menu(+action.slice(8));return}
 if(action.startsWith('tier-')){levels(+action.slice(5));return}
 if(action.startsWith('level-')){
   const n=+action.slice(6);modal.close();
   if(n!==s.n)go('play/'+s.id+'/'+n);
   else if(s.finished)playAction('again');return;
 }
 if(action==='help'){help();return}
 if(action==='example'){showWork(s.id,s.n);return}
 if(action==='continue'){continueGame();return}
 if(action==='again'){modal.close();startGame(s.id,s.n);return}
 if(action==='read'){readCoach(s);return}
 if(action==='word'){sound.speak(el.textContent,el);return}
 if(s.finished)return;
 if(action==='watch'&&s.id==='chess'){
   playAction('hint');
   if(!reduce())chessMotion(s,s.board.indexOf(1),s.hint.index,true);
   return;
 }
 if(action==='reset'){
   if(!s.history.length||s.finished){playAction('again');return}
   openModal('Start over?',`<p>Clear your moves on this puzzle? Your earned stars will stay.</p>
   ${btn('clear','Start over','','primary wide')}${btn('close','Keep playing','','text-btn wide')}`);return;
 }
 if(action==='clear'){
   modal.close();recordTime();const r=dataOf(s.id,s.n);delete r.board;delete r.history;
   startGame(s.id,s.n);return;
 }
 if(action==='undo'&&s.history.length){
   const before=s.board;
   s.board=s.history.pop();s.pending=s.hint=s.selected=null;s.chain=0;
   record(s,false);drawBoard();sound.ping('undo');
   const changed=s.board.flatMap((v,j)=>v===before[j]?[]:[j]);
   animateMove(s,before,changed,null,'undo');return;
 }
 if(action==='hint'){
   s.pending=s.selected=null;s.hint=s.game.hint(s);record(s,false,true);sound.ping('hint');drawBoard();
   for(const target of $$('.puzzle .cue'))easeNode(target,[{filter:'brightness(1)'},{filter:'brightness(1.13)'},{filter:'brightness(1)'}],610);
   return;
 }
 if(action==='step'&&s.hint&&s.hint.button!==false){move(null,'hint');return}
 if(action.startsWith('num-'))move(+action.slice(4),'num');
}
document.addEventListener('keydown',e=>{
 if(!session||modal.open||e.ctrlKey||e.metaKey||e.altKey)return;
 const s=session;
 if(e.key==='Escape'){
   document.body.classList.remove('focus');header();s.pending=s.selected=s.hint=null;
   if(s.match)matchPlay.render(s);
   else if(!s.finished)drawBoard();
 }
 if((s.id==='sudoku'||s.game.numeric)&&/^[0-6]$|^Backspace$|^Delete$/.test(e.key)){
   e.preventDefault();move(Number(e.key)||0,'num');
 }
 const i=e.target.dataset.cell;
 if(i!==undefined&&e.key.startsWith('Arrow')){
   e.preventDefault();
   const delta={ArrowUp:-s.p.w,ArrowDown:s.p.w,ArrowLeft:-1,ArrowRight:1}[e.key];
   const positions=s.p.cells||range(s.board.length);
   const start=positions[+i];
   for(let j=start+delta;j>=0&&j<s.p.w*s.p.h;j+=delta){
     if(Math.abs(delta)===1&&Math.floor(j/s.p.w)!==Math.floor(start/s.p.w))break;
     const next=positions.indexOf(j);
     const target=next>=0&&$('[data-cell="'+next+'"]',main);
     if(target){target.focus();break}
   }
 }
});
document.addEventListener('pointerdown',e=>{
 suppressPointer=false;
 const el=e.target.closest('.puzzle [data-cell]');
 if(!session||!el||e.button!==0||!e.isPrimary||session.finished||(!session.game.drag&&!['bridge','loop','pixel'].includes(session.id)))return;
 if(session.game.drag==='trace'&&session.board[+el.dataset.cell]!==Math.max(...session.board))return;
 drag={i:+el.dataset.cell,used:false,seen:new Set([+el.dataset.cell]),pointer:e.pointerId};
 if(session.game.drag==='swap'){
   const rect=el.getBoundingClientRect();
   drag.origin=el;
   drag.center=[rect.left+rect.width/2,rect.top+rect.height/2];
   drag.start=[e.clientX,e.clientY];
 }
});
document.addEventListener('pointermove',e=>{
 if(!drag||!session||drag.pointer!==e.pointerId||session.finished)return;
 const el=document.elementFromPoint(e.clientX,e.clientY)?.closest('.puzzle [data-cell]');
 if(session.game.drag==='swap'){
   if(!drag.used&&Math.hypot(e.clientX-drag.start[0],e.clientY-drag.start[1])<7)return;
   drag.used=true;suppressPointer=true;
   if(!reduce()){
     const crate=$('.crate',drag.origin);
     crate.lagoonTween?.cancel();
     drag.origin.classList.add('carrying');
     drag.dx=e.clientX-drag.center[0];
     drag.dy=e.clientY-drag.center[1]-(e.pointerType==='touch'?25:7);
     crate.style.transform='translate('+drag.dx+'px,'+drag.dy+'px) scale(1.06)';
   }
   const target=el===drag.origin?null:el;
   if(target!==drag.over){
     drag.over?.classList.remove('drop');
     drag.over=target;target?.classList.add('drop');
   }
   return;
 }
 if(!el||+el.dataset.cell===drag.i)return;
 const s=session,j=+el.dataset.cell;
 if(s.game.drag==='trace'){
   if(s.board[j]&&s.board[j]!==Math.max(...s.board)-1)return;
   move(j,'cell');
 }else if(s.id==='pixel'){
   if(drag.seen.has(j))return;
   if(!drag.used)move(drag.i,'cell');
   drag.seen.add(j);
   if(!s.finished&&s.board[j]!==s.tool)move(j,'cell');
 }else{
   const k=s.p.edges.findIndex(edge=>edge.includes(drag.i)&&edge.includes(j));
   if(k<0||s.id==='bridge'&&drag.used)return;
   move(k,'edge');
 }
 drag.i=j;drag.used=true;suppressPointer=true;
});
function endDrag(e){
 if(!drag||e.pointerId!==undefined&&e.pointerId!==drag.pointer)return;
 if(drag?.used&&session?.game.drag==='swap'){
   drag.over?.classList.remove('drop');
   drag.origin.classList.remove('carrying');
   const crate=$('.crate',drag.origin),transform=crate.style.transform;
   crate.style.transform='';
   const target=e.type==='pointerup'&&document.elementFromPoint(e.clientX,e.clientY)?.closest('.puzzle [data-cell]');
   if(target&&target!==drag.origin){
     session.selected=drag.i;
     move(+target.dataset.cell,'cell');
   }else if(transform)easeNode(crate,[{transform},{transform:'none'}],260);
 }
 drag=null;
}
for(const event of ['pointerup','pointercancel'])document.addEventListener(event,endDrag);
window.addEventListener('blur',endDrag);
