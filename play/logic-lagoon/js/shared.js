"use strict";
const games = {};
const $ = (sel,root=document)=>root.querySelector(sel);
const $$ = (sel,root=document)=>Array.from(root.querySelectorAll(sel));
const range = n=>Array.from({length:n},(_,i)=>i);
const sum = a=>a.reduce((x,y)=>x+y,0);
const loc = (i,w)=>`row ${Math.floor(i/w)+1}, column ${i%w+1}`;
const spot = (i,w)=>String.fromCharCode(65+i%w)+(Math.floor(i/w)+1);
const tiers=['Easy','Medium','Hard'];
const perTier=12;
const tierOf=n=>Math.floor(n/perTier);
const levelName=(n,id)=>id==='chess'?chessCourse.label(n):tiers[tierOf(n)]+' '+(n%perTier+1);
const artId=id=>Object.keys(LEVELS).indexOf(id);
const paths={
 games:'M7 6h10c2 0 3 2 3.6 5l1.1 6.1a2.5 2.5 0 0 1-4 2.4L14.5 16h-5l-3.2 3.5a2.5 2.5 0 0 1-4-2.4L3.4 11C4 8 5 6 7 6ZM6.5 11h5M9 8.5v5M15.5 12.5h.1M18 10h.1',
 heart:'M12 21S2 15 2 8.7A5.5 5.5 0 0 1 12 5.4 5.5 5.5 0 0 1 22 8.7C22 15 12 21 12 21Z',
 trophy:'M6 3h12v5c0 5-3 7-6 7s-6-2-6-7ZM6 5H2v2a5 5 0 0 0 5 5m11-7h4v2a5 5 0 0 1-5 5M12 15v4m-5 2h10m-7-2h4',
 star:'M12 2l3.2 6.4 7.1 1-5.1 5 1.2 7L12 18l-6.4 3.4 1.2-7-5.1-5 7.1-1Z',
 sound:'M11 4 5.5 9H2v6h3.5l5.5 5ZM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14',
 mute:'M11 4 5.5 9H2v6h3.5l5.5 5ZM16 9l6 6m0-6-6 6',
 gear:'M9.6 2h4.8l.6 2.6 1.8 1L19.4 5l2.4 4-1.9 2v2l1.9 2-2.4 4-2.6-.6-1.8 1-.6 2.6H9.6L9 19.4l-1.8-1-2.6.6-2.4-4 1.9-2v-2L2.2 9l2.4-4 2.6.6 1.8-1ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
 dice:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2ZM8 8h.1M16 8h.1M12 12h.1M8 16h.1M16 16h.1',
 play:'M6 4.5q0-2.2 2.2-1.1L20 10.8q1.6 1.2 0 2.4L8.2 20.6Q6 21.8 6 19.5Z',
 down:'m6 9 6 6 6-6', back:'m10 5-7 7 7 7M3 12h18', next:'M14 5l7 7-7 7M21 12H3',
 sliders:'M3 7h5m5 0h8M3 17h9m5 0h4M8 5v4m8 6v4',
 close:'M5 5l14 14M19 5 5 19',check:'m4 12 5 5L20 6', undo:'M8 5l-5 5 5 5m-5-5h11a6 6 0 0 1 0 12',
 reset:'M3 10a9 9 0 1 1 2 8M3 4v6h6',
 bulb:'M9 17h6c0-4 4-4 4-8a7 7 0 0 0-14 0c0 4 4 4 4 8Zm1 4h4',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 2.8q-1 .3-1 2M12 17h.1',
 focus:'M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6',
 exit:'M3 9h6V3m12 6h-6V3M9 21v-6H3m12 6v-6h6',
 book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
 grid:'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z',
 note:'M9 17V5l12-2v12M9 17a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M21 15a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
 erase:'m3 14 10-11q1-1 2 0l6 6q1 1 0 2L11 21H9l-6-5q-1-1 0-2ZM7 10l8 8m-5 3h11',
 gem:'M2 9l5-6h10l5 6-10 12ZM2 9h20M9 9l3 12 3-12-3-6Z',
 chat:'M4 18a10 10 0 1 1 3 2l-5 2Zm4-11q-2 6 8 10l2-3-4-2-1 1-3-3 1-1Z',
 timer:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
};
const icon=(id,size=22)=>`<svg aria-hidden="true" class="icon ${id}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${['play','star'].includes(id)?'currentColor':'none'}" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[id]}"/></svg>`;
const btn=(action,inside,label='',classes='')=>`<button class="${classes}" data-action="${action}" ${label?`aria-label="${label}" title="${label}"`:''}>${inside}</button>`;
const icoBtn=(action,id,label,classes='')=>btn(action,icon(id),label,'round '+classes);
const fox=(mood='happy')=>`<span class="fox ${mood}" aria-hidden="true"><img src="assets/mark.svg" alt=""></span>`;
const art=(id)=>`<span aria-hidden="true" class="cover cover-${artId(id)}"></span>`;
const cell=(s,i,body,desc,classes='',style='')=>`<button type="button" data-cell="${i}" class="cell ${classes} ${s.selected===i?'picked':''} ${s.hint?.cells?.includes(i)?'cue':''}" aria-label="${desc}" style="${style}">${body}</button>`;
function boardGrid(s,html,classes=''){
 return `<div class="board ${s.id} ${classes}" style="--w:${s.p.w};--h:${s.p.h}" aria-label="${s.game.title} board" role="group">${html}</div>`;
}
function tools(s,opts){
 return opts.map(([id,title])=>`<button data-tool="${id}" aria-pressed="${s.tool===id}">${title}</button>`).join('');
}
function change(s,i,v){s.board[i]=v}
function newState(id,n){
 const p=LEVELS[id][n],base=games[id],game=base.lesson?{...base,...base.lesson(p)}:base;
 return {id,n,p,game,board:p.given?.slice()||Array(p.edges?.length||p.answer.length).fill(0),selected:null,tool:1,history:[],hint:null};
}
