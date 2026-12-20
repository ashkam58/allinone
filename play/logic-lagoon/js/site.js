"use strict";
const storageKey='lf-lagoon-v1', ids=[...new Set(['chess',...comicGames,...Object.keys(games)])];
const blank=()=>({favorites:[],stats:{},last:{},dates:[],settings:{sound:true,music:true,volume:48,effects:true,musicLevel:30,reduce:false,voice:false}});
let profile=blank(),storageOk=true;
try{
 const data=JSON.parse(localStorage.getItem(storageKey));
 if(data?.settings&&data?.stats&&data?.last&&Array.isArray(data.favorites)&&Array.isArray(data.dates)){
   profile={...data,settings:{...profile.settings,...data.settings}};
 }
}catch{storageOk=false}
const prefs=profile.settings,main=$('#main'),modal=$('#modal');
const systemMotion=matchMedia('(prefers-reduced-motion: reduce)');
const reduce=()=>prefs.reduce||systemMotion.matches;
function syncMotion(){
 document.body.classList.toggle('reduced',reduce());
 if(reduce())stopMotion();
}
systemMotion.addEventListener('change',syncMotion);
let tab='games',filter=-1,toastTimer,originTab='games',teacherGame='bridge';
const key=(id,n)=>id+'-'+n;
const dataOf=(id,n)=>profile.stats[key(id,n)]||{};
const stars=()=>Object.values(profile.stats).filter(x=>x.won).length;
const size=id=>LEVELS[id].length;
const total=sum(ids.map(size));
const completed=(id,t=-1)=>LEVELS[id].filter((_,n)=>(t<0||(id==='chess'?chessCourse.tier(n):tierOf(n))===t)&&dataOf(id,n).won).length;
const isFav=id=>profile.favorites.includes(id);
function save(){
 try{localStorage.setItem(storageKey,JSON.stringify(profile));storageOk=true}
 catch{if(storageOk)notify('Storage is full. Progress will stay in this tab.');storageOk=false}
}
function notify(message){
 const target=$('#toast');target.textContent=message;target.classList.add('show');
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>target.classList.remove('show'),3200);
}
function daily(){
 const now=new Date();
 return Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000);
}
function streak(){
 let last=daily(),days=0;
 if(!profile.dates.includes(last))last--;
 while(profile.dates.includes(last--))days++;
 return days;
}
function nextBoard(id,t=-1){
 const prior=profile.last[id],matches=n=>n!==undefined&&(t<0||(id==='chess'?chessCourse.tier(n):tierOf(n))===t);
 if(matches(prior)&&!dataOf(id,prior).won)return prior;
 const n=id==='chess'?(chessCourse.order.find(i=>matches(i)&&!dataOf(id,i).won)??-1):LEVELS[id].findIndex((_,i)=>matches(i)&&!dataOf(id,i).won);
 return n<0?(matches(prior)?prior:Math.max(0,t*perTier)):n;
}
function go(where){
 if(location.hash==='#'+where)route();
 else location.hash=where;
}
function favoriteButton(id){
 const name=games[id].title;
 return icoBtn('fav-'+id,'heart',(isFav(id)?'Remove '+name+' from':'Add '+name+' to')+' favorites',isFav(id)?'fav liked':'fav');
}
function header(){
 const playing=!!session;
 const actions=`<div class="actions">${btn('stars',icon('star',26)+`<b>${stars()}</b>`,'View stars','score')}${icoBtn('sound',prefs.sound?'sound':'mute',prefs.sound?'Mute sound':'Enable sound','audio')}${icoBtn('settings','gear','Settings')}</div>`;
 const brand=`<a href="#games" class="brand" aria-label="LearnFun home"><img src="assets/mark.svg" alt="">Learn<span>Fun</span></a>`;
 const nav=`<nav aria-label="Game library">${[['games','games','Games'],['favorites','heart','Favorites'],['progress','trophy','My Progress']].map(([id,ic,label])=>`<a href="#${id}" ${tab===id?'aria-current="page"':''}>${icon(ic)}${label}</a>`).join('')}</nav>`;
 $('#top').innerHTML=`<div class="wrap bar">${playing?
    `<a class="back" href="#${originTab}">${icon('back')} <span>Games</span></a>
    <strong class="bar-title">${session.game.title}</strong>${session.id==='chess'?btn('zoom',$('.magnified')?'1×':'2×',$('.magnified')?'Fit the board':'Double the board size','round chess-zoom'):icoBtn('focus',document.body.classList.contains('focus')?'exit':'focus','Toggle focus mode')}`:brand+nav}${actions}</div>`;
}
function footer(){
 $('#bottom').innerHTML=`<div class="wrap foot"><a href="https://learnfun.in" target="_blank" rel="noopener">LearnFun</a>
 <a href="#teacher">Teacher view</a><a href="#contact">Contact</a>
 <a class="whatsapp" href="https://wa.me/918002416363" target="_blank" rel="noopener">${icon('chat',20)} WhatsApp</a></div>`;
}
function openModal(title,html,classes=''){
 modal.className=classes;
 modal.innerHTML=`<div class="modal-heading"><h2 id="modal-title">${title}</h2>${icoBtn('close','close','Close')}</div>${html}`;
 if(!modal.open){
   modal.showModal();
   if(!reduce())modal.animate([{transform:'translateY(8px) scale(.985)',opacity:.3},{transform:'none',opacity:1}],{duration:240,easing:'ease-out'});
 }
 modal.scrollTop=0;
}
function settings(){
 const setting=(name,label,info)=>`<label class="setting"><span><b>${label}</b><small>${info}</small></span><input type="checkbox" data-setting="${name}" ${prefs[name]?'checked':''}></label>`;
 const slider=(name,label)=>`<label class="setting volume"><b>${label}</b><input type="range" min="0" max="100" value="${prefs[name]}" data-setting="${name}"><output>${prefs[name]}%</output></label>`;
 openModal('Settings',`${setting('sound','Sound','All music, notes and speech')}${slider('volume','Volume')}
 ${setting('effects','Puzzle sounds','Soft notes for taps, hints and wins')}
 ${setting('music','Background music','Slow, gentle chords while you play')}${slider('musicLevel','Music level')}
 ${setting('voice','Read instructions','Hear each puzzle when it opens')}${setting('reduce','Reduce motion','Keep puzzles still and skip confetti')}
 <p class="muted">${storageOk?'Progress and settings are saved in this browser.':'Browser storage is unavailable. Progress is temporary.'}</p>${btn('close','Done','','primary wide')}`,'settings-panel');
 syncSliders();
}
function syncSliders(){
 for(const input of $$('.volume input',modal)){
   input.disabled=!prefs.sound||(input.dataset.setting==='musicLevel'&&!prefs.music);
   input.nextElementSibling.textContent=input.value+'%';
 }
}
function hero(){
 return `<section class="hero">
    <div class="hero-text"><h1>Logic <span>Lagoon</span></h1>
    <p>${ids.length} games. ${total} puzzles. One big adventure!</p>
    ${btn('surprise',icon('dice',25)+'Surprise me','','sun surprise')}</div>
    <i class="twinkle t1"></i><i class="twinkle t2"></i><i class="twinkle t3"></i>
 </section>`;
}
function levelFilter(){
 return `<label class="filter">${icon('sliders',20)}
 <select id="filter" aria-label="Starting difficulty">${['All levels',...tiers].map((v,i)=>`<option value="${i-1}" ${i-1===filter?'selected':''}>${v}</option>`).join('')}</select>${icon('down',17)}</label>`;
}
function card(id){
 const g=games[id],n=nextBoard(id,filter),done=completed(id,filter),count=filter===-1?size(id):size(id)/tiers.length;
 return `<article class="card theme-${id} ${comicGames.includes(id)?'comic-card':''}">
 <a href="#play/${id}/${n}" class="card-link" aria-label="Play ${g.title}, ${levelName(n,id)}">
 <div class="scene">${art(id)}${comicGames.includes(id)&&!done?'<span class="new-tag">NEW!</span>':''}${done?`<span class="ribbon">${icon('star',18)} ${done} / ${count}</span>`:''}</div>
 <div class="caption"><div><h3>${g.title}</h3><p>${g.desc}</p></div><span class="play-bubble">${icon('play',23)}</span></div>
 </a>${favoriteButton(id)}</article>`;
}
function library(){
 const fav=tab==='favorites',list=ids.filter(id=>!fav||isFav(id));
 main.innerHTML=`<div class="wrap library">${fav?'':hero()}
 <div class="section-head">${fav?'<h1>Favorites</h1>':'<h2>Choose a game</h2>'}${levelFilter()}</div>
 ${list.length?`<div class="cards">${list.map(card).join('')}</div>`:
 `<div class="empty">${fox()}<h2>Save the games you love</h2><p>Tap the heart on a game to find it here.</p><a class="primary" href="#games">Explore games</a></div>`}</div>`;
}
function progress(){
 const records=Object.values(profile.stats);
 main.innerHTML=`<div class="wrap report"><h1>My Progress</h1>
 <p>Earn a star for each new puzzle you solve. You can use hints and try again as often as you like.</p>
 <div class="stats">
 ${[['star',stars(),'Stars earned'],['games',records.filter(x=>x.moves&&!x.won).length,'In progress'],['trophy',streak(),'Day streak']].map(([ic,num,label])=>`<div>${icon(ic,32)}<b>${num}</b> ${label}</div>`).join('')}
 </div>
 <h2>Game progress</h2>
 <div class="list">${ids.map(id=>`<a class="row" href="#play/${id}/${nextBoard(id)}"><span class="thumb">${art(id)}</span><div class="row-copy"><h3>${games[id].title}</h3><progress value="${completed(id)}" max="${size(id)}"></progress></div>
 <b>${completed(id)} / ${size(id)}</b>${icon('next')}</a>`).join('')}</div>
 <p class="muted">${storageOk?'Saved on this browser.':'Progress is temporary. Enable local storage to save it.'}</p></div>`;
}
function report(){
 const id=teacherGame,records=LEVELS[id].map((_,i)=>dataOf(id,i));
 const review=records.findIndex(r=>r.moves&&!r.won);
 main.innerHTML=`<div class="wrap report"><h1>Teacher view</h1><p>Review work from this browser and walk through each solution. Count columns from the left. ${id==='chess'?'Chess rows start at 1 at the bottom.':'Rows start at 1 at the top.'}</p>
 <label class="teacher-pick">Game <select id="teacher">${ids.map(k=>`<option value="${k}" ${k===id?'selected':''}>${games[k].title}</option>`).join('')}</select></label>
 <h2>${games[id].skill}</h2><p>${games[id].recap} ${review>=0?'Revisit '+levelName(review,id)+' together.':''}</p>
 <div class="tablewrap"><table><thead><tr><th>Puzzle</th><th>Status</th><th>Moves</th><th>Hints</th><th>Time</th><th>Review</th></tr></thead><tbody>${records.map((r,n)=>`<tr><td>${levelName(n,id)}</td><td>${r.won?'Solved':r.moves?'Started':'New'}</td><td>${r.moves||0}</td><td>${r.hints||0}</td><td>${Math.floor((r.seconds||0)/60)}m ${(r.seconds||0)%60}s</td><td>${r.board?btn('student-'+n,'Work','Review saved board '+levelName(n,id),'text-btn'):''}${btn('answer-'+n,'Solution','Worked solution '+levelName(n,id),'text-btn')}</td></tr>`).join('')}</tbody></table></div>
 <a class="primary" href="#games">Back to games</a></div>`;
}
function contact(){
 main.innerHTML=`<div class="wrap report"><h1>Contact LearnFun</h1><div class="info-panel"><h2>Logic games for curious kids</h2><p>Logic Lagoon offers independent and guided practice for primary school learners. Start with an easy board, try a strategy and check the result. Each game builds a different skill, from counting connections to ruling out possibilities.</p><p>Looking for help picking a starting point or booking a demo class?</p>
 <p><a href="tel:+918839694312">Contact phone &nbsp; +91 88396 94312</a></p><p><a href="https://wa.me/918002416363">WhatsApp &nbsp; +91 80024 16363</a></p><p><a href="https://learnfun.in">learnfun.in</a></p><a href="https://wa.me/918002416363" class="primary">${icon('chat')} Enquire about classes</a></div></div>`;
}
function route(){
 sound.quiet();
 if(session?.match)clearTimeout(session.timer);
 if(modal.open)modal.close();
 if(session)recordTime();
 session=null;
 const [where,id,num]=location.hash.slice(1).split('/');
 const valid=ids.includes(id)&&Number.isInteger(+num)&&num>=0&&num<size(id);
 const playing=where==='match'||where==='play'&&valid;
 tab=playing?'play':['progress','favorites','teacher','contact'].includes(where)?where:'games';
 if(!playing||id==='chess'||where==='match')document.body.classList.remove('focus');
 document.body.classList.toggle('playing',playing);
 document.body.classList.toggle('reduced',reduce());
 if(where==='match')matchPlay.start();
 else if(playing)startGame(id,Number(num));
 else if(tab==='progress')progress();
 else if(tab==='teacher')report();
 else if(tab==='contact')contact();
 else {originTab=tab;library()}
 document.title=(playing?session.game.title:({progress:'My Progress',favorites:'Favorites',teacher:'Teacher view',contact:'Contact'}[tab]||'Logic Games for Kids'))+' • Logic Lagoon | LearnFun';
 header();footer();
 window.scrollTo(0,0);main.focus({preventScroll:true});
}
function onAction(action,el){
 if(action==='close'){modal.close();return}
 if(action==='settings'){settings();return}
 if(action==='sound'){
   prefs.sound=!prefs.sound;sound.sync();save();header();sound.ping('select');
   if(prefs.sound&&!prefs.volume)notify('Volume is set to zero in Settings.');
   return;
 }
 if(action==='stars'){go('progress');return}
 if(action==='surprise'){
   const pool=ids.filter(id=>completed(id,filter)<(filter===-1?size(id):size(id)/tiers.length));
   const set=pool.length?pool:ids,id=set[Math.floor(Math.random()*set.length)];
   go('play/'+id+'/'+nextBoard(id,filter));return;
 }
 if(action.startsWith('fav-')){
   const id=action.slice(4);
   if(isFav(id))profile.favorites=profile.favorites.filter(x=>x!==id);
   else profile.favorites.push(id);
   save();
   if(tab==='favorites')library();
   else {el.outerHTML=favoriteButton(id);const b=$('[data-action="fav-'+id+'"]');if(!reduce())gsap.from(b,{scale:.72,ease:'back.out(3)',duration:.32});b.focus({preventScroll:true})}
   notify(isFav(id)?'Added to favorites':'Removed from favorites');return;
 }
 if(action.startsWith('student-')||action.startsWith('answer-')){
   showWork(teacherGame,+action.split('-')[1],action.startsWith('student-'));return;
 }
 playAction(action,el);
}
document.addEventListener('click',e=>{
 if(ignoreDropClick&&e.detail)return;
 const el=e.target.closest('[data-action], [data-tool], [data-cell], [data-edge], a');
 if(!el||el.closest('[inert]'))return;
 if(el.dataset.action){
   const action=el.dataset.action;
   if(!/^(jam-|num-)/.test(action)&&!['sound','read','word','step','undo','reset','close','hint'].includes(action))sound.ping();
   onAction(el.dataset.action,el);
 }else if(el.matches('a'))sound.ping();
 else if(session)boardClick(el,e);
});
document.addEventListener('input',e=>{
 const el=e.target,k=el.dataset.setting;
 if(k){
   prefs[k]=el.type==='range'?+el.value:el.checked;
   if(k==='reduce')syncMotion();
   else sound.sync();
   if(k==='sound')header();
   syncSliders();save();
 }
});
document.addEventListener('change',e=>{
 const el=e.target;
 if(el.dataset.setting==='volume'||(el.dataset.setting==='effects'&&prefs.effects))sound.ping('select');
 if(el.id==='filter'){filter=+el.value;library();$('#filter').focus({preventScroll:true})}
 if(el.id==='teacher'){teacherGame=el.value;report()}
});
modal.addEventListener('click',e=>{
 if(e.target===modal){
   const r=modal.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();
 }
});
window.addEventListener('hashchange',route);
window.addEventListener('pagehide',()=>{if(session)recordTime()});
document.addEventListener('visibilitychange',()=>{
 if(session){if(document.hidden)recordTime();else session.start=Date.now()}
 if(document.hidden)sound.quiet();
});
if(!location.hash&&$('meta[name="start-game"][content="match"]'))location.replace('#match');
else if(!location.hash&&$('meta[name="start-game"][content="chess"]'))location.replace('#play/chess/'+nextBoard('chess'));
else route();
