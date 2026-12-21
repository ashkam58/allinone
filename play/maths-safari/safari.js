'use strict';
const $=s=>document.querySelector(s);
const icons={
 map:'<path d="m2 6 7-3 6 3 7-3v15l-7 3-6-3-7 3zM9 3v15m6-12v15"/>',
 sound:'<path d="M3 9h4l5-5v16l-5-5H3z" fill="currentColor"/><path d="M16 8q4 4 0 8M19 4q8 8 0 16"/>',
 mute:'<path d="M3 9h4l5-5v16l-5-5H3z" fill="currentColor"/><path d="m16 9 6 6m0-6-6 6"/>',
 gear:'<path d="m9 4 .8-2h4.4l.8 2 2 1.2 2.4-.3 2 3.5L20 10.3v3.4l1.4 1.9-2 3.5-2.4-.3-2 1.2-.8 2H9.8L9 20l-2-1.2-2.4.3-2-3.5L4 13.7v-3.4L2.6 8.4l2-3.5 2.4.3z"/><circle cx="12" cy="12" r="3.4"/>',
 bulb:'<path d="M9 17q0-2-2-4a7 7 0 1 1 10 0q-2 2-2 4Z" stroke="#df9200" fill="#ffdb35"/><path d="M10 20h4m-3 2h2M2 5l1 1m19-1-1 1M12 8l-1 3h3l-2 3" stroke-width="1.7"/>',
 play:'<circle cx="12" cy="12" r="10" fill="currentColor"/><path d="m10 8 6 4-6 4z" stroke="white" fill="white"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>',
 reset:'<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/>',
 leaf:'<path fill="#12a06d" stroke="none" d="M3 17Q0 4 22 2q0 22-16 17L17 8Z"/><path d="M3 21 14 10"/>',
 tick:'<path d="m4 12 5 5L20 6"/>',
 pause:'<path d="M7 5v14m10-14v14" stroke-width="4"/>'
};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.2">'+icons[k]+'</svg>';
const key='mathsSafari.au.1', dialog=$('dialog');
let prefs={id:0,r:0,audio:true,read:false,reduced:false,marks:{},runs:{}},persistent=true;
try{const v=JSON.parse(localStorage.getItem(key));if(v)prefs={...prefs,...v}}catch{persistent=false}
const save=()=>{try{localStorage.setItem(key,JSON.stringify(prefs))}catch{persistent=false}};
let task,won=false,help=false,timer,ctx,active=false,busy=false,errors=0,initial=false;
const level=()=>prefs.id+'-'+prefs.r;
const total=()=>Object.keys(prefs.marks).length;
const per=i=>items(5,r=>prefs.marks[i+'-'+r]).filter(Boolean).length;
function sound(seq){
 if(!prefs.audio)return;
 try{ctx??=new AudioContext();if(ctx.state==='suspended')ctx.resume();
 seq.forEach((v,i)=>{const osc=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*.105;osc.type='sine';osc.frequency.value=v;g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.075,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+.32);osc.connect(g).connect(ctx.destination);osc.start(t);osc.stop(t+.33)})}catch{}
}
const stopVoice=()=>{window.speechSynthesis?.cancel()};
function read(s){
 if(!window.speechSynthesis){say('Read aloud needs a browser with speech.');return}
 stopVoice();const a=new SpeechSynthesisUtterance(s.replace(/\$(\d+)/g,'$1 dollars').replace(/ − /g,' take away ').replace(/ = /g,' equals '));a.lang='en-AU';a.rate=.86;
 a.onerror=e=>{if(!['interrupted','canceled'].includes(e.error))$('#listen').title='Speech unavailable on this device'};
 speechSynthesis.speak(a)
}
function say(text='',voice=true){$('#say').textContent=text;if(voice&&prefs.read&&prefs.audio&&text)read(text)}
function prompt(){return [...new Set([task.q,task.spoken,task.instruction,$('#say').textContent])].filter(Boolean).join(' ')}
function refresh(){
 document.body.classList.toggle('still',prefs.reduced);
 $('#topics').innerHTML=icon('map')+'Topics';
 $('#score').innerHTML=svg('star')+total();$('#score').ariaLabel=total()+' stars. View progress';
 $('#prefs').innerHTML=icon('gear');$('#audio').innerHTML=icon(prefs.audio?'sound':'mute');
 $('#audio').ariaLabel=prefs.audio?'Mute sounds':'Turn on sounds';
 $('#listen').innerHTML=icon('sound');
 $('#label').innerHTML=icon('leaf')+(prefs.r===4?'Challenge':lessons[prefs.id][0]);
 $('#label').title=lessons[prefs.id][0]+' • Choose a topic';
 $('#track').innerHTML=times(5,i=>'<i class="'+(i===prefs.r&&!won?'current':prefs.marks[prefs.id+'-'+i]?'done':'')+'"></i>')+'<span>'+(prefs.r+1)+' / 5</span>';
}
function render(move){
 const field=$('#field'), target='.plate[data-a="do'+move+'"]';
 const source=prefs.id===6?field.querySelector('.line>span:last-child'):prefs.id===13?field.querySelector('.gridCell svg:has(use[href="#apple"])'):null;
 const origin=source?.getBoundingClientRect(), before=field.querySelectorAll(target+' svg').length;
 field.innerHTML=task.view();
 if(move!==undefined&&origin&&!prefs.reduced&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const apple=prefs.id===6?field.querySelectorAll(target+' svg')[before]:field.querySelector('.gridCell svg:has(use[href="#apple"])');
  if(apple){const dest=apple.getBoundingClientRect(),x=origin.left-dest.left,y=origin.top-dest.top;
   apple.animate([{transform:'translate('+x+'px,'+y+'px)'},{transform:'translate('+x*.4+'px,'+(y*.55-13)+'px) scale(1.18)'},{transform:'none'}],{duration:280,easing:'ease-out'})}
 }
 if(won||busy)$('#field').querySelectorAll('.slot svg:not([class]),.coin.selected:not(:last-child)').forEach(el=>el.style.animation='none');
 if(won||busy)$('#field').querySelectorAll('button').forEach(el=>el.disabled=true);

}
function controls(){
 $('#answers').innerHTML=task.options.length?task.options.map((v,i)=>live('ans'+i,'choice '+(/^[A-Za-z]/.test(v)&&v.length>1?'words':String(v).length>2?'small':''),v)).join(''):task.controls||live('check','main',icon('tick')+'Check');
 $('#helper').innerHTML=(task.reset?live('reset','',icon('reset')+'Reset')+'<i></i>':'')+live('hint','',icon('bulb')+'Hint')+'<i></i>'+live('show','',icon('play')+'Show me')
}
function clear(){clearInterval(timer);stopVoice();busy=false}
function start(id=prefs.id,r=prefs.r){
 clear();prefs.id=id;prefs.r=r;save();marked=-1;won=false;errors=0;help=false;
 task=build(id,r,prefs.runs[id]||0);
 refresh();$('#question').textContent=task.q;$('#question').classList.toggle('long',task.q.length>29);
 controls();render();say(task.instruction||'',false);
 if(initial){$('#question').focus({preventScroll:true});window.scrollTo(0,0)}
 initial=true;
 if(active&&prefs.read&&prefs.audio)read(prompt())
}
function celebrate(){
 if(prefs.reduced||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const b=$('#answers').getBoundingClientRect();
 for(let i=0;i<46;i++){
 const p=document.createElement('i');p.style.cssText='left:'+(b.left+b.width/2)+'px;top:'+b.top+'px;background:'+['#ffb900','#38cff4','#ff6444','#37d579','#9453fc'][i%5]+';--x:'+(Math.random()-.5)*Math.min(1000,innerWidth)+'px;--y:'+(-Math.random()*530+95)+'px;animation-delay:'+Math.random()*.16+'s';
 $('#spark').append(p);setTimeout(()=>p.remove(),1500)}
}
function success(choice){
 won=true;stopVoice();task.finish?.();render();
 const old=prefs.marks[level()];prefs.marks[level()]=Math.max(old||0,help||errors?1:2);save();refresh();
 if(choice){document.querySelectorAll('.choice').forEach(b=>{b.disabled=true;b.className=b.className.replace(' wrong','')+(b===choice?' checked':' dim')})}
 else $('#answers').innerHTML='<span class="big" style="color:var(--green)">Great work!</span>';
 $('#helper').innerHTML=live('next','main',svg('star')+(prefs.r===4?'Finish':'Next'));
 say((choice?'Yes! ':'')+task.why);celebrate();sound([523,659,784,1047]);
 $('#helper button').focus({preventScroll:true});
 if($('#say').getBoundingClientRect().bottom>innerHeight)$('#say').scrollIntoView({block:'nearest'})
}
function retry(b){
 errors++;help=true;sound([392,330]);
 if(b){b.classList.remove('wrong');void b.offsetWidth;b.classList.add('wrong')}
 if(task.reset&&!task.options.length&&prefs.id!==6&&prefs.id!==14){task.reset();render()}
 say(errors>1?'Try Show me, then have another go. '+task.hint:task.hint);
 $('#field').querySelectorAll('.empty,.blank').forEach(e=>e.classList.add('highlight'))
}
function demo(){
 clear();help=true;busy=true;task.reset?.();render();
 $('#answers').innerHTML=live('again','main','My turn');
 $('#helper').innerHTML='';say(task.demo||task.hint);
 const finish=()=>{clearInterval(timer);task.finish?.();if(!task.steps)render();if(task.show)$('#field').innerHTML=task.show();say(task.why)};
 if(task.steps){let i=0;const advance=()=>{const action=task.steps[i++];task.act(action);render(action);sound([330+i*35]);if(i===task.steps.length)finish()};
 timer=setInterval(advance,prefs.reduced?100:task.steps.length>8?440:720)}
 else{const parts=$('#field').querySelectorAll('.unit,.coin,.num,.shape,.enter');parts.forEach((e,i)=>{e.classList.add('highlight');e.style.animationDelay=i*75+'ms'});timer=setInterval(finish,prefs.reduced?200:2100)}
}
const close=live('close','round',icon('close'),'Close');
function modal(title,body){
 if(busy){clear();task.reset?.();controls();render();say(task.instruction||'',false)}
 stopVoice();$('#modal').innerHTML='<div class="spread dialogHead"><h2 id="title">'+title+'</h2>'+close+'</div>'+body;
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0
}
function topics(challenge=false){
 let html='<div class="tabs">'+live('topics','soft '+(!challenge?'active':''),'Practise')+live('challenge','soft '+(challenge?'active':''),'Challenge')+live('progress','soft','My stars')+'</div>';
 let prev='';lessons.forEach(([title,code,strand],i)=>{
 if(strand!==prev){if(prev)html+='</div>';html+='<h3>'+strand+'</h3><div class="list">';prev=strand}
 const n=per(i),done=prefs.marks[i+'-4'];
 html+=live((challenge?'hard':'lesson')+i,'lesson '+(i===prefs.id?'current':''),'<span>'+title+'</span><small>'+svg('star')+' '+(challenge?(done?'Play again':'Try it'):n+' of 5')+'</small>')
 });modal('Pick a topic',html+'</div>')
}
function progress(){
 modal('My stars', '<p>'+svg('star').replace('<svg','<svg style="display:inline-block;vertical-align:middle"')+' '+total()+' of 75 rounds complete. Each round earns one star, even with help.</p><p>'+Object.values(prefs.marks).filter(n=>n===2).length+' solved on the first try without help in at least one play.</p><p class="muted">'+(persistent?'Progress stays in this browser.':'Progress lasts only during this visit.')+'</p>'+lessons.map(([name],i)=>'<div class="spread setting">'+name+row(times(5,j=>live('jump'+(i*5+j),'',prefs.marks[i+'-'+j]?svg('star'):String(j+1),name+' round '+(j+1),'style="width:1.5em;height:2em"')) )+'</div>').join('')+'<p>Choose a round to replay it.</p>'+live('plan','soft','Learning plan'))
}
function settings(){
 modal('Settings', [['audio','Game sounds'],['read','Read questions automatically'],['reduced','Reduce motion']].map(([key,label])=>'<label class="spread setting">'+label+'<input type="checkbox" data-opt="'+key+'" '+(prefs[key]?'checked':'')+'></label>').join('')+'<p class="muted">The blue speaker reads this question on request. Speech depends on the voices available on your device.</p><h3>For grown-ups</h3><div class="tabs">'+live('plan','soft','Learning plan')+live('progress','soft','View progress')+'</div>')
}
function plan(){
 modal('Year 1 learning plan','<p>Australian Curriculum v9.0 · 15 topics · 75 rounds</p><p>Try one topic in a short sitting. Let the child explain a strategy, then try it with real objects. Repeat topics as needed. A star records completion, including guided attempts.</p><h3>How to play together</h3><ol><li>Watch Pip with <b>Show me</b>. Ask what changed.</li><li>Choose <b>My turn</b> and let the child try. Use <b>Hint</b> if needed.</li><li>Work through the next puzzles independently. Round 5 is a challenge. Confident children can go straight to it from Topics.</li><li>Ask “How do you know?” or “Can you show another way?” Try the activity below away from the screen.</li></ol><p>Suggested 5-week cycle, three topics per week. Repeat with new objects or a partner. This is supplementary practice. Discuss and observe the hands-on tasks too.</p>'+lessons.map(([t,c,s,ex],i)=> (i%3===0?'<h3>Week '+(1+i/3)+'</h3>':'')+'<p><b>'+t+'</b> · '+s+'<br>'+ex+'<br><span class="muted">AC9M1'+c+'</span></p>').join('')+'<h3>References</h3><p>Teaching approach inspired by <a target="_blank" rel="noopener" href="https://www.oup.com.au/primary/mathematics/oxford-maths">Oxford Maths</a> Student Book 1, third edition. The puzzles are original. The sequence is our own.</p><p><a target="_blank" rel="noopener" href="https://www.qcaa.qld.edu.au/downloads/aciqv9/mathematics/curriculum/ac9_maths_yr1_as_cd_alignment.pdf">Year 1 content mapping</a> from QCAA, with curriculum content by ACARA.</p>'+live('topics','soft','Choose a topic'))
}
function finish(){
 const n=per(prefs.id);
 modal(n===5?'Topic complete!':'Challenge complete!', '<div class="center" style="font-size:32px;gap:4px">'+times(5,j=>'<span style="opacity:'+(prefs.marks[prefs.id+'-'+j]?1:.18)+'">'+svg('star')+'</span>')+'</div><h3>'+lessons[prefs.id][0]+' · '+n+' of 5</h3><p>'+lessons[prefs.id][3]+'</p><div class="tabs">'+live('following','main',prefs.id===14?'Pick a topic':'Next topic')+live('replay','soft','Play again')+live('progress','soft','My stars')+'</div>')
}
document.addEventListener('change',e=>{const k=e.target.dataset.opt;if(k){prefs[k]=e.target.checked;save();refresh();stopVoice();if(k==='audio')sound([500])}});
document.addEventListener('click',e=>{
 const button=e.target.closest('button[data-a]');if(!button||button.disabled)return;
 active=true;const action=button.dataset.a,[,a,n]=action.match(/^([a-z]+)(-?\d+)?$/),i=Number(n);
 switch(a){
 case 'close':dialog.close();break;
 case 'topics':topics();break;
 case 'challenge':topics(true);break;
 case 'settings':settings();break;
 case 'progress':progress();break;
 case 'plan':plan();break;
 case 'audio':prefs.audio=!prefs.audio;stopVoice();refresh();save();sound([540]);break;
 case 'listen':read(prompt());break;
 case 'lesson':case 'hard':case 'jump':{
  dialog.close();
  if(a==='jump')start(Math.floor(i/5),i%5);
  else{const open=items(5,j=>j).find(j=>!prefs.marks[i+'-'+j]);start(i,a==='hard'?4:open??0)}break}
 case 'next':if(prefs.r===4)finish();else start(prefs.id,prefs.r+1);break;
 case 'following':if(prefs.id===14)topics();else{dialog.close();start(prefs.id+1,0)}break;
 case 'replay':prefs.runs[prefs.id]=(prefs.runs[prefs.id]||0)+1;dialog.close();start(prefs.id,0);break;
 case 'hint':help=true;say(task.hint);$('#field').querySelectorAll('.empty,.blank').forEach(b=>b.classList.add('highlight'));break;
 case 'show':demo();break;
 case 'again':case 'reset':clear();task.reset?.();marked=-1;controls();render();say(task.instruction||'',false);break;
 case 'ans':if(!won&&!busy){if(task.options[i]===task.answer)success(button);else retry(button)}break;
 case 'do':if(!won&&!busy){
  const ok=task.act?.(i);sound([ok===false?247:523]);render(i);
  if(e.detail===0)document.querySelector('[data-a="'+action+'"]:not(:disabled)')?.focus({preventScroll:true});
  if(task.auto?.()){if(task.answer())success();else retry()}
  else if(ok===false)say('Stay on the map. Try a different direction.',false);
  else if(!task.options.length&&task.answer())success();
  else if(task.instruction)say(task.instruction,false)
 }break;
 case 'check':if(!won&&!busy){if(task.answer())success();else retry(button)}break
 }
});
document.addEventListener('keydown',e=>{
 if(dialog.open||e.repeat||busy||won)return;
 if('123'.includes(e.key))document.querySelector('[data-a="ans'+(Number(e.key)-1)+'"]')?.click();
 const m={ArrowUp:-5,ArrowDown:5,ArrowLeft:-1,ArrowRight:1};
 if(prefs.id===13&&m[e.key]){e.preventDefault();document.querySelector('[data-a="do'+m[e.key]+'"]')?.click()}
});
start()
