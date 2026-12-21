const ink='#142e54', gold='#ffcc37',coral='#ff6354',aqua='#22ced4',mint='#51d687', purple='#a486ff',white='#fff';
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const svg=(s,v='0 0 100 100',cls='')=>`<svg class="${cls}" aria-hidden="true" viewBox="${v}" xmlns="http://www.w3.org/2000/svg" stroke-linecap="round" stroke-linejoin="round">${s}</svg>`;
const group=(x,y,s,c,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${c}</g>`;
const fill=(f,l='none',w=3)=>`fill="${f}" stroke="${l}" stroke-width="${w}"`;
const path=(d,...a)=>`<path d="${d}" ${fill(...a)}/>`,ellipse=(x,y,a,b,...c)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" ${fill(...c)}/>`,rect=(x,y,w,h,r,...c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${fill(...c)}/>`;
const label=(x,y,t,size=34,color=ink)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${color}" font-family="Lilita,sans-serif" font-size="${size}">${t}</text>`;
const shine=path('M0 -12Q2 -2 10 0Q2 2 0 12Q-2 2 -10 0Q-2 -2 0 -12',white);
const star=(f=gold,l='#b06412')=>path('M0 -39Q4 -39 14 -17L35 -14Q42 -13 37 -6L21 10L25 32Q25 38 18 35L0 25L-19 35Q-26 38 -25 30L-21 10L-37 -6Q-42 -13 -35 -14L-14 -17Q-5 -39 0 -39',f,l,5)+path('M-25 -7L-10 -10L-4 -22','none','#fff7be',5);
const coin=ellipse(0,0,32,32,'#f6a821','#a65420',4)+ellipse(0,-4,31,30,gold,'#be6816',3)+ellipse(0,-4,23,22,'#ffc028','#ffef87',4)+group(0,-4,.39,star('#fff39c','#ed9517'));
const eyes=repeat(2,i=>ellipse(i*37-18,-1,6,9,ink)+ellipse(i*37-19,-5,2.5,3,white)+ellipse(i*60-30,10,7,4,'#ff9488'))+path('M-7 6Q0 16 7 6','none',ink,4);
const fish=(c=aqua)=>path('M-29 0Q-61 -40 -55 0Q-61 40 -29 0',gold,ink,4)+path('M-25 -23Q-12 -51 9 -20',c,ink,4)+ellipse(1,0,38,27,c,ink,4)+path('M-12 -24Q-26 0 -12 24','none','#ffffff88',7)+ellipse(21,-5,6,8,ink)+ellipse(22,-8,2,2,white)+path('M22 11Q28 17 34 10','none',ink,3)+ellipse(4,7,10,6,'#ffffff80');
const shell=path('M-20 23Q-52 5 -39 -11Q-38 -26 -24 -24Q-14 -38 0 -31Q14 -38 24 -24Q38 -26 39 -11Q52 5 20 23L20 31H-20Z','#ff8db2',ink,4)+path('M-26 -14L-12 16M0 -22V14M26 -14L12 16','none','#ffe1e6',6);
const gem=path('M-40 -10L-22 -30H22L40 -10L0 36Z',aqua,ink,5)+path('M-37 -10H37L0 32Z','#138fed')+path('M-16 -10L0 -29L16 -10L0 32Z','#84f6ff')+group(-20,-15,.7,shine);
const compass=ellipse(0,0,43,43,gold,ink,6)+ellipse(0,0,33,33,'#efffff',ink,4)+path('M-23 -2H23M0 -25V25','none','#86c7db',4)+path('M-17 24L-10 -8L17 -24L10 8Z',coral,ink,3)+path('M-17 24L-10 -8L10 8Z','#1a97da',ink)+ellipse(0,0,5,5,white,ink);
function crab(mood=''){
let arm=path('M48 9Q84 23 94 -13','none',ink,21)+path('M48 9Q84 23 94 -13','none',coral,12)+path('M80 -7Q54 -16 76 -50L85 -33Q96 -60 108 -57Q135 -13 99 -5Z',coral,ink,5)+path('M106 -44L110 -32','none','#ffbd96',6);
let half=repeat(3,i=>path('M36 20Q'+(77-i*6)+' '+(8+i*11)+' '+(91-i*12)+' '+(31+i*10),'none',ink,16)+path('M36 20Q'+(77-i*6)+' '+(8+i*11)+' '+(91-i*12)+' '+(31+i*10),'none','#ef5041',9));
let mirror=s=>'<g transform="scale(-1 1)">'+s+'</g>';
return half+mirror(half)+arm+mirror('<g class="wave">'+arm+'</g>')+ellipse(0,0,73,52,'#e63d3a',ink,5)+ellipse(0,-6,69,43,'#ff6450')+ellipse(0,30,42,17,'#ffa25f')+repeat(2,i=>group(i*56-28,-10,1,ellipse(0,0,18,21,white,ink,3)+(mood==='win'?path('M-10 1Q0 -12 10 1','none',ink,5):ellipse(1,0,11,15,ink)+ellipse(-2,-6,4,5,white)+ellipse(5,4,2,2,white))+ellipse(i*39-19,20,10,5,'#ff9f89')))+path('M-13 9Q0 15 13 9Q10 34 -6 24Q-12 20 -13 9',ink,ink)+path('M-7 20Q1 14 8 19Q1 29 -7 20','#ff8290')+
group(-2,-37,1,path('M-62 12Q-95 -46 -62 -33C-38 -28 -42 -78 0 -78C42 -78 38 -28 62 -33Q95 -46 62 12Q0 -5 -62 12','#244278',ink,5)+path('M-65 10Q0 -10 65 10L63 -3Q0 -24 -64 -4Z',gold,ink,4)+group(0,-41,.54,star(gold,ink)),-5)}
const chest=rect(-52,-61,104,68,16,'#c05b32',ink,5)+rect(-42,-51,84,47,9,'#7c3927','#ffbb36',5)+repeat(9,i=>group(i*11-44,-15-(i%3)*9,.42,coin,i*65))+rect(-56,-14,112,64,9,'#b15326',ink,5)+rect(-53,-10,106,17,3,'#ff9832')+path('M-54 20H54','none','#6c3020',4)+repeat(2,i=>rect(i*83-48,-15,13,65,3,gold,ink,3))+rect(-13,-14,26,30,6,gold,ink,4)+ellipse(0,-1,5,6,ink)+group(37,-37,1,shine);
const palm=path('M-19 4Q28 -76 -6 -150Q45 -85 13 4Z','#ba6335','#713e35',4)+path('M-2 -28L20 -22M6 -59L26 -53M8 -88L23 -85','none','#f59844',6)+group(-4,-145,1,repeat(5,i=>group(0,0,i===2?.79:1,path('M0 0Q64 -74 110 10Q84 -4 76 0L64 -8L68 2L40 1L36 -6L33 2Z',i%2?'#62c837':'#12ac69','#087a60',3),i*57-200))+ellipse(2,6,14,15,'#8a412d')+ellipse(21,8,13,12,'#b5682e'));
function scene(){
let cloud=path('M0 0Q1 -22 27 -19C28 -55 87 -59 90 -22Q120 -28 129 0Z','#ffffffd9');
let wave=path('M0 0q15 6 30 0t30 0','none','#f4ffff',4);
return svg(group(170,87,.9,cloud)+group(508,133,.66,cloud)+group(989,85,1.4,cloud)+group(796,66,.52,cloud)+path('M0 187Q550 155 1200 179V340H0','#40d4e5')+path('M0 224Q380 157 630 217T1200 201V340H0','#08bcd2')+repeat(20,i=>group((i*293)%1200,185+i*43%121,.36+i%4*.13,wave))+
group(585,188,.83,path('M-54 -6H51L35 12H-33Z','#b76639',ink,4)+path('M0 -8V-110','none',ink,4)+path('M-5 -102L-49 -13H-5Z',white,ink)+path('M5 -84L41 -14H5Z',coral,ink)+path('M-1 -104L31 -94L-1 -88',gold,ink)+group(-48,12,1.4,wave),-4)+
repeat(3,i=>group(445+i*60,51+19*(i%2),.9-i*.16,path('M-15 0Q-2 -2 0 8Q5 -1 16 -2','none','#30759c',4)))+
ellipse(992,282,392,62,'#b4ffff')+ellipse(984,280,370,57,'#f9c05a')+ellipse(972,270,353,52,'#ffe391')+group(1130,250,1.19,palm,-9)+group(740,247,.82,palm,-27)+repeat(34,i=>ellipse(666+i*71%552,271+i*47%39,2+i%4,1+i%2,'#e8aa50'))+ellipse(888,271,126,14,'#e99845')+group(886,202,1.25,crab())+group(1064,232,1.15,chest,7)+group(718,276,.54,shell,-22)+group(1125,292,.59,gem,10)+group(797,292,.51,coin,-24)+repeat(6,i=>group(722+i*66,61+i*87%139,.6+i%3*.32,shine)),'0 0 1200 320','scene')}
const shapes=[ellipse(0,0,32,32,coral,ink,4),path('M0 -37L38 30H-38Z',gold,ink,4),rect(-30,-30,60,60,5,aqua,ink,4),path('M0 -39L37 -10L24 32H-24L-37 -10Z',purple,ink,4),path('M-36 0L-18 -31H18L36 0L18 31H-18Z',mint,ink,4),rect(-39,-25,78,50,3,'#ffa957',ink,4)];
const tile=(n,c)=>rect(-31,-29,62,65,12,'#0003',ink,4)+rect(-31,-34,62,61,12,c,ink,4)+path('M-21 -17Q-21 -24 -12 -24','none',white,4)+label(0,13,n,43);
const clock=(h,m)=>ellipse(0,0,43,43,white,ink,4)+repeat(12,i=>group(0,0,1,path('M0 -39V-34','none',ink,3),i*30))+group(0,0,1,path('M0 0V-21','none',ink,6),(h+m/60)*30)+group(0,0,1,path('M0 0V-31','none','#df3948',4),m*6)+ellipse(0,0,4,4,gold,ink,2);
const jug=(n=3)=>path('M-27 -18H-36Q-52 4 -30 11H-17','none',ink,6)+path('M-28 -32H36L26 -20V34H-26Z','#fff',ink,4)+rect(-23,31-n*7.4,46,n*7.4,1,'#48cffa')+repeat(8,i=>path('M-23 '+(24-i*7.4)+'h12','none',ink,2));
const trip=(a,b,c)=>group(-58,4,.89,a,-13)+group(58,4,.89,c,13)+group(0,-7,1.05,b);
const art=[
trip(tile(1,coral),tile(2,gold),tile(3,mint)),
group(-59,3,.91,fish(coral),-12)+label(0,15,'+',52)+group(61,-5,.91,fish(gold),10),
group(0,1,1.04,chest,-6)+group(-58,29,.58,coin)+group(68,16,.48,coin),
trip(shapes[0],shapes[1]+group(0,8,.55,eyes),shapes[2]),
trip(tile(2,mint),tile(4,gold),tile(6,coral)),trip(shell,gem,shell),group(0,5,.69,crab())+group(0,40,.45,coin),
trip(coin,coin,coin),trip(tile(9,gold),tile('−',coral),tile(3,aqua)),trip(tile(5,aqua),tile('?',white),tile(7,gold)),
group(0,0,1.14,compass,8),group(0,0,1.15,clock(2,0),-8),
group(0,0,1,rect(-88,-22,176,44,6,gold,ink,4)+repeat(15,i=>path('M'+(i*11-77)+' -21v'+(i%2?10:19),'none',ink,3)),-18),
group(-38,5,1,jug(4),-8)+group(39,-3,1.23,jug(8),7),
trip(gem,coin,gem),group(0,0,1,repeat(4,i=>rect(i*38-74,41-[47,71,32,92][i],30,[47,71,32,92][i],6,[gold,coral,mint,purple][i],ink,4))),
trip(fish(gold),shell,gem),trip(tile(1,gold),tile(0,mint),tile(0,aqua)),trip(tile('?',white),tile('+',gold),tile(8,coral)),group(0,2,.68,crab('win'))+group(60,-19,.64,star())
];
function picture(i){return svg(ellipse(134,110,82,8,'#22376422')+repeat(8,k=>group(22+k*31,19+k*54%82,.46+k%4*.16,k%2?shine:ellipse(0,0,8,8,'#fff5',white,2)))+group(135,64,.92,art[i]),'0 0 270 128')}
const icon=(name)=>svg(({star:group(50,50,1.08,star()),logo:group(50,50,1,compass),play:path('M26 18Q26 10 36 16L86 46Q91 50 86 55L36 85Q26 91 26 82Z','currentColor'),sound:path('M12 39H29L51 19V81L29 61H12Z',ink)+path('M65 36Q78 50 65 64M76 21Q103 50 76 79','none',ink,8),mute:path('M12 39H29L51 19V81L29 61H12Z',ink)+path('M66 39L88 61M66 61L88 39','none',ink,8),report:rect(12,46,17,38,5,ink)+rect(41,15,17,69,5,ink)+rect(70,32,17,52,5,ink),home:rect(12,12,31,31,7,ink)+rect(57,12,31,31,7,ink)+rect(12,57,31,31,7,ink)+rect(57,57,31,31,7,ink)})[name]);
