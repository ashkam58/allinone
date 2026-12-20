"use strict";
// Quiet pentatonic keys over slowly overlapping chords. No audio runs before a gesture.
const sound=(()=>{
 const scale=[261.63,293.66,329.63,392,440,523.25,587.33,659.25];
 const chords=[
   [130.81,196,293.66,329.63], [110,164.81,261.63,392],
   [87.31,174.61,261.63,329.63], [98,196,293.66,440]
 ];
 let ctx,master,keys,bed,room,timer,bar=0,nextBar=0,lastNote=-1,speechId=0,speaking=false;
 const level=(channel,v,time=.04)=>{
   const g=channel.gain;
   g.cancelScheduledValues(ctx.currentTime);
   g.setTargetAtTime(v,ctx.currentTime,time);
 };
 function mix(){
   if(!ctx)return;
   const audible=prefs.sound&&!document.hidden;
   level(master,audible ? prefs.volume/100 : 0,audible ? .045 : .009);
   level(keys,prefs.effects ? (speaking ? .28 : 1) : 0);
   level(bed,prefs.music ? (prefs.musicLevel/35)*(speaking ? .16 : 1) : 0,speaking ? .06 : .18);
 }
 function create(){
   const ac=new AudioContext();
   master=ac.createGain();master.gain.value=0;master.connect(ac.destination);
   keys=ac.createGain();keys.connect(master);
   bed=ac.createGain();bed.gain.value=0;bed.connect(master);
   // A short, filtered reflection softens the end of a pluck without a long echo.
   room=ac.createDelay(.5);room.delayTime.value=.164;
   const filter=ac.createBiquadFilter(),tail=ac.createGain();
   filter.type='lowpass';filter.frequency.value=1180;
   tail.gain.value=.095;
   room.connect(filter).connect(tail).connect(keys);
   ctx=ac;
   mix();
 }
 function tone(hz,amp,start,attack,decay,bus,pan=0){
   const ac=ctx,env=ac.createGain(),osc=ac.createOscillator();
   const t=Math.max(start,ac.currentTime);
   const end=t+attack+decay;
   osc.frequency.value=hz;
   env.gain.setValueAtTime(0,t);
   env.gain.linearRampToValueAtTime(amp,t+attack);
   env.gain.exponentialRampToValueAtTime(amp*.01,end);
   env.gain.linearRampToValueAtTime(0,end+.055);
   osc.connect(env);
   const out=ac.createStereoPanner?ac.createStereoPanner():env;
   if(out!==env){out.pan.value=pan;env.connect(out)}
   out.connect(bus);
   if(bus===keys)out.connect(room);
   osc.start(t);osc.stop(end+.06);
 }
 function schedule(){
   if(!prefs.music||!prefs.sound||document.hidden||ctx.state!=='running')return;
   const now=ctx.currentTime;
   if(nextBar>now+.45)return;
   const t=Math.max(nextBar,now+.03);
   const chord=chords[bar%chords.length];
   chord.forEach((hz,i)=>tone(hz,[.020,.014,.011,.008][i],t+i*.13,2.2,5.9,bed,(i-1.5)*.22));
   // A pair of distant high notes on alternate bars leaves room for thinking.
   if(bar%2===0){
     tone(chord[2]*1.5,.009,t+2.65,.22,2.5,bed,-.27);
     tone(chord[3],.007,t+4.2,.26,2.25,bed,.27);
   }
   nextBar=t+5.65;bar++;
 }
 function transport(){
   const on=ctx&&prefs.music&&prefs.sound&&!document.hidden;
   if(on&&!timer){schedule();timer=setInterval(schedule,300)}
   if(!on&&timer){clearInterval(timer);timer=null}
 }
 function start(){
   if(!prefs.sound||!window.AudioContext)return;
   try{
     if(!ctx)create();
     if(ctx.state==='suspended')ctx.resume().catch(()=>{});
     transport();
   }catch{return}
 }
 function pluck(hz,volume,delay=0,pan=0,duration=1.05){
   const t=ctx.currentTime+delay;
   tone(hz,volume,t,.024,duration,keys,pan);
   tone(hz*2,volume*.135,t,.015,duration*.52,keys,pan);
   tone(hz*3,volume*.036,t,.012,duration*.29,keys,pan);
 }
 function ping(kind='tap',pitch=0){
   start();
   if(!ctx||!prefs.sound||!prefs.effects||document.hidden)return;
   if(kind==='win'){
     [0,2,3,5].forEach((n,i)=>pluck(scale[n],.079,i*.195,(i-1.5)*.11,1.65));
     return;
   }
   const gap=ctx.currentTime-lastNote;
   if(gap<.072&&kind!=='jam')return;
   lastNote=ctx.currentTime;
   if(kind==='hint'){
     pluck(scale[1],.066);pluck(scale[4],.046,.18,.12,1.3);return;
   }
   // A continuous drag should sound like a small phrase, even across many tiles.
   const amp=gap<.17 ? .058 : .095;
   if(kind==='move'||kind==='jam')pluck(scale[pitch%scale.length],amp,0,(pitch%5-2)*.07);
   else if(kind==='undo')pluck(220,.060,0,-.07,.75);
   else if(kind==='retry')pluck(196,.044,0,0,.9);
   else if(kind==='select')pluck(329.63,.057,0,0,.68);
   else pluck(293.66,.048,0,0,.62);
 }
 function quiet(){
   speechId++;
   speaking=false;
   window.speechSynthesis?.cancel();
   $$('.speaking').forEach(el=>el.classList.remove('speaking'));
   mix();
 }
 function sync(){
   if(!prefs.sound||!prefs.volume)quiet();
   if(prefs.sound)start();
   mix();transport();
 }
 function speak(text,node,words){
   quiet();
   if(!prefs.sound||!prefs.volume){notify('Turn on sound and raise the volume to hear the coach.');return}
   if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){notify('Voice playback is unavailable here.');return}
   const id=speechId;
   const utter=new SpeechSynthesisUtterance(text);
   utter.lang='en-US';utter.rate=.86;utter.volume=prefs.volume/100;
   const face=$('.coach .fox');
   // Voices that report word boundaries can point at each word as they read it.
   let current;
   if(words?.length){
     const spans=Array.from(text.matchAll(/\S+/g),match=>[match.index,match.index+match[0].length]);
     utter.onboundary=e=>{
       if(id!==speechId||e.name==='sentence')return;
       const i=spans.findIndex(([start,end])=>start<=e.charIndex&&e.charIndex<end);
       if(i<0||words[i]===current)return;
       current?.classList.remove('speaking');
       current=words[i];current?.classList.add('speaking');
     };
   }
   const end=()=>{
     if(id!==speechId)return;
     speaking=false;mix();
     current?.classList.remove('speaking');
     node?.classList.remove('speaking');face?.classList.remove('speaking');
   };
   speaking=true;mix();
   node?.classList.add('speaking');face?.classList.add('speaking');
   utter.onend=end;
   utter.onerror=()=>{end();if(id===speechId)notify('No voice is available. The instructions are on screen.')};
   window.speechSynthesis.speak(utter);
 }
 document.addEventListener('visibilitychange',()=>{mix();transport()});
 return {ping,quiet,sync,speak,start};
})();
