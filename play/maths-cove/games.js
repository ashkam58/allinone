const games=[
['Number Surf','Order numbers','8ee6ff'],['Fishy Sums','Add to 20','96efd3'],['Treasure Tens','Tens and ones','ffe095'],['Shape Splash','Shapes and sides','ceb9ff'],
['Skip Stones','Count in jumps','ffbdb0'],['Pearl Patterns','Find the repeat','b1e6ff'],['Crab Café','Share equally','ffe089'],['Coin Cove','Shop with dollars','a5efd5'],
['Swim Away','Take away','b1dbff'],['Missing Shell','Find the missing part','ffcae0'],['Map Quest','Give directions','abefd0'],['Clock Dock','Tell the time','ffe695'],
['Measure Up','Measure length','c2bdff'],['Fill the Jug','Compare capacity','8ae6fb'],['Balance Bay','Compare mass','ffcbab'],['Reef Report','Make a picture graph','a4ebcc'],
['Calendar Crew','Days and duration','ffccd9'],['Hundred Hunt','Number chart to 120','ffe59b'],['Secret Sums','Two-step stories','c8baff'],['Captain’s Test','Mixed reasoning','9ce3ff']];
const rand=(a,b)=>Math.floor(Math.random()*(b-a+1))+a,pick=a=>a[rand(0,a.length-1)],range=n=>Array.from({length:n},(_,i)=>i);
function mix(arr){let a=arr.slice();for(let i=a.length-1;i>0;i--){let j=rand(0,i);[a[i],a[j]]=[a[j],a[i]]}return a}
const pic=(s,n=50)=>'<span class="item" style="--sz:'+n+'px">'+svg(s,'-60 -54 120 108')+'</span>';
const many=(s,n,z)=>'<span class="many">'+repeat(n,()=>pic(s,z))+'</span>';
const box=s=>'<div class="object">'+s+'</div>',row=(...a)=>'<div class="row">'+a.join('')+'</div>',big=s=>'<div class="big">'+s+'</div>';
const btn=(t,a,cl='',aria='')=>'<button class="action '+cl+'" data-act="'+a+'" '+(aria?'aria-label="'+aria+'"':'')+'>'+t+'</button>';
const check=()=>btn('Check','check','yellow'),reset=()=>btn('Reset','reset','pale');
const step=(key,v,n=1,unit='')=>row(btn('−','dec'+key,'square','Take away '+n+' '+unit),big(v),btn('+','inc'+key,'square','Add '+n+' '+unit));
const numWords=n=>n<20?'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ')[n]:n<100?'zero ten twenty thirty forty fifty sixty seventy eighty ninety'.split(' ')[Math.floor(n/10)]+(n%10?'‑'+numWords(n%10):''):'one hundred'+(n>100?' and '+numWords(n-100):'');
const dots=(n,t=0,z=10)=>'<div class="frames">'+repeat(Math.ceil(z/10),k=>'<div class="frame">'+repeat(10,j=>'<i class="'+(k*10+j<n?'on':k*10+j<n+t?'extra':'')+'"></i>')+'</div>')+'</div>';
const days='Monday Tuesday Wednesday Thursday Friday Saturday Sunday'.split(' ');
function puzzle(id,d,r){
const cap=[10,20,20][d],limit=[20,65,120][d];
let q={id},v=0,x=0,y=0,sel=[],nums=[],target=0;
function define(prompt,hint,why,draw,act){return Object.assign(q,{prompt,hint,why,draw,act})}
function choose(prompt,view,target,hint,why,options,render=z=>z){
if(!options){let choices=new Set([target]);while(choices.size<4)choices.add(Math.max(0,target+rand(-4,5)));options=[...choices]}
let list=mix(options);q.answer=target;q.options=list;
return define(prompt,hint,why,()=>view+row(...list.map((n,i)=>btn(render(n),'pick'+i,'choice'))),a=>list[+a.slice(4)]===target)}
function count(prompt,view,t,hint,why,max=30,initial=0){
v=initial;q.answer=t;return define(prompt,hint,why,()=>view(v)+step('v',v)+check(),a=>{if(a==='check')return v===t;v=a==='reset'?initial:Math.max(0,Math.min(max,v+(a==='incv'?1:-1)))})}
function arrange(prompt,items,correct,render,hint,why){
let list=mix(items);q.order=correct;q.items=list;return define(prompt,hint,why,()=>row(...items.map((_,i)=>sel[i]===undefined?'<span class="slot">?</span>':btn(render(list[sel[i]]),'undo','yellow')))+row(...list.map((n,i)=>sel.includes(i)?'<span class="slot dim"></span>':btn(render(n),'put'+i,'choice')))+row(reset(),btn('Undo','undo','pale'),check()),a=>{if(a==='check')return correct.every((n,i)=>list[sel[i]]===n);if(a==='reset')sel=[];else if(a==='undo')sel.pop();else if(!sel.includes(+a.slice(3)))sel.push(+a.slice(3))})}
if(id===0){
let n=d+3,start=rand(1,limit-10),rev=d>0&&r%2===1;
nums=mix(range(11)).slice(0,n).map(i=>i+start).sort((a,b)=>rev?b-a:a-b);
return arrange('Tap from '+(rev?'biggest to smallest.':'smallest to biggest.'),nums,nums,z=>z,'Find '+(rev?'the largest':'the smallest')+' number first. Compare tens, then ones.','In order we get '+nums.join(', ')+'.')}
if(id===1||id===9||id===8){
let total=rand(d?11:5,cap),a=rand(2,total-2),b=total-a;
if(id===8){let gone=0;q.answer=b;return define(total+' fish. Tap '+a+' to swim away. How many stay?','Tap one fish at a time. Count the fish still swimming.',total+' − '+a+' = '+b+'. There are '+b+' fish left.',()=>'<div class="school">'+repeat(total,i=>btn(pic(fish(i%2?aqua:gold),52),'f'+i,sel.includes(i)?'gone':'swimmer','Fish '+(i+1)))+'</div>'+big(total+' − '+sel.length+' = ?')+step('v',v)+row(reset(),check()),ac=>{if(ac==='check')return sel.length===a&&v===b;if(ac==='reset'){sel=[];v=0}else if(ac[0]==='f'){let k=+ac.slice(1);sel=sel.includes(k)?sel.filter(i=>i!==k):sel.concat(k)}else v=Math.max(0,Math.min(total,v+(ac==='incv'?1:-1)))})}
let missing=id===9||d===2&&r%2===1;
if(missing)return count('How many more make '+total+'?',z=>dots(a,z,cap)+big(a+' + '+z+' = '+(a+z)),b,'Start at '+a+'. Add green dots until you reach '+total+'.',a+' + '+b+' = '+total+'. So '+total+' − '+a+' = '+b+'.',cap-a);
let seen=0; q.answer=total;
return define('How many fish altogether?','Tap the yellow fish to count on from '+a+'.',a+' + '+b+' = '+total+'. '+(total>10?'That is 10 and '+(total-10)+'.':'Together they make '+total+'.'),()=>row(box(many(fish(aqua),a,37)),big('+'),box('<div class="school">'+repeat(b,i=>btn(pic(fish(gold),39),'fish'+i,sel.includes(i)?'counted':'swimmer','Count yellow fish '+(i+1)))+'</div>'))+dots(a,sel.length,cap)+step('v',v)+check(),ac=>{if(ac==='check')return v===total;if(ac.startsWith('fish')){let i=+ac.slice(4);sel=sel.includes(i)?sel.filter(j=>j!==i):sel.concat(i)}else v=Math.max(0,Math.min(cap,v+(ac==='incv'?1:-1)))})}
if(id===2){
let t=rand(1,[2,8,11][d]),o=rand(0,9),n=t*10+o,trade=d===2&&r%2===1;
q.answer=[t-Number(trade),o+10*Number(trade)];
return define('Build '+n+(trade?' using '+(t-1)+' tens.':' with fewer than 10 ones.'),'A full gold bar is 10. '+(trade?'Swap one bar for 10 single coins.':'Build the tens first.'),n+' = '+q.answer[0]+' tens and '+q.answer[1]+' ones.',()=>row(box('<b>Tens</b><div class="bars">'+repeat(x,()=>'<i></i>')+'</div>'+step('x',x,10,'in tens')),box('<b>Ones</b><div class="bars">'+many(coin,y,25)+'</div>'+step('y',y,1,'one')))+big(x*10+' + '+y+' = '+(x*10+y))+row(reset(),check()),ac=>{if(ac==='check')return x===q.answer[0]&&y===q.answer[1];let by=ac.startsWith('inc')?1:-1;if(ac==='reset')x=y=0;else if(ac.endsWith('x'))x=Math.min(12,Math.max(x+by,0));else y=Math.max(0,Math.min(19,y+by))})}
if(id===3){
let names=['circle','triangle','square','pentagon','hexagon','rectangle'],sides=[0,3,4,5,6,4],k=pick(d?[0,1,2,3,4,5]:[0,1,2,5]),n=sides[k];
if(r%3===0)return choose('Which is a '+names[k]+'?',big(names[k]),k,['Look for a round edge.','Count three corners.','Four equal sides and square corners.','Look for five sides.','Look for six sides.','Look for four square corners.'][k],'A '+names[k]+' has '+n+' straight sides.',[k,...mix(range(6).filter(i=>i!==k&&!(n===4&&sides[i]===4))).slice(0,3)],z=>pic(group(0,0,1,shapes[z],d===2?29:0),75));
if(d===2&&r%3===2){let j=rand(1,5);return choose('How many corners in all?',row(pic(shapes[k],105),pic(shapes[j],105)),n+sides[j],'Count each shape separately, then add.',n+' + '+sides[j]+' = '+(n+sides[j])+' corners.')}
return choose('How many '+(r%2?'straight sides':'corners')+'?',pic(group(0,0,1.18,shapes[k],rand(-30,30)),155),n,'Start at the top. Trace all the way round.','A '+names[k]+' has '+n+' straight sides and '+n+' corners.')}
if(id===4){
let jump=pick(d?[2,5,10]:[2,5]),reverse=d===2&&r%2===0,a=rand(0,Math.floor((d?120:40)/jump)-5)*jump,missing=d?rand(1,4):4;
nums=range(5).map(i=>a+(reverse?4-i:i)*jump);let z=nums[missing];
return choose('Which number is missing?',row(...nums.map((n,i)=>'<span class="stone">'+(i===missing?'?':n)+'</span>')),z,'Count '+(reverse?'back':'on')+' in jumps of '+jump+'.',nums.join(', ')+'. Each jump is '+jump+'.',[z,z+1,z+jump,z===0?z+3*jump:z-jump])}
if(id===5){
let items=[gem,shell,coin],unit=mix(range(3)).slice(0,d?3:2);if(d===2)unit.splice(1,0,unit[0]);else if(d===1&&r%2)unit[1]=unit[0];let start=rand(0,unit.length-1),need=range(unit.length).map(i=>unit[(start+i)%unit.length]),names=['diamond','shell','coin'];q.answer=need;
return define('Finish the next '+unit.length+' beads.','Look for the smallest group that repeats. Start at the first bead.','The repeating group is '+unit.map(i=>names[i]).join(', ')+'.',()=>row(...range(unit.length*2+start).map(i=>pic(items[unit[i%unit.length]],43)))+row(...unit.map((_,i)=>'<span class="slot">'+(sel[i]===undefined?'?':pic(items[sel[i]],46))+'</span>'))+row(...items.map((s,i)=>btn(pic(s,53),'b'+i,'choice',names[i])))+row(btn('Undo','undo','pale'),check()),ac=>{if(ac==='check')return need.every((z,i)=>z===sel[i]);if(ac==='undo')sel.pop();else if(sel.length<need.length)sel.push(+ac[1])})}
if(id===6){
let crabs=rand(2,2+d),each=rand(2,4+d),n=crabs*each;sel=range(crabs).map(()=>0);q.answer=[crabs,each];
return define('Share '+n+' coins equally. Tap each crab.','Give each crab one coin, then go round again.',crabs+' equal groups of '+each+' make '+n+'.',()=>big((n-sel.reduce((s,i)=>s+i,0))+' coins left')+row(...sel.map((k,i)=>btn(pic(group(0,12,.48,crab()),83)+'<br>'+k+many(coin,k,22),'c'+i,'plate','Crab '+(i+1)+', '+k+' coins')))+row(reset(),check()),ac=>{if(ac==='check')return sel.every(z=>z===each);if(ac==='reset')sel.fill(0);else if(sel.reduce((s,i)=>s+i,0)<n)sel[+ac[1]]++})}
if(id===7){
let a=rand(2,8),b=d?rand(2,9):0,n=a+b,t=d===2?20-n:n; q.answer=t;
return define(d===2?'Pay $20. Build your change.':'Pay the exact total.',d===2?'Count up from $'+n+' to $20.':'Start with the largest note you can use.',(b?'$'+a+' + $'+b+' = $'+n+'. ':'')+(d===2?'$20 − $'+n+' = $'+t+'.':'You pay $'+n+'.'),()=>row(box(pic(shell,75)+'$'+a),b?box(pic(gem,75)+'$'+b):'')+row(...[1,2,5,10].map(n=>btn('$'+n,'m'+n,n<5?'coin':'note')))+big('$'+sel.reduce((a,b)=>a+b,0))+row(btn('Undo','undo','pale'),reset(),check()),ac=>{if(ac==='check')return sel.reduce((a,b)=>a+b,0)===t;if(ac==='reset')sel=[];else if(ac==='undo')sel.pop();else if(sel.length<25)sel.push(+ac.slice(1))})}
if(id===10){
let n=d+3,start=rand(0,n*n-1),end=pick(range(n*n).filter(i=>i!==start&&i%n!==start%n&&Math.floor(i/n)!==Math.floor(start/n))),dist=Math.abs(end%n-start%n)+Math.abs(Math.floor(end/n)-Math.floor(start/n));sel=[start];q.answer=[start,end,n];
return define('Sail to the treasure'+(d===2?' in '+dist+' moves.':'.'),'Move '+Math.abs(end%n-start%n)+' squares '+(start%n>end%n?'left':'right')+', then move '+(start>end?'up.':'down.'),'The shortest trip takes '+dist+' moves.',()=>'<div class="map" style="--n:'+n+'">'+repeat(n*n,i=>'<span class="'+(sel.includes(i)?'visited':'')+'">'+(i===sel.at(-1)?pic(group(0,9,.47,crab()),44):i===end?pic(chest,42):'')+'</span>')+'</div>'+row(...['Left','Up','Down','Right'].map((z,i)=>btn(z,'move'+i,'move')))+row(btn('Undo','undo','pale'),reset(),btn('Check ('+(sel.length-1)+')','check','yellow')),ac=>{let j=sel.at(-1);if(ac==='check')return j===end&&(d<2||sel.length-1===dist);if(ac==='reset')sel=[start];else if(ac==='undo'){if(sel.length>1)sel.pop()}else{let k=+ac.at(-1),next=j+[-1,-n,n,1][k];if(next>=0&&next<n*n&&!(k===0&&j%n===0||k===3&&j%n===n-1))sel.push(next)}})}
if(id===11){
let h=rand(1,12),m=pick(d?[0,30]:[0]),ahead=d===2?rand(1,4):0,fmt=(h,m)=>((h+11)%12+1)+':'+(m?'30':'00'),t=fmt(h+ahead,m);
let face=clock(h,m)+repeat(12,i=>label(29*Math.sin(i*Math.PI/6),-29*Math.cos(i*Math.PI/6)+3,i||12,8));
return choose(ahead?'What time is it '+ahead+' hour'+(ahead===1?'':'s')+' later?':'What time is it?',pic(face,219),t,'The long hand shows minutes. The short hand shows hours.', 'It shows '+fmt(h,m)+(ahead?'. Count forward '+ahead+' hour'+(ahead===1?'':'s')+' to '+t:'')+'.',[t,fmt(h+ahead+1,m),fmt(h+ahead,30-m),fmt(h+ahead-1,m)])}
if(id===12){
let n=rand(3,6+d*2),offset=d===2?rand(1,2):0;q.answer=n;
return define('Lay tiles to match the rope.','Start at the left end. Each tile is one unit long.',n+' tiles fit end to end. The rope is '+n+' units long.',()=>'<div class="ruler" style="--offset:'+offset+';--len:'+n+'"><div></div>'+repeat(12,i=>'<i class="'+(i>=offset&&i<offset+v?'laid':'')+'"></i>')+'</div>'+step('v',v,1,'tile')+check(),a=>{if(a==='check')return v===n;v=Math.max(0,Math.min(12-offset,v+(a==='incv'?1:-1)))})}
if(id===13){
let n=rand(3,8),a=rand(1,n-1),t=d===2?8-n:n;
return count(d===2?'Fill B with the space left in A.':'Fill B to match A.',z=>row(box(pic(jug(n),119)+'A'),box(pic(jug(z),119)+'B')),t,'Each line is one cup. A full jug holds 8 cups.',d===2?n+' + '+t+' = 8 cups.':'Both jugs hold '+n+' cups of water.',8,d===1?a:0)}
if(id===14){
let a=rand(1,4),mass=rand(1,d+2),n=a*mass;q.answer=n;
return define('Balance the gems with coins.','The lower side is heavier. One gem weighs '+mass+' coin'+(mass===1?'':'s')+'.',a+' groups of '+mass+' weigh the same as '+n+' coins.',()=>'<div class="scale" style="--tilt:'+Math.max(-10,Math.min(10,(v-n)*3))+'deg">'+box(many(gem,a,39))+box(many(coin,v,30))+'</div><div class="base"></div>'+step('v',v,1,'coin')+check(),ac=>{if(ac==='check')return v===n;v=Math.min(18,Math.max(0,v+(ac==='incv'?1:-1)))})}
if(id===15){
let items=[gem,shell,fish(gold)],values=mix(range(5).map(i=>i+1)).slice(0,d?3:2),names=['gems','shells','fish'],arr=mix(values.flatMap((k,i)=>range(k).map(()=>i)));sel=values.map(()=>0);q.answer=values;
return define('Tap each row to graph what you see.','Count one kind at a time. Tap a full row to clear it.','Most '+names[values.indexOf(Math.max(...values))]+'. '+values.map((z,i)=>z+' '+names[i]).join(', ')+'.',()=>row(...arr.map(i=>pic(items[i],41)))+'<div class="graph">'+sel.map((z,i)=>btn(pic(items[i],42)+repeat(5,j=>'<i class="'+(j<z?'filled':'')+'"></i>')+z,'g'+i,'graphrow',names[i]+', '+z)).join('')+'</div>'+row(reset(),check()),ac=>{if(ac==='check')return sel.every((z,i)=>z===values[i]);if(ac==='reset')sel.fill(0);else sel[+ac[1]]=(sel[+ac[1]]+1)%6})}
if(id===16){
if(r%3===2){let a=pick([['day','week','month','year'],['hour','day','week','month']]);return arrange('Shortest to longest.',a,a,z=>'<small>'+z+'</small>','Think of how many days fit in each one.',a.join(', ')+'.')}
let i=rand(0,6),n=rand(1,[1,4,13][d]),k=(i+n)%7;
return choose('What day is '+n+' day'+(n===1?'':'s')+' later?',big(days[i]),days[k],'Move one day at a time. Sunday leads back to Monday.',days[i]+' plus '+n+' day'+(n===1?'':'s')+' takes us to '+days[k]+'.',[days[k],...mix(days.filter(z=>z!==days[k])).slice(0,3)])}
if(id===17){
let start=pick(d===0?[1]:d===1?[1,21,41,61]:[61,81,101]),t=rand(start,start+19);q.answer=t;
return define('Find '+numWords(t)+'.','Each step right adds 1. The number below is 10 more.',numWords(t)+' is written '+t+'.',()=>'<div class="chart">'+repeat(20,i=>btn(i+start,'n'+(i+start),'cell'))+'</div>',a=>+a.slice(1)===t)}
if(id===18){
let a=rand(4,d?10:6),b=rand(2,d?9:4),c=rand(1,a-1),t=a+b-c;
return choose('Pip has '+a+' shells, finds '+b+', then gives away '+c+'. How many now?',row(box(many(shell,a,31)),big('+'),box(many(shell,b,31)),big('− '+c)),t,'First find out how many Pip has before giving any away.',a+' + '+b+' = '+(a+b)+'. Then '+(a+b)+' − '+c+' = '+t+'.')}
let k=rand(1,5+d),a=rand(1,3),t=2*k+a;
return choose('Two bags hold '+k+' coins each. Add '+a+' loose. How many?',row(box(many(coin,k,33)),box(many(coin,k,33)),big('+'),many(coin,a,34)),t,'Double the coins in one bag. Then count the loose ones.',k+' + '+k+' + '+a+' = '+t+'.')}
