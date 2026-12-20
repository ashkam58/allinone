'use strict';
const lessons=[
['Make 10','N04','Number','Find different pairs that make ten. Hide some of ten buttons. How many are under your hand?'],
['Number trail','N01','Number','Read numbers to 120 and place them in order. Make a number line with paper cards. Where does 109 belong?'],
['Tens and ones','N02','Number','Split a number into parts. Bundle sticks in tens, then open a bundle. What stayed the same?'],
['Count groups','N03','Number','Count equal groups of 2, 5 or 10. Group 120 small objects in tens. How many groups are there?'],
['Plus and minus','N04','Number','Join and separate quantities to 20. Show how to make ten first when adding 8 and 5.'],
['Market day','N05','Number','Act out purchases in whole Australian dollars. Draw a story in which you get $3 change.'],
['Fair shares','N06','Number','Share equally and make equal groups. Share 12 counters two ways. How many are in each group?'],
['Skip along','A01','Algebra','Count in jumps of 2, 5 and 10. Invent a jumping pattern. Can someone work out the rule?'],
['Pattern party','A02','Algebra','Spot and repeat the smallest unit. Invent a clap and tap pattern and ask someone to copy it.'],
['Compare it','M01','Measurement','Compare length, mass, capacity and duration. Order three containers by filling them with the same cup. Explain your order.'],
['Measure it','M02','Measurement','Line up equal units without gaps or overlaps. Measure a book in blocks and then in paper clips. Why do the numbers differ?'],
['Time trek','M03','Measurement','Put events in order. Talk about hours, days, weeks, months and years. Which activities last about an hour?'],
['Shape hunt','SP01','Space','Sort shapes by their features. Make shapes with sticks and find matching faces on objects at home.'],
['Give directions','SP02','Space','Follow steps on a map. Give a partner instructions to walk between two objects. Can they come back another way?'],
['Fruit survey','ST01 · AC9M1ST02','Statistics','Record one symbol per fruit and compare groups. Ask five people about their favourite fruit. Draw one mark for each vote.']
];
const times=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const svg=(id,cls='')=>'<svg class="'+cls+'" aria-hidden="true"><use href="#'+id+'"/></svg>';
const ap=(green=false)=>'<svg aria-hidden="true" style="--skin:url(#'+(green?'lime':'red')+')"><use href="#apple"/></svg>';
const row=(x,c='')=>'<div class="line '+c+'">'+x+'</div>';
const stack=x=>'<div class="stack">'+x+'</div>';
const num=(x,c='')=>'<div class="num '+c+'">'+x+'</div>';
const cap=x=>'<div class="smalltext">'+x+'</div>';
const live=(act,cls,body,title='',attrs='')=>'<button data-a="'+act+'" class="'+cls+'" '+(title?'aria-label="'+title+'"':'')+' '+attrs+'>'+body+'</button>';
const lag=i=>'style="--d:'+i*55+'ms"';
const motion=(x,i)=>'<div class="enter" '+lag(i)+'>'+x+'</div>';
const items=(n,f)=>Array.from({length:n},(_,i)=>f(i));
function shuffled(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function options(v,other=[]){return shuffled([...new Set([v,...other,v+1,v>1?v-1:v+2,v+2])].slice(0,3))}
function shape(id){
 const path=['<circle cx="24" cy="24" r="20" fill="#f36953"/>','<path d="M24 3 46 43H2Z" fill="#42bc89"/>','<rect x="5" y="5" width="38" height="38" fill="#498af0"/>','<path d="M24 1 47 19 38 46H10L1 19Z" fill="#b270ee"/>','<rect x="1" y="10" width="46" height="28" fill="#ffad26"/>','<path d="M2 44 11 3 46 33Z" fill="#42bc89"/>'][id];
 return '<svg class="shape" role="img" aria-label="'+['circle','triangle','square','pentagon','rectangle','triangle'][id]+'" viewBox="0 0 48 48">'+path+'</svg>'
}
function build(id,r,run=0){
 const pick=a=>a[r], vary=(run%3), final=r===4;
 const quiz=(q,answer,hint,why,view,other=[],extras={})=>({q,answer,hint,why,view,options:options(answer,other),...extras});
 const direct=(q,hint,why,view,act,answer,extras={})=>({q,hint,why,view,act,answer,options:[],...extras});
 const stringSeq=(arr,reveal=0)=>row(arr.map((v,i)=>motion(num(v,i<reveal?'selected':v==='?'?'blank':''),i)).join(''));
 if(id===0){
  const n=[7,5,8,4,6,9,3,2][(r+run*3)%8],missing=10-n;
  let added=new Set();
  const view=()=>'<div class="frame" aria-label="Ten spaces, '+n+' red apples">'+times(10,i=>i<n?'<div class="slot" aria-label="Red apple">'+(added.size?ap().replace('<svg','<svg class="steady"'):ap().replace('<svg','<svg '+lag(i)))+'</div>':live('do'+i,'slot '+(added.has(i)?'filled':'empty'),added.has(i)?ap(true)+'<strong>'+([...added].indexOf(i)+1)+'</strong>':'',added.has(i)?'Remove green apple':'Add an apple'))+'</div>';
  return quiz(final?'10 apples. How many are hidden?':'How many more to make 10?',missing,'Tap each empty space. Count just the green apples you add.',n+' red and '+missing+' green make 10.',view,[],{
    act:i=>{if(i>=n)added.has(i)?added.delete(i):added.add(i)},
    steps:items(missing,i=>n+i),reset:()=>added.clear(),finish:()=>{for(let i=n;i<10;i++)added.add(i)},
    spoken:n+' red apples are showing.', demo:'Start at '+n+'. Count on to ten, one apple at a time.'
  })
 }
 if(id===1){
  const cards=pick([[9,12,15],[16,60,61],[39,40,49,50],[88,98,99,100],[102,109,119,120]]).map((v,i)=>v-(vary&&i===0?vary:0));
  const goal=final?cards.toReversed():cards, pool=shuffled(cards);if(pool.join()===goal.join())pool.reverse();
  const dir=final?'largest':'smallest';
  return sequence('Start with the '+dir+'.',goal,pool,'Compare hundreds, then tens, then ones. Tap the '+dir+' number left.',goal.join(', ')+' go in '+(final?'decreasing':'increasing')+' order.',false,true)
 }
 if(id===2){
  const n=pick([23,41,56,70,84])+vary, tens=Math.floor(n/10)-(final?1:0),ones=n-10*tens;
  const ask=r===1||final?ones:r===3?tens:n;
  const view=t=>stack(row(times(tens,i=>motion('<div style="display:grid;gap:.14cqw">'+times(10,()=>'<div class="unit" style="width:2.4cqw;height:2.25cqw;border-radius:.3cqw;box-shadow:none"></div>')+'</div>',i))+
   '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:.5cqw">'+times(ones,i=>motion('<div class="unit gold" style="width:3.4cqw;height:3.4cqw"></div>',tens+i))+'</div>')+cap((r===3&&!t?'?':tens)+' tens and '+((r===1||final)&&!t?'?':ones)+' ones'));
  return quiz(final?n+' is '+tens+' tens and how many ones?':r===1?'How many ones are left?':r===3?'How many groups of 10?':'What number do the blocks make?',ask,'Each blue tower is ten. Each yellow block is one.',tens+' tens + '+ones+' ones = '+n+'.',()=>view(false),final?[ones-10,ones+10]:[],{show:()=>view(true),spoken:tens+' blue towers and '+ones+' single blocks.'})
 }
 if(id===3){
  const size=pick([2,5,10,5,10]),groups=pick([4,5,6,9,12])-(r===4?0:vary),total=size*groups;
  let count=0;
  const view=()=>stack('<div style="display:grid;grid-template-columns:repeat('+Math.min(6,Math.ceil(groups/2))+',1fr);gap:1.4cqw">'+times(groups,i=>live('do'+i,'group '+(i<count?'selected':''),'<div style="display:grid;grid-template-columns:repeat('+Math.min(5,size)+',1fr);gap:.18cqw">'+times(size,()=>'<div class="unit gold" style="width:2.1cqw;height:2.2cqw;border:0;box-shadow:none"></div>')+'</div>','Group '+(i+1)+' of '+size))+'</div>'+cap(count?count+' groups of '+size+' = '+count*size:'Each group has '+size+'.'));
  return quiz('How many blocks altogether?',total,'Tap the groups in order. Count by '+size+'s.',groups+' groups of '+size+' make '+total+'.',view,[total-size,total+size],{act:i=>count=i+1,steps:items(groups,i=>i),reset:()=>count=0,spoken:groups+' groups of '+size+'.'})
 }
 if(id===4){
  const a=pick([5,9,8,15,17])+vary,b=pick([4,3,6,7,9]),sub=r===1||r>=3,ans=sub?a-b:a+b;
  let moved=0;
  const view=()=>stack(row('<span class="big">'+(final?a+' − ? = '+ans:a+(sub?' − ':' + ')+b+' = ?')+'</span>')+'<div class="units">'+times(sub?a:ans,i=>sub?live('do'+i,'unit '+(i>=a-moved?'crossed':''),'','Take away one block'):motion('<div class="unit '+(i>=a?'gold':'')+'"></div>',i))+'</div>'+(sub?cap('Tap to take away one at a time.'):cap('The first row holds ten.')));
  return quiz(final?'How many went away?':sub?'How many are left?':'How many altogether?',final?b:ans,sub?'Take away one at a time. Count what is left.':ans<=10?'Count the blue blocks. Count on with the yellow ones.':'Fill a row of ten, then count the rest.',a+(sub?' − ':' + ')+b+' = '+ans+'.'+(!sub&&ans>10?' That’s 10 and '+(ans-10)+'.':''),view,[],{act:()=>moved=sub?(moved+1)%(a+1):0,steps:sub?items(b,()=>0):null,reset:()=>moved=0,finish:()=>moved=b,spoken:final?a+' take away what equals '+ans:a+(sub?' take away ':' plus ')+b})
 }
 if(id===5){
  const a=pick([3,5,10,12,15])+vary,b=pick([2,3,4,7,6]),sub=r>=2,ans=sub?a-b:a+b;
  let taken=0;
  const coins=(n,first=false)=>'<div style="display:grid;grid-template-columns:repeat('+Math.min(5,n)+',1fr);gap:.35cqw">'+times(n,i=>'<div class="coin '+(taken?(first&&sub&&i>=a-taken?'crossed':!first&&i<taken?'selected':''):'enter')+'" style="width:5.2cqw;height:5.2cqw;font-size:2.4cqw;--d:'+i*55+'ms">$1</div>')+'</div>';
  return quiz(final?'You paid $'+a+'. Change is $'+b+'. What was the price?':sub?'You pay $'+a+' for a $'+b+' hat. Change?':'Buy both. How much in all?', '$'+ans,sub?'Count back from the amount paid. Take away one dollar at a time.':'Count all the dollar coins together.', '$'+a+(sub?' − ':' + ')+'$'+b+' = $'+ans+'.',()=>row(stack(cap(sub?'Paid $'+a:'Hat $'+a)+coins(a,true))+'<span class="big">'+(sub?'−':'+')+'</span>'+stack(cap((final?'Change':sub?'Hat':'Map')+' $'+b)+coins(b))),['$'+(ans+2),'$'+(ans-1)],{steps:items(b,i=>i),act:i=>taken=i+1,reset:()=>taken=0,finish:()=>taken=b,demo:sub?'Watch one paid dollar fade for each dollar we take away.':'Start at '+a+'. Count on one coin at a time.',spoken:sub?'':'A hat costs '+a+' dollars. A map costs '+b+' dollars.'})
 }
 if(id===6){
  const plates=pick([2,3,2,4,3]),each=pick([3,3,5,3,6])+(vary===1?-1:0),n=plates*each;
  let shares=items(plates,()=>0),left=()=>n-shares.reduce((a,b)=>a+b,0);
  const view=()=>stack(cap(left()+' left to share')+row(times(left(),()=>'<span style="font-size:2.2cqw">'+ap()+'</span>'))+row(shares.map((v,i)=>stack(live('do'+i,'plate',times(v,()=>ap(true)),'Plate '+(i+1)+', '+v+' apples')+cap(v))).join('')));
  return direct('Share '+n+' apples equally.', 'Tap each plate once. Keep going in turns.',n+' shared by '+plates+' gives '+each+' each.',view,i=>{if(left()&&shares[i]<each)shares[i]++;else if(shares[i])shares[i]--},()=>shares.every(v=>v===each),{steps:items(n,i=>i%plates),reset:()=>shares.fill(0),demo:'One for each plate. Repeat until all plates have the same number.',instruction:'Tap the plates to share.',spoken:plates+' plates.'})
 }
 if(id===7){
  const jump=pick([2,5,10,5,10]),start=pick([2,10,30,45,120])+(final?0:vary*jump),step=final?-jump:jump;
  let jumps=0;const a=items(5,i=>start+step*i),hidden=pick([3,4,2,1,2]);
  return quiz(final?'Which number is missing?':'Fill the gap in the jumps.',a[hidden],'Look at two neighbours. How big is one jump?', 'Jump '+(final?'back ':'forward ')+jump+' each time.',()=>stringSeq(a.map((v,i)=>i===hidden&&i>=jumps?'?':v),jumps),[a[hidden]-1,a[hidden]+jump+1],{act:i=>jumps=i+1,steps:items(5,i=>i),reset:()=>jumps=0,finish:()=>jumps=5,show:()=>stringSeq(a,5),spoken:a.map((v,i)=>i===hidden?'blank':v).join(', ')})
 }
 if(id===8){
  const unit=pick([[0,1],[2,2,1],[0,1,2],[2,1,1],[0,2,0,1]]).map(i=>(i+vary)%3);
  return sequence(final?'Copy the shortest repeating part.':'Make the next repeat.',unit,[0,1,2],'Say the shape names. Find the part that starts again.','The repeat is '+unit.map(i=>['circle','triangle','square'][i]).join(', ')+'.',true,false)
 }
 if(id===9){
  const values=shuffled([2,4,6]),idx=values.indexOf(pick([6,2,6,2,4])),ids=['A','B','C'];
  
  const unit=pick(['blocks','blocks','cups','hours','cups']);
  return quiz(pick(['Which line is longest?','Which load is lightest?','Which jug holds the most?','Which walk takes the least time?','Which jug holds the middle amount?']),ids[idx],pick(['Start at the same edge. Compare the ends.','Each block weighs the same. Find the fewest blocks.','Each jug is filled with equal cups of water.','Fewer hours means a shorter walk.','Find the smallest and largest first.']),ids[idx]+' is the one with '+values[idx]+' '+unit+'.',()=>stack(times(3,i=>row('<b>'+ids[i]+'</b><div style="width:45cqw;display:flex;gap:.2cqw">'+times(values[i],j=>motion(r===2||final?'<div style="width:6cqw;height:6cqw;background:#45c5ed;clip-path:polygon(0 0,100% 0,84% 100%,16% 100%)"></div>':'<div class="unit '+(r===1?'gold':'')+'"></div>',j))+'</div>'+cap(values[i]+' '+unit)))),ids,{spoken:values.map((v,i)=>ids[i]+', '+v+' '+unit).join('. ')})
 }
 if(id===10){
  const n=pick([4,6,5,7,8])+(vary===1?1:0);let count=final?2:0;
  return quiz(final?'Two blocks are down. How many more?':'How many blocks long is it?',final?n-2:n,'Tap the spaces to line up equal blocks. Leave no gaps.',n+' blocks fit end to end.'+(final?' Two plus '+(n-2)+' makes '+n+'.':''),()=>stack('<div class="pencil" style="width:'+n*7.8+'cqw"></div><div class="ruler">'+times(n,i=>live('do'+i,'unit '+(i<Math.max(count,final?2:0)?'gold':'blank'),i<count?i+1:'','Place blocks through space '+(i+1)))+'</div>'),[],{act:i=>count=i+1,reset:()=>count=final?2:0,steps:items(n-(final?2:0),i=>i+(final?2:0)),finish:()=>count=n})
 }
 if(id===11){
  const [q,parts,correct,others,hint,why]=pick([
   ['Which comes after Tuesday?',['Mon','Tue','?'],'Wednesday',['Friday','Sunday'],'Say the days in order.','Monday, Tuesday, Wednesday.'],
   ['Which takes the longest?',['hour','day','week'],'A week',['An hour','A day'],'There are many hours in a day and many days in a week.','A week lasts seven days.'],
   ['Which month is missing?',['May','?','July'],'June',['April','August'],'Count the months from January.','June comes between May and July.'],
   ['How many months in one year?',['3','3','3','3'],'12',['10','9'],'Count four groups of three months.','Four groups of three months make a year.'],
   ['It is Friday. What day is it in 3 days?',['Fri','?','?','?'],'Monday',['Sunday','Tuesday'],'Tomorrow is the first day. Keep counting.','Saturday is one, Sunday two, Monday three.']
  ]);
  return quiz(q,correct,hint,why,()=>stringSeq(parts),others,{spoken:r===2?'May, blank, July.':'',show:()=>stringSeq(pick([['Mon','Tue','Wed'],['1 week','7 days'],['May','June','July'],['3','6','9','12'],['Fri','Sat','Sun','Mon']]),5)})
 }
 if(id===12){
  const shapes=pick([[2,0,1],[0,1,2],[4,1,3],[2,4,0],[1,2,5]]),correct=pick([2,0,2,2,1]);
  const prompt=pick(['Which has three straight sides?','Which has no corners?','Which has five corners?','Which does not have four sides?','Which is not a triangle?']);
  const why=pick(['A triangle has three straight sides.','A circle has a curved edge.','A pentagon has five corners.','Both the square and the long rectangle have four sides.','Turning a triangle does not change its three sides.']);
  return quiz(prompt,'ABC'[correct],'Trace around each shape. Count the corners.',why,()=>row(shapes.map((s,i)=>stack('<div style="padding:3cqw;border-radius:3cqw" class="'+(marked===i?'selected':'')+'">'+shape(s).replace('class="shape"','style="width:15cqw;height:15cqw"')+'</div>'+'ABC'[i])).join('')),['A','B','C'],{finish:()=>marked=correct,spoken:shapes.map((v,i)=>'ABC'[i]+' is a '+['circle','triangle','square','pentagon','rectangle','triangle'][v]).join('. ')})
 }
 if(id===13){
  const start=pick([5,4,12,10,14]),moves=pick([[1,1],[-1,5,5],[-5,-5,1,1],[1,-5,1,-5,1],[-1,-5,-1,-5,-1,-1]]),goal=start+moves.reduce((a,b)=>a+b,0);
  const names={'-5':'Up','5':'Down','1':'Right','-1':'Left'},arrows={'-5':'↑','5':'↓','1':'→','-1':'←'};
  let pos=start,trail=[];
  const view=()=>stack('<div class="grid">'+times(15,i=>'<div class="gridCell '+(trail.includes(i)?'selected':'')+'">'+(pos===i?ap():i===goal?svg('star'):'')+'</div>')+'</div>'+cap(r<3?moves.map((v,i)=>i<trail.length?'✓':names[v]).join(' · '):'Moves left '+(moves.length-trail.length)));
  const controls=['-1','-5','5','1'].map(k=>live('do'+k,'pick',arrows[k],names[k])).join('');
  return direct('Move the apple to the star.',r<3?'Follow each direction from left to right.':'Move towards the star. Each step must get you closer.',moves.length+' moves to reach the star!',view,i=>{if(trail.length===moves.length||pos+i<0||pos+i>14||Math.abs(i)===1&&Math.floor(pos/5)!==Math.floor((pos+i)/5))return false;trail.push(pos);pos+=i;return true},()=>pos===goal&&trail.length===moves.length&&(r>=3||trail.every((p,i)=>p+moves[i]===(trail[i+1]??pos))),{steps:moves,reset:()=>{pos=start;trail=[]},controls,auto:()=>trail.length===moves.length,demo:moves.map(v=>names[v]).join(', '),instruction:'Use the direction buttons.',spoken:r<3?moves.map(v=>names[v]).join(', '):moves.length+' moves.'})
 }
 const red=pick([3,2,4,5,3])+vary%2,green=pick([2,4,3,2,6]);
 let a=0,b=0;
 const fruits=shuffled([...items(red,()=>false),...items(green,()=>true)]);
 const graph=(x,y)=>'<div class="stack graph">'+(row('Red<div class="bin">'+times(x,()=>ap())+'</div>')+row('Green<div class="bin">'+times(y,()=>ap(true))+'</div>'))+'</div>';
 if(r<2)return direct('Record each apple once.','Count each colour. Tap its name once per apple.','You recorded '+red+' red and '+green+' green apples.',()=>stack(row(fruits.map((v,i)=>'<div style="font-size:4.4cqw" class="'+(fruits.slice(0,i+1).filter(z=>z===v).length<=(v?b:a)?'crossed':'')+'">'+ap(v)+'</div>').join(''))+graph(a,b)),i=>{if(i===0)a=(a+1)%(red+2);else b=(b+1)%(green+2)},()=>a===red&&b===green,{controls:live('do0','pick','Red')+live('do1','pick','Green')+live('check','main','Check'),steps:fruits.map(Number),reset:()=>{a=b=0},demo:'Make one mark for every apple.',instruction:'Tap a colour for each apple.'});
 const more=red>green?'Red':'Green';
 return quiz(r===2?'Which colour has more?':r===3?'How many more red than green?':'How many red to make a tie?',r===2?more:Math.abs(red-green),'Match one red apple to one green apple. Look for extras.',red+' red and '+green+' green. '+more+' has '+Math.abs(red-green)+' more.',()=>graph(red,green),r===2?['Green','Equal']:[],{spoken:red+' red apples and '+green+' green apples.'})
}
let marked=-1;
function sequence(q,goal,pool,hint,why,shapes,unique){
 let chosen=[];
 const display=i=>shapes?shape(i):i;
 const view=()=>stack((shapes?row([...goal,...goal].map(i=>display(i)).join('')):'')+row(goal.map((_,i)=>num(i>=chosen.length?'?':display(chosen[i]),i<chosen.length?'selected':'blank')).join(''))+row(pool.map(i=>live('do'+i,'pick',display(i),'Choose '+(shapes?['circle','triangle','square'][i]:i),unique&&chosen.includes(i)?'disabled':'')).join('')));
 return {q,hint,why,view,options:[],act:i=>{if(chosen.length<goal.length&&(!unique||!chosen.includes(i)))chosen.push(i)},answer:()=>goal.join()===chosen.join(),steps:goal,reset:()=>chosen=[],demo:hint,instruction:shapes?'Tap shapes to copy one repeat.':'Tap the numbers in order.',spoken:shapes?'':pool.join(', ')}
}
