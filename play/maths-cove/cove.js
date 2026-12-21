const $=id=>document.getElementById(id),app=$('app'),modal=$('modal');
let data={level:1,sound:true,stats:{},last:[],stars:0},audio,round,q,won=false,tries=0,hinted=false,started,scroll=0,saved=true;
try{Object.assign(data,JSON.parse(localStorage.getItem('cove1')||'{}'))}catch{saved=false}
function save(){try{localStorage.setItem('cove1',JSON.stringify(data))}catch{saved=false}}
function header(){
$('stars').innerHTML=icon('star')+' '+data.stars;$('stars').ariaLabel=data.stars+' stars. View progress';
$('sound').innerHTML=icon(data.sound?'sound':'mute');$('sound').ariaLabel=data.sound?'Mute effects':'Enable effects';$('sound').title=$('sound').ariaLabel;
$('report').innerHTML=icon('report')}
$('brand').innerHTML=icon('logo')+'<span>Maths <em>Cove</em></span>';
function tone(i=0,delay=0){if(!data.sound)return;try{audio??=new AudioContext();if(audio.state==='suspended')audio.resume();let o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+delay;o.type='sine';o.frequency.value=[392,440,523,587,659,784,880,1047][i%8];g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.105,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+.35);o.connect(g).connect(audio.destination);o.start(t);o.stop(t+.38)}catch{}}
function say(s){if(!window.speechSynthesis){feedback('Read-aloud is unavailable on this device.');return}speechSynthesis.cancel();let u=new SpeechSynthesisUtterance(s.replaceAll('−',' minus ').replaceAll('+',' plus ').replaceAll('=',' equals '));u.rate=.83;u.lang='en-AU';speechSynthesis.speak(u)}
function stop(){window.speechSynthesis?.cancel()}
function celebrate(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;$('burst').innerHTML=repeat(27,i=>'<i style="left:'+rand(5,96)+'%;background:'+pick([gold,coral,mint,aqua,purple])+';animation-delay:'+rand(0,20)/100+'s"></i>');setTimeout(()=>$('burst').replaceChildren(),1700)}
$('sound').onclick=()=>{data.sound=!data.sound;stop();tone(3);save();header()};
const levels=['Easy','Medium','Hard'];
function stars(id){let a=data.stats[id]?.levels||[];return '<span class="rating">'+repeat(3,j=>svg(group(50,50,1.05,a.includes(j)?star():star('#e3e9f3','#bbc8dc'))))+'</span>'}
function home(){stop();round=null;document.title='Maths Cove • Year 1 games';app.innerHTML=`
<section class="hero">${scene()}<div class="intro"><div class="tag">YEAR 1 MATHS</div><h1>Ahoy, explorer!</h1><p>Set sail for 8 mixed challenges.</p>
<button class="action yellow mainplay" id="daily">${icon('play')}Play daily mix</button></div></section>
<div class="heading"><h2>Choose a game</h2><div class="levels" role="group" aria-label="Difficulty">${levels.map((z,i)=>'<button data-level="'+i+'" aria-pressed="'+(i===data.level)+'">'+z+'</button>').join('')}</div></div>
<section class="grid">${games.map(([name,topic,color],i)=>`<button data-game="${i}" class="card" style="--card:#${color}"><div class="poster">${picture(i)}</div><div class="caption"><h3>${name}</h3><span>${topic}</span>${stars(i)}<span class="circle">${icon('play')}</span></div></button>`).join('')}</section>
<footer>Year 1 • 20 games • 3 levels <button id="family">Grown-ups & progress</button></footer>`;
$('daily').onclick=()=>begin(-1);$('family').onclick=report;
app.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>{data.level=+b.dataset.level;save();tone(data.level+2);app.querySelectorAll('[data-level]').forEach(z=>z.setAttribute('aria-pressed',+z.dataset.level===data.level))});
app.querySelectorAll('[data-game]').forEach(b=>b.onclick=()=>begin(+b.dataset.game));window.scrollTo(0,scroll)}
$('brand').onclick=()=>{if(!round)scroll=0;home()};
function begin(id){if(!round)scroll=window.scrollY;stop();tone(2);
let now=new Date(),seed=Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000);
let ids=id===-1?range(8).map(j=>(seed*3+j*7)%20):id===19?[19,...mix(range(19)).slice(0,7)]:range(8).map(()=>id);
round={id,ids,index:0,good:0,qs:[],history:[]};next()}
function next(){stop();if(round.index===8){finish();return}
let id=round.ids[round.index];for(let i=0;i<30;i++){q=puzzle(id,data.level,round.index);let key=q.prompt+q.why+JSON.stringify(q.answer);if(!round.qs.includes(key)||i===29){round.qs.push(key);break}}
won=false;tries=0;hinted=false;started=Date.now();let [title,topic,color]=games[id];document.title=title+' • Maths Cove';
app.innerHTML=`<section class="play"><div class="playbar"><button class="nav" id="back">${icon('home')} Games</button><div><b>${round.id<0?'Daily mix':round.id===19?'Captain’s Test':title} · ${levels[data.level]}</b><div class="progress">${repeat(8,i=>'<i class="'+(i<round.index?'done':i===round.index?'current':'')+'"></i>')}</div></div><strong>${round.index+1} / 8</strong></div>
<div class="board" style="--card:#${color}"><div class="question"><button id="speak" class="round" aria-label="Read aloud">${icon('sound')}</button><h2 id="prompt" tabindex="-1">${q.prompt}</h2></div><div id="area"></div>
<div class="coach"><span id="pip">${pic(group(0,12,.47,crab()),92)}</span><div id="message" role="status"></div><div id="help"></div></div></div></section>`;
$('back').onclick=home;$('speak').onclick=()=>say(q.prompt+' '+$('message').textContent);
$('area').onclick=e=>{let el=e.target.closest('[data-act]');if(!el||won)return;let ac=el.dataset.act;let result=q.act(ac);
if(result===undefined){tone((Number(ac.at(-1))||1)%5+1);draw(ac,e.detail===0);return}
if(result)success();else{tries++;tone(0);el.classList.remove('bob');void el.offsetWidth;el.classList.add('bob');feedback(tries===1?'Try again. '+q.hint:'Keep going! '+q.hint);hinted=true;help()}};
draw();help();feedback(['Tap the numbers in order.','Count both groups. Use + to set your answer.','Tap + to add a bar or coin.','Tap a shape or number.','Look at the jumps.','Tap beads to copy the pattern.','Give each crab the same amount.','Tap the money to add it.','Tap fish, then set your answer below.','Use + to add dots.','Use the direction buttons.','Look at both hands.','Use + to add one tile.','Use + or − to change B.','Add coins until the beam is level.','One picture makes one square.','Count the days or compare the times.','Tap the matching number.','Find the total, then take away.','Count both bags.'][id]);window.scrollTo(0,0);$('prompt').focus({preventScroll:true})}
function draw(ac,focus){$('area').innerHTML=q.draw();if(focus)$('area').querySelector('[data-act="'+ac+'"]')?.focus({preventScroll:true})}
function feedback(s){$('message').textContent=s}
function help(){$('help').innerHTML='<button class="action pale" id="hint">'+(hinted?'Show me':'Hint')+'</button>';$('hint').onclick=()=>{tone(1);if(hinted){feedback(q.why+' Try it now.');$('hint').textContent='Hear it';$('hint').onclick=()=>say(q.why)}else{hinted=true;feedback(q.hint);help()}}}
function success(){
won=true;stop();let first=tries===0&&!hinted;if(first)round.good++;
let s=data.stats[q.id]??={solved:0,alone:0,hints:0,errors:0,seconds:0,levels:[]};s.solved++;s.alone+=+first;s.hints+=+hinted;s.errors+=tries;s.seconds+=Math.round((Date.now()-started)/1000);
let log={id:q.id,p:q.prompt,why:q.why,tries,hinted,d:data.level};round.history.push(log);data.last.unshift(log);data.last.length=Math.min(50,data.last.length);
data.stars++;round.index++;if(round.index===8&&round.id>=0){let t=data.stats[round.id];if(!t.levels.includes(data.level))t.levels.push(data.level)}
save();header();celebrate();[2,4,5].forEach((a,i)=>tone(a,i*.1));$('pip').innerHTML=pic(group(0,12,.47,crab('win')),92);$('area').inert=true;
$('message').innerHTML='<b>Great work! </b>'+q.why;
document.querySelector('.current').className='done';$('help').innerHTML='<button class="action yellow" id="next">'+(round.index===8?'Finish':'Next')+'</button>';$('next').onclick=next;$('next').focus({preventScroll:true});$('next').scrollIntoView({block:'nearest'})}
function finish(){celebrate();tone(7);let id=round.id,other=(id+1)%20;
app.innerHTML=`<section class="board finish">${picture(2)}<h1>8 stars earned!</h1><p>You solved ${round.good} of 8 on your own. ${round.good<8?'You kept going with help on the rest.':'Brilliant work!'}</p>${row(btn('Play '+games[other][0],'go','yellow'),btn('Play again','again','pale'),btn('Games','home','pale'))}<details><summary>See the solutions</summary>${logs(round.history)}</details></section>`;
app.querySelector('[data-act="go"]').onclick=()=>begin(other);app.querySelector('[data-act="again"]').onclick=()=>begin(id);app.querySelector('[data-act="home"]').onclick=home;window.scrollTo(0,0)}
function logs(items){return items.map(z=>'<p><b>'+games[z.id][0]+' · '+levels[z.d]+' · '+(z.hinted?'With help':'Independent')+'</b><br>'+z.p+'<br>'+z.why+'</p>').join('')}
function report(){
let ids=Object.keys(data.stats),review=ids.filter(i=>data.stats[i].alone<data.stats[i].solved).sort((a,b)=>data.stats[a].alone/data.stats[a].solved-data.stats[b].alone/data.stats[b].solved)[0];
modal.innerHTML=`<div class="dialogtop"><h2>My progress</h2><button class="round" id="close" aria-label="Close">×</button></div>
<p>${data.stars} puzzles solved · ${ids.length} of 20 games tried</p>
<p>Each puzzle earns a star. Finish eight puzzles in one game to light up its level star. The three stars are Easy, Medium and Hard.</p>
${review!==undefined?btn('Practise '+games[review][0],'review','yellow'):''}
<h3>For grown-ups</h3><p>Try Medium first. If 7 or 8 answers come independently, try Hard. Ask “How did you work it out?” Try the daily mix to revisit skills.</p>
${ids.length?'<div class="scroll"><table><thead><tr><th>Game</th><th>Solo / solved</th><th>Help</th><th>Retries</th><th>Time</th></tr></thead><tbody>'+ids.map(i=>{let z=data.stats[i];return '<tr><td>'+games[i][0]+'</td><td>'+z.alone+' / '+z.solved+'</td><td>'+z.hints+'</td><td>'+z.errors+'</td><td>'+Math.floor(z.seconds/60)+'m '+z.seconds%60+'s</td></tr>'}).join('')+'</tbody></table></div><details><summary>Recent solutions ('+data.last.length+')</summary>'+logs(data.last)+'</details>':''}
<p>Help includes hints after a retry. Times include pauses. ${saved?'Progress is saved in this browser only.':'Storage is unavailable. Progress lasts for this visit.'}</p>
<details><summary>Learning plan & sources</summary><p>Year 1 • Start with numbers, tens and operations. Explore patterns, sharing, shopping, shape, position, measurement and graphs. Hard adds challenges such as exchanging a ten, change, half hours and multi-step problems.</p><p>Original activities informed by the <a href="https://www.qcaa.qld.edu.au/downloads/aciqv9/mathematics/curriculum/ac9_maths_yr1_as_cd_alignment.pdf" target="_blank" rel="noopener">Australian Year 1 curriculum</a> and the spiral practice approach of <a href="https://www.oup.com.au/primary/mathematics/maths-plus/maths-plus-ac" target="_blank" rel="noopener">Oxford Maths Plus</a>.</p></details>`;
$('close').onclick=()=>modal.close();if(review!==undefined)modal.querySelector('[data-act]').onclick=()=>{modal.close();begin(+review)};modal.showModal();modal.scrollTop=0}
$('report').onclick=$('stars').onclick=report;header();home();
