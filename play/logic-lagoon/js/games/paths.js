"use strict";
{
 const totals=({p,board})=>p.cells.map((_,i)=>sum(p.edges.map((e,j)=>e.includes(i)?board[j]:0)));
 function connected({p,board},start){
   const seen=new Set([start]);
   for(const a of seen) p.edges.forEach(([u,v],j)=>{
     if(board[j] && (a===u||a===v)) seen.add(a===u?v:u);
   });
   return seen;
 }
 function crossing(s,j){
   const {p,board}=s;
   const points=k=>p.edges[k].map(i=>[p.cells[i]%p.w,Math.floor(p.cells[i]/p.w)]);
   const cuts=([[x,y],[x2,y2]],[[u,v],[u2,v2]])=>x===x2&&v===v2&&u<x&&x<u2&&y<v&&v<y2;
   return board.some((v,k)=>v&&(cuts(points(j),points(k))||cuts(points(k),points(j))));
 }
 // An older saved board may already have a double bridge sealing off two 2s.
 // Offer to lift just one span without disturbing any of the student's other moves.
 function trappedPair(s,island){
   const {p,board}=s;
   if(p.cells.length<=2)return;
   const index=p.edges.findIndex((pair,j)=>board[j]===2&&pair.every(i=>p.targets[i]===2)&&
     (island===undefined||pair.includes(island)));
   if(index<0)return;
   return {index,cells:p.edges[index],value:1,button:'Remove one',
     msg:'The double bridge fills both 2s. Remove one bridge to make room.'};
 }
 function draw(s){
   const {id,p,board,selected}=s,loop=id==='loop',count=totals(s);
   const dense=!loop&&p.w>=4;
   const offset=dense?7.5:10;
   const xy=i=>[p.cells[i]%p.w*100+50,Math.floor(p.cells[i]/p.w)*100+50];
   const roads=p.edges.map(([a,b],j)=>{
     const [x,y]=xy(a),[u,v]=xy(b);
     const line=(off,cls)=>`<path class="${cls}" d="M${x+(y===v?0:off)} ${y+(x===u?0:off)} L${u+(y===v?0:off)} ${v+(x===u?0:off)}"/>`;
     const road=d=>line(d,'rail')+line(d,'track')+(loop?'':line(d,'planks'));
     return `<g data-edge="${j}" class="${s.hint?.index===j?'edge-hint':''}">${line(0,'guide')}${board[j]===2?road(offset)+road(-offset):board[j]?road(0):''}${line(0,'hit')}</g>`;
   }).join('');
   const svg=`<svg class="links" preserveAspectRatio="none" viewBox="0 0 ${p.w*100} ${p.h*100}" aria-hidden="true">${roads}</svg>`;
   const dots=p.cells.map((c,i)=>{
     const full=count[i]===p.targets[i],near=selected!==null && i!==selected && p.edges.some(e=>e.includes(i)&&e.includes(selected));
     const name=loop?`Stone with ${count[i]} paths`:`Island ${p.targets[i]}, ${count[i]} built`;
     return cell(s,i,`<span class="land">${loop?(full?icon('check',22):''):p.targets[i]}</span>${!loop&&count[i]?`<small>${full?'✓':count[i]+'/'+p.targets[i]}</small>`:''}`,
       `${name}, ${loc(c,p.w)}`,`${full?'full':''} ${near?'near':''}`,`grid-column:${c%p.w+1};grid-row:${Math.floor(c/p.w)+1}`);
   }).join('');
   return boardGrid(s,svg+dots,dense?'many-islands':'');
 }
 function play(s,i,type){
   const {p,id,board,selected}=s,loop=id==='loop';
   if(type==='cell'){
     if(selected===i){s.selected=null;return}
     if(selected===null){s.selected=i;return loop?'Choose a stone right beside this one.':'Choose a nearby island in the same row or column.'}
     const j=p.edges.findIndex(e=>e.includes(i)&&e.includes(selected));
     s.selected=null;
     if(j<0)return loop?'Go one step across or down, without skipping a space.':'Use two islands facing each other with no island in between.';
     i=j;
   }
   s.selected=null;
   const [a,b]=p.edges[i],count=totals(s);
   const next=(board[i]+1)%(loop?2:3);
   if(next && !loop && crossing(s,i)) return 'A bridge is in the way. Try a route that won’t cross it.';
   if(next && (count[a]>=p.targets[a]||count[b]>=p.targets[b])){
     if(board[i]){board[i]=0;return 'Bridge removed. Those islands had no room for a second bridge.'}
     if(loop)return 'That stone already has two paths. Tap a path to lift it.';
     const full=[a,b].filter(x=>count[x]>=p.targets[x]);
     for(const x of full){
       const fix=trappedPair(s,x);
       if(fix){s.hint=fix;return fix.msg}
     }
     const n=p.targets[full[0]];
     const msg=full.length===2?'Both islands are full. Change an existing bridge first.':
       `The ${n} already has ${n===1?'one bridge':n+' bridges'}. Tap a bridge there to change it.`;
     s.hint={cells:full,msg,button:false};
     return msg;
   }
   if(next && loop){
      const group=connected(s,a);
      if(group.has(b)&&group.size!==p.cells.length)return 'That would close a small loop. Visit the other stones first.';
   }
   board[i]=next;
   if(next && !loop){
     const group=connected(s,a),now=totals(s);
     if(group.size<p.cells.length && [...group].every(x=>now[x]===p.targets[x])){
       // As in Meadow Loop, keep the last playable position if a group would be sealed.
       board[i]--;
       const msg=next===2?'A second bridge would cut these islands off. Keep one or remove it.':
         'That bridge would cut these islands off. Leave a way to reach the others.';
       s.hint={index:i,cells:[a,b],msg,button:next===2?'Remove':false,value:0};
       return msg;
     }
   }
 }
 function hint(s){
   const {p,board,id}=s,loop=id==='loop',counts=totals(s);
   let index=board.findIndex((v,i)=>v>p.answer[i]),msg;
   if(index>=0)msg=loop?'Lift this path so the trail can reach all the stones.':'Revisit this link. Remove one bridge to free up room.';
   else{
     const space=(a)=>p.edges.flatMap((e,i)=>{
       if(!e.includes(a)||board[i]===(loop?1:2)||crossing(s,i))return [];
       const b=e.find(x=>x!==a);
       return Array(Math.min((loop?1:2)-board[i],p.targets[b]-counts[b])).fill(i);
     });
     for(const a of p.cells.keys()){
       const opts=space(a),need=p.targets[a]-counts[a];
       if(!need||!opts.length)continue;
       const j=opts.find(x=>opts.filter(y=>x!==y).length<need);
       if(j===undefined)continue;
       index=j;
       msg=loop?'This stone needs two paths. There are just enough exits left.':`This island needs ${need} more. The other routes alone can’t fit that many.`;
       break;
     }
     if(index<0){
       index=board.findIndex((v,i)=>v<p.answer[i]);
       msg=loop?'Follow this route to keep one long trail open.':'Use this link to keep the islands connected as you match the numbers.';
     }
   }
   if(index<0)return null;
   const [a,b]=p.edges[index];
   const label=[a,b].map(i=>spot(p.cells[i],p.w)).join('–');
   return {index,cells:[a,b],value:board[index]+Math.sign(p.answer[index]-board[index]),msg:label+' · '+msg};
 }
 const common={draw,play,hint,apply:change,
   count:s=>[totals(s).filter((v,i)=>v===s.p.targets[i]).length,s.p.cells.length,s.id==='bridge'?'Islands matched':'Stones with two paths'],
   solved:s=>totals(s).every((v,i)=>v===s.p.targets[i])&&connected(s,0).size===s.p.cells.length};
 games.bridge={...common,recovery:trappedPair,title:'Island Bridges',desc:'Connect the numbered islands.',skill:'Counting and connectivity',
   prompt:'Connect all the islands.',
   guide:'Tap two islands in a line. Match each number to its bridges.',
   rules:['Choose the nearest island up, down, left or right. Drag between islands or tap both.','A double bridge counts twice at each end. A green check means the island is full.','Tap a bridge to double it, then tap again to clear it. If doubling would cut off a group, you can keep one or choose Remove.','Bridges cannot cross. Every island must be reachable from every other island.'],
   recap:'A bridge counts once at each end. Matching the numbers is only half the job. All the islands must connect.'};
 games.loop={...common,title:'Meadow Loop',desc:'Make one unbroken loop.',skill:'Path planning',
   prompt:'Visit every stone once.',
   guide:'Join nearby stones up, down or across. Finish where you started.',
   rules:['Tap two neighboring stones or drag along the trail. Stay on the dotted lines.','Each stone needs two paths, one in and one out. Tap any path to remove it.','Make a single loop through every stone. Leave it open until every stone is on the trail.'],
   recap:'Each stone has one path in and one out. Walking the loop takes you back to the start.'};
}
