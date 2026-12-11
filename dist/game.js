'use strict';
const d=document, $=id=>d.getElementById(id), c=$('game').getContext('2d'), W=1120,H=630;
const motionReduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const backdrop=new Image(), keep=new Image(), grove=new Image(), dawn=new Image(); backdrop.src='belfry.webp';keep.src='keep.webp';grove.src='grove.webp';dawn.src='dawn.webp';
const rooms=[
 {name:'I  /  THE TIDEGATE',sky:'#70c7ce', stone:'#263d46', spawn:95,floor:[[0,540,1120,95]], pads:[[244,448,155,25],[488,367,135,28],[710,441,164,26]], mobs:[['wisp',525,499],['gargoyle',872,540]], bench:126, gem:[556,325], text:'A kingdom drowned. Its bells forgot to stop.'},
 {name:'III  /  ABBEY OF THE LOST TIDE',sky:'#92b5d6',stone:'#28354f',spawn:98,floor:[[0,540,1120,95]],pads:[[244,450,145,24],[425,357,156,25],[636,427,129,25],[846,464,132,24]],mobs:[['gargoyle',350,540],['wisp',650,412],['gargoyle',885,540]],bench:126, gem:[916,423],altar:[500,321],text:'Climb to the relic. It will carry you across the breach.'},
 {name:'V  /  THE BROKEN CAUSEWAY',sky:'#93a4b9',stone:'#273749',spawn:70,floor:[[0,540,420,95],[620,540,500,95]],pads:[[122,425,143,23],[730,447,143,23],[900,363,130,25]],mobs:[['wisp',719,415],['gargoyle',957,540]],bench:88,gem:[958,324],text:'Dash across the breach before the tide takes you.'},
 {name:'VII  /  THE ROOTBOUND GATE',sky:'#b4c89e',stone:'#3d5143',spawn:100,floor:[[0,540,1120,95]],pads:[[177,451,180,23],[392,400,142,24],[890,444,117,23]],mobs:[['wisp',345,413],['sentinel',715,540]],bench:104,gem:[465,361],text:'The gate opens when the Rootbound Knight falls.'},
 {name:'X  /  THE BELL DRAGON’S KEEP',sky:'#b48b7d',stone:'#3a3346',spawn:83,floor:[[0,540,1120,95]],pads:[],mobs:[],bench:112, text:'Watch Vesper’s mouth. Dash through the fire, then counter.'},
 {name:'XII  /  THE FIRST DAWN',sky:'#e4af89',stone:'#484251',spawn:90,floor:[[0,540,1120,95]],pads:[[214,455,165,23],[414,375,210,23],[697,445,177,23]],mobs:[],bench:106,gem:[515,330],text:'The tide is turning. Carry the lantern to the far tower.'},
 {name:'II  /  THE LANTERN CRYPT',sky:'#92a8d0',stone:'#283047',spawn:82,floor:[[0,540,1120,95]],pads:[[172,453,145,23],[372,370,154,24],[582,432,152,24],[829,390,149,25]],mobs:[['wisp',331,418],['gargoyle',567,540],['wisp',884,382]],bench:98,gem:[896,354],heart:[651,400],text:'Learn the rhythm of the wisps. Lanterns mark a safe place to rest.'},
 {name:'IV  /  THE MIRROR SLUICE',sky:'#92c7b7',stone:'#253f42',spawn:86,floor:[[0,540,1120,95]],pads:[[226,442,132,24],[425,426,154,24],[622,452,114,22],[860,418,154,25]],hazards:[[349,493],[737,847]],mobs:[['gargoyle',553,540],['wisp',790,411]],bench:114,gem:[944,381],text:'Leap the iron teeth. The still water is not a safe landing.'},
 {name:'VI  /  THE SALTWORKS',sky:'#abc9d1',stone:'#3b5260',spawn:90,floor:[[0,540,1120,95]],pads:[[208,450,147,24],[422,378,145,24],[857,459,172,24]],mobs:[['gargoyle',305,540],['captain',768,540]],bench:105,gem:[491,343],heart:[953,429],text:'The Saltbound Captain blocks the eastern arch.'},
 {name:'VIII  /  PILGRIMS’ STAIR',sky:'#b7c7d4',stone:'#475167',spawn:104,floor:[[0,540,1120,95]],pads:[[181,452,173,24],[385,368,157,24],[576,296,151,24],[793,256,134,24],[927,368,122,24]],mobs:[['wisp',443,356],['wisp',844,237]],bench:120,gem:[847,215],relic:[651,263],text:'Climb the stair and recover the Wind Rune: a second jump.'},
 {name:'IX  /  THE DROWNED ARCHIVE',sky:'#c0a2b7',stone:'#41354b',spawn:110,floor:[[0,540,1120,95]],pads:[[231,462,139,24],[446,396,163,24],[698,437,141,24],[930,388,135,24]],mobs:[['wisp',364,417],['archivist',749,540]],bench:107,gem:[992,347],heart:[521,362],text:'The Archivist casts low and high. Watch the spell before you jump.'},
 {name:'XI  /  THE LAST BELL',sky:'#b9a4aa',stone:'#4b424a',spawn:86,floor:[[0,540,370,95],[523,540,237,95],[912,540,208,95]],pads:[[219,433,114,23],[424,408,83,21],[661,438,105,24],[817,389,68,21],[952,445,93,24]],mobs:[['wisp',602,440],['wisp',1009,423]],bench:101,gem:[851,351],text:'Cross the broken roof: second jump, then air dash.'}
];
const order=[0,6,1,7,2,8,3,9,10,4,11,5];
const sealTotal=rooms.filter(r=>r.gem).length;
const heals=new Set(),visited=new Set([0]),keys=new Set(),taps=new Set(),touchKeys=new Map();
const moves=["KeyM","ArrowLeft","ArrowRight","KeyA","KeyD","Space","KeyZ","KeyX","ShiftLeft","KeyE","Escape"];
const BOSS_ROOM=4, LAST_ROOM=5, SAVE_KEY="bellwake-save-02";
let movementSound=0, dashGhosts=[], hitstop=0, pulse=0;
let active=false, won=false, paused=false, unlocked=false, knightDown=false, dragonDown=false, captainDown=false, archiveDown=false, windRune=false, room=0, cp=0, t=0, tick=0, cameraKick=0, flash=0, banner=0, toast='', toastT=0, timeMs=0, parts=[], enemies=[], fire=[], boss=null, gems=new Set(), deathCount=0, mute=false, strikeSeq=0;
const p={x:95,y:540,vx:0,vy:0,face:1,hp:5,ground:true,coyote:0,jb:0, dash:0,dc:0,slash:0,sc:0,inv:0,usedAir:false,heldJump:0,airJump:false};
const rnd=(s)=>{let n=Math.sin(s*129.13+27.48)*43758.5453;return n-Math.floor(n)};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), approach=(v,g,a)=>v<g?Math.min(v+a,g):Math.max(v-a,g);
const down=(...k)=>k.some(x=>keys.has(x)), tap=(...k)=>k.some(x=>taps.has(x));
function give(s){toast=s;toastT=2.75}
function bell(){effect('rest',.62)}
function startAudio(){audioKick()}
function readSave(){try{let v=JSON.parse(localStorage.getItem(SAVE_KEY));return v?.version===2&&Number.isInteger(v.room)&&v.room>=0&&v.room<rooms.length?v:null}catch{return null}}
function saveRun(){try{localStorage.setItem(SAVE_KEY,JSON.stringify({version:2,room:cp,air:unlocked,knight:knightDown,dragon:dragonDown,captain:captainDown,archive:archiveDown,wind:windRune,seals:[...gems],heals:[...heals],seen:[...visited],falls:deathCount}))}catch{}}
let menu='start';
function overlay(mode){
 menu=mode;
 const data={start:['An offline fantasy adventure','Bellwake','THE DROWNED BELFRY','You are Wick, the last lantern courier. Carry a spark through the drowned kingdom.','New game'],pause:['The tide will wait','Paused','THE DROWNED BELFRY','Rest at a lantern to save your progress.','Resume'],win:['The last bell is silent','Bellwake','THE DAWN RETURNS','Wick brought the light home. Tide seals: '+gems.size+' / '+sealTotal+' · Falls: '+deathCount+'.','Play again']};
 ['eyebrow','title','sub','desc','start'].forEach((id,i)=>$(id).textContent=data[mode][i]);
 $('resumeSave').hidden=mode!=='start'||!readSave();$('controls').hidden=mode==='win';$('quit').hidden=mode!=='pause';$('overlay').hidden=false;$('stage').classList.remove('play');
}
function play(){ $('overlay').hidden=true;$('stage').classList.add('play');active=true;paused=false;mixMusic(room); }
function reset(){won=false;unlocked=false;knightDown=false;dragonDown=false;captainDown=false;archiveDown=false;windRune=false;cp=0;deathCount=0;gems.clear();heals.clear();visited.clear();visited.add(0);p.hp=5;loadRoom(0,95);saveRun();play();}
$('start').onclick=()=>{startAudio();if(menu==='pause'){play()}else if(menu==='start'&&readSave()&&$('start').dataset.confirm!=='yes'){$('start').dataset.confirm='yes';$('start').textContent='Overwrite save?';return}else{$('start').dataset.confirm='';reset()}bell()};
$('resumeSave').onclick=()=>{const v=readSave();if(!v)return;startAudio();won=false;cp=v.room;unlocked=!!v.air;knightDown=!!v.knight;dragonDown=!!v.dragon;captainDown=!!v.captain;archiveDown=!!v.archive;windRune=!!v.wind;gems=new Set((v.seals||[]).filter(n=>Number.isInteger(n)&&n>=0&&n<rooms.length));for(const n of v.heals||[])heals.add(n);for(const n of v.seen||[])visited.add(n);deathCount=v.falls||0;p.hp=5;loadRoom(cp,rooms[cp].bench);play();bell()};
$('quit').onclick=()=>{active=false;paused=false;keys.clear();taps.clear();$('start').dataset.confirm='';mixMusic(0);overlay('start')};
$('controls').onclick=()=>{$('help').hidden=!$('help').hidden};
$('mute').onclick=()=>{mute=!mute;$('mute').textContent=mute?'Sound off':'Sound on';if(!mute){startAudio();mixMusic(room);bell(170)}else tracks.forEach(a=>a.pause())};
function pause(){if(active&&!won){paused=!paused;if(paused){tracks.forEach(a=>{a.volume=.16});keys.clear();taps.clear();overlay('pause')}else play()}}
$("pause").onclick=pause;window.addEventListener("visibilitychange",()=>{if(d.hidden&&active&&!paused&&!won)pause()});
window.addEventListener('keydown',e=>{
 if(e.code==='Escape'&&!e.repeat){e.preventDefault();backInGame();return}
 const form=['INPUT','TEXTAREA','SELECT'].includes(e.target?.tagName);
 if(form)return;
 if(e.code==='KeyM'&&!e.repeat){e.preventDefault();showPane('journey');return}
 if(moves.includes(e.code)&&!(e.code==='Space'&&e.target?.tagName==='BUTTON'&&e.target!==$('mute')))e.preventDefault();
 if(!e.repeat)taps.add(e.code);keys.add(e.code);
});
window.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',()=>{keys.clear();taps.clear();touchKeys.clear();for(const b of d.querySelectorAll('[data-key]'))b.classList.remove('pressed')});
for(const b of d.querySelectorAll('[data-key]')){
 const k=b.dataset.key;b.onpointerdown=e=>{e.preventDefault();if(b.setPointerCapture)try{b.setPointerCapture(e.pointerId)}catch{};touchKeys.set(e.pointerId,k);taps.add(k);keys.add(k);b.classList.add('pressed')};b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{touchKeys.delete(e.pointerId);if(![...touchKeys.values()].includes(k)){keys.delete(k);b.classList.remove('pressed')}};
}
function loadRoom(n,x){
 room=n;visited.add(n);const r=rooms[n];p.heldJump=0;p.airJump=false;hitstop=0;p.x=x??r.spawn;p.y=540;p.vx=p.vy=0;p.ground=true;p.dash=p.dc=p.slash=p.sc=p.jb=0;p.coyote=.10;p.usedAir=false;p.inv=.5;
 enemies=r.mobs.filter(([kind])=>!(kind==='sentinel'&&knightDown)&&!(kind==='captain'&&captainDown)&&!(kind==='archivist'&&archiveDown)).map(([kind,x,y])=>({kind,x,y,ox:x,oy:y,hp:kind==='archivist'?10:kind==='captain'?9:kind==='sentinel'?8:kind==='wisp'?2:3,wind:0,lock:0,face:-1,hit:0,last:-1,vx:0,phase:rnd(x)*6}));
 boss=n===BOSS_ROOM&&!dragonDown?{x:854,y:540,hp:18,max:18,face:-1,state:'idle',timer:.85,step:0,hit:0,last:-1,awake:false}:null;fire=[];parts=[];dashGhosts=[];banner=3.2;give(r.text);mixMusic(n);
}
function burst(x,y,n,color,s=1){if(parts.length>240)parts.splice(0,parts.length-240);for(let i=0;i<n;i++){const a=Math.random()*6.283, v=(35+Math.random()*235)*s;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.25+Math.random()*.55,max:.8,color,r:1+Math.random()*3});}}
function damage(src){
 if(p.inv>0||p.dash>0||won)return;p.hp--;p.inv=1.15;pulse=.3;p.vx=(p.x<src?-1:1)*285;p.vy=-260;flash=.21;cameraKick=10;burst(p.x,p.y-24,18,'#efb388');effect('hurt');
 if(p.hp<=0)respawn();
}
function respawn(){deathCount++;p.hp=5;loadRoom(cp,rooms[cp].bench);give('The lantern calls you back.');effect('return')}
function platformStep(dt,r){
 const py=p.y;p.y+=p.vy*dt;p.ground=false;
 for(const [x,y,w] of [...r.floor,...r.pads]) if(p.vy>=0&&py<=y+.15&&p.y>=y&&p.x+10>x&&p.x-10<x+w){p.y=y;p.vy=0;p.ground=true;break}
}
function canSlash(x,y,w,h){const dx=(x-p.x)*p.face;return p.slash>.028&&dx>-w-5&&dx<88+w&&p.y-10>y-h&&p.y-56<y+9}
function update(dt){
 tick+=dt;t+=dt;pulse=Math.max(0,pulse-dt);p.heldJump=Math.max(0,p.heldJump-dt);
 movementSound=Math.max(0,movementSound-dt);
 if(hitstop>0){hitstop-=dt;if(!tap('KeyX','ShiftLeft','Space','KeyZ'))return}for(const k of ['dc','dash','slash','sc','inv','jb','coyote'])p[k]=Math.max(0,p[k]-dt);
 cameraKick=Math.max(0,cameraKick-dt*35);flash=Math.max(0,flash-dt);banner=Math.max(0,banner-dt);toastT=Math.max(0,toastT-dt);
 const r=rooms[room],axis=(down('ArrowRight','KeyD')?1:0)-(down('ArrowLeft','KeyA')?1:0);
 if(p.ground){p.coyote=.107;p.airJump=false;if(!p.dash)p.usedAir=false}
 if(tap('Space')){p.jb=.17;p.heldJump=.18;}
 if(p.jb>0&&p.coyote>0&&p.dash===0){p.vy=-551;p.ground=false;p.jb=p.coyote=0;effect('jump');burst(p.x,p.y,7,'#70adb8',.55)}
 else if(p.jb>0&&windRune&&!p.ground&&!p.airJump&&!p.dash&&!p.coyote){
  p.airJump=true;p.vy=-515;p.jb=0;effect('wing');burst(p.x,p.y+2,22,'#cbf0f2',.65);
 }
 if(tap('KeyZ')&&!p.sc){p.slash=.23;p.sc=.29;strikeSeq++;effect('slash')}
 if(tap('KeyX','ShiftLeft')&&!p.dc&&((p.ground||p.coyote>.03)||(unlocked&&!p.usedAir))){
  if(axis)p.face=axis;p.dash=.235;p.dc=.46;p.usedAir=true;p.vy=0;pulse=.22;
  dashGhosts.push({x:p.x,y:p.y,face:p.face,life:.26});burst(p.x,p.y-26,24,'#a6dfdc',.92);effect('dash');
 }else if(tap('KeyX','ShiftLeft')&&!p.ground&&!unlocked)give('Ground dash is ready. Find the Tide Sigil to air dash.');
 if(p.dash){p.vx=p.face*825;p.vy=0;if(Math.floor(tick*120)%3===0){dashGhosts.push({x:p.x,y:p.y,face:p.face,life:.22});burst(p.x-p.face*10,p.y-21,2,'#aee8ff',.38)}}
 else{if(axis)p.face=axis;const recoil=p.inv>.92;if(!recoil)p.vx=approach(p.vx,axis*292,(p.ground?2250:1750)*dt);p.vy=Math.min(750,p.vy+1320*dt);if(!down('Space')&&!p.heldJump&&p.vy<-226)p.vy=approach(p.vy,-226,2010*dt)}
 const grounded=p.ground, oldVY=p.vy; p.x+=p.vx*dt;platformStep(dt,r);
 if(p.ground&&!grounded&&oldVY>190){effect('land',.57);burst(p.x,p.y-2,8,'#83a8a2',.45)}
 if(p.ground&&Math.abs(p.vx)>135&&!p.dash&&!movementSound){movementSound=.29;effect('step',.42)}
 if(room===LAST_ROOM&&p.x>1035&&!won){won=true;effect('victory');burst(p.x,p.y-55,75,'#ffe2a0',1.3);saveRun();window.setTimeout(()=>overlay('win'),1100);return;}
 
 if(p.y>660){respawn();return}
 if(p.ground&&r.hazards?.some(([from,to])=>p.x>from&&p.x<to))damage(p.x-10);
 const routeIndex=order.indexOf(room);
 if(p.x>W+5){
  const block=room===3&&!knightDown?'Defeat the Rootbound Knight to open the gate.':room===8&&!captainDown?'The Saltbound Captain blocks the arch.':room===9&&!windRune?'Climb the stair and take the Wind Rune.':room===10&&!archiveDown?'Defeat the Drowned Archivist to open the Keep.':room===BOSS_ROOM&&!dragonDown?'Vesper still guards the bell.':'';
  if(routeIndex>=0&&routeIndex<order.length-1&&!block){loadRoom(order[routeIndex+1],18);return}p.x=W-14;p.vx=0;if(block)give(block);
 }
 if(p.x<-5){if(routeIndex>0&&!(boss&&boss.awake&&boss.hp>0)){loadRoom(order[routeIndex-1],W-19);return}p.x=13}
 if(tap('KeyE')&&Math.abs(p.x-r.bench)<72&&Math.abs(p.y-540)<45&&!(boss?.awake&&boss.hp>0)){cp=room;p.hp=5;saveRun();give('Lantern lit  •  Health restored  •  Progress saved');effect('rest');burst(r.bench,489,16,'#ffda9a',.6)}
 if(r.altar&&!unlocked&&Math.hypot(p.x-r.altar[0],p.y-26-r.altar[1])<46){unlocked=true;saveRun();give('TIDE SIGIL  •  You can now dash in the air');burst(...r.altar,45,'#9ee6e0',1.35);effect('sigil')}
 if(r.relic&&!windRune&&Math.hypot(p.x-r.relic[0],p.y-27-r.relic[1])<47){windRune=true;saveRun();give('WIND RUNE  •  Jump again in the air');effect('wing');burst(...r.relic,43,'#ffe3a6',1.35)}
 if(r.heart&&!heals.has(room)&&p.hp<5&&Math.hypot(p.x-r.heart[0],p.y-25-r.heart[1])<37){heals.add(room);p.hp=Math.min(5,p.hp+2);saveRun();give('Ember flask  •  Restored two health');effect('rest');burst(...r.heart,26,'#f4a26d',.72)}
 if(r.gem&&!gems.has(room)&&Math.hypot(p.x-r.gem[0],p.y-25-r.gem[1])<36){gems.add(room);saveRun();give('Tide seal recovered  ·  '+gems.size+' / '+sealTotal);burst(...r.gem,22,'#f3c780');effect('seal')}
 for(const a of enemies){
  if(a.hp<=0)continue;a.hit=Math.max(0,a.hit-dt);a.phase+=dt;
  if(a.kind==='archivist'){
   const previous=a.wind;a.lock=Math.max(0,a.lock-dt);a.wind=Math.max(0,a.wind-dt);
   if(Math.abs(p.x-a.x)<360&&!a.lock){a.lock=2.25;a.wind=.72;a.face=Math.sign(p.x-a.x)||1;effect('tell',.68)}
   if(previous>0&&!a.wind){for(let j=0;j<2;j++)fire.push({x:a.x+a.face*64,y:512-j*56,vx:a.face*(345+j*33),vy:0,life:2.4,spell:true});effect('spell')}
   if(!a.wind&&a.lock<1.15)a.x=approach(a.x,clamp(p.x-a.face*182,475,970),79*dt);
  }else if(a.kind==='sentinel'||a.kind==='captain'){
   a.lock=Math.max(0,a.lock-dt);a.wind=Math.max(0,a.wind-dt);
   if(Math.abs(p.x-a.x)<285&&!a.lock){a.lock=a.kind==='captain'?1.75:1.95;a.wind=a.kind==='captain'?.54:.64;a.face=Math.sign(p.x-a.x)||1;effect('tell',.65)}
   if(a.lock>1.0&&!a.wind){a.x=clamp(a.x+a.face*(a.kind==='captain'?518:455)*dt,270,1010);if(Math.floor(tick*120)%7===0)burst(a.x,a.y-8,3,'#d1a777',.55)}
   else if(!a.wind)a.x=approach(a.x,clamp(p.x-a.face*100,430,940),80*dt);
  }else if(a.kind==='wisp'){a.x=a.ox+Math.sin(a.phase*1.6)*56;a.y=a.oy+Math.sin(a.phase*2.5)*25}
  else{const s=Math.sign(p.x-a.x);a.face=s||a.face;const target=Math.abs(p.x-a.x)<195&&Math.abs(p.y-a.y)<76?s*88:Math.sign(a.ox-a.x)*32;a.vx=approach(a.vx,target,450*dt);a.x=clamp(a.x+a.vx*dt,a.ox-102,a.ox+102)}
  if(canSlash(a.x,a.y,['captain','archivist','sentinel'].includes(a.kind)?44:22,['captain','archivist','sentinel'].includes(a.kind)?88:44)&&a.last!==strikeSeq){a.last=strikeSeq;a.hp--;a.hit=.17;a.ox=clamp(a.ox+p.face*9,93,W-90);cameraKick=6;hitstop=.031;burst(a.x,a.y-22,a.hp?16:29,'#f6b36f');effect(a.hp?'hit':'break');if(!a.hp&&['captain','archivist','sentinel'].includes(a.kind)){if(a.kind==='sentinel')knightDown=true;if(a.kind==='captain')captainDown=true;if(a.kind==='archivist')archiveDown=true;saveRun();give('The ward breaks. The road east is open.');effect('sigil');}}
  if(a.hp>0&&Math.abs(p.x-a.x)<(['captain','archivist','sentinel'].includes(a.kind)?47:a.kind==='wisp'?25:31)&&p.y>a.y-(['captain','archivist','sentinel'].includes(a.kind)?77:40)&&p.y-42<a.y)damage(a.x);
 }
 if(boss&&!won){
  const b=boss;b.hit=Math.max(0,b.hit-dt);
  if(!b.awake&&p.x>300){b.awake=true;p.hp=5;effect('roar');mixMusic(room,true);give('Vesper, the Bell Dragon');}
  if(b.awake&&b.hp>0){
   b.timer-=dt;
   if(b.state==='idle'){b.face=p.x<b.x?-1:1;b.x=approach(b.x,clamp(p.x-b.face*155,160,1000), (b.hp<=9?142:102)*dt);if(b.timer<=0){b.state='tell';b.timer=b.hp<=9?.58:.84;b.step++;effect('tell')}}
   else if(b.state==='tell'&&b.timer<=0){b.state=b.step%2?'breath':'rush';b.timer=b.state==='breath'?.34:.49;cameraKick=9;if(b.state==='breath'){for(let i=0;i<3;i++)fire.push({x:b.x+b.face*62,y:520-i*6,vx:b.face*(428-i*94),vy:-i*69,life:2.5});effect('fire')}}
   else if(b.state==='rush'||b.state==='breath'){if(b.state==='rush')b.x=clamp(b.x+b.face*(b.hp<=9?600:505)*dt,135,1000);if(b.timer<=0){b.state='recover';b.timer=b.hp<=9?1.05:1.32}}
   else if(b.state==='recover'&&b.timer<=0){b.state='idle';b.timer=.46}
   if(canSlash(b.x,b.y,48,87)&&b.last!==strikeSeq){b.last=strikeSeq;b.hp=Math.max(0,b.hp-(b.state==='recover'?2:1));b.hit=.17;cameraKick=8;burst(b.x+b.face*25,b.y-53,22,'#ffba76');effect('hit');hitstop=.052;if(!b.hp){dragonDown=true;saveRun();cameraKick=20;burst(b.x,b.y-60,100,'#f9ce7c',1.6);effect('victory');mixMusic(LAST_ROOM);give('Vesper sleeps. Head right to carry the lantern home.');return}}
   if(Math.abs(p.x-b.x)<(b.state==='rush'?70:40)&&p.y>b.y-82&&p.y-42<b.y)damage(b.x);
  }
 }
 for(const o of fire){o.x+=o.vx*dt;o.y+=o.vy*dt;o.life-=dt;if(o.life>0&&Math.abs(o.x-p.x)<25&&o.y>p.y-48&&o.y<p.y+8){damage(o.x);o.life=0;}}
 fire=fire.filter(o=>o.life>0&&o.x>-80&&o.x<W+80);
}
function path(points,fill,stroke,width=2){c.beginPath();c.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)c.lineTo(...points[i]);c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}}
function oval(x,y,rx,ry,color){c.beginPath();c.ellipse(x,y,rx,ry,0,0,6.283);c.fillStyle=color;c.fill()}
function line(x,y,a,b,color,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=color;c.lineWidth=w;c.stroke()}
function glow(x,y,r,color){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
function back(r){
 if(typeof paintedBack==="function"&&paintedBack(r))return;
 const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#08121d');g.addColorStop(.53,r.stone);g.addColorStop(1,'#0b1721');c.fillStyle=g;c.fillRect(0,0,W,H);
 const candidate=[backdrop,backdrop,backdrop,grove,keep,dawn][room];const bg=candidate.complete&&candidate.naturalWidth?candidate:backdrop;
 if(bg.complete&&bg.naturalWidth){
  const iw=bg.naturalWidth,ih=bg.naturalHeight, sw=Math.min(iw,ih*1.91);
  c.drawImage(bg,(iw-sw)*([.03,.38,.68,.42,.56,.45][room]),0,sw,ih,Math.sin(t*.21)*5-8,-9,W+16,H+18);
 }
 c.fillStyle=['#16374423','#27295345','#14304048','#253d2430','#291b3852','#73411b21'][room];c.fillRect(0,0,W,H);
 const fade=c.createLinearGradient(0,0,0,H);fade.addColorStop(0,'#09111c42');fade.addColorStop(.52,'#15334608');fade.addColorStop(.84,'#1023305c');fade.addColorStop(1,'#03080e');c.fillStyle=fade;c.fillRect(0,0,W,H);
 for(let i=0;i<24;i++){const xx=i*51+12*Math.sin(i*1.84), y=522+Math.sin(i*1.7)*19; line(xx,y,xx+28+rnd(i)*120,y,'#8cc6d425');}
 for(let i=0;i<64;i++){const x=(rnd(i)*W+t*(8+12*rnd(i+90)))%W;const y=(rnd(i+80)*H-t*(3+rnd(i+19)*10)%H+H)%H;const o=.15+(.37+.3*Math.sin(t+i))*rnd(i+20);c.globalAlpha=o;oval(x,y,1+rnd(i+2)*1.5,1.1,i%5===0?'#ffe2a1':'#a1d9df');c.globalAlpha=1}
}
function plant(x,y,sz,seed,lit=false){
 for(let i=0;i<5;i++){const a=(rnd(seed+i)-.5)*sz, bh=sz*(.38+rnd(seed+3*i)*.67);c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+a*.3,y-bh*.79,x+a,y-bh);c.strokeStyle=lit?'#648f8b':'#294752';c.lineWidth=1.2;c.stroke();
 for(let j=1;j<5;j++){const f=j/5,px=x+a*f*f, py=y-bh*f;path([[px,py],[px+((j%2)*2-1)*sz*.17,py-sz*.11],[px+((j%2)*2-1)*sz*.12,py+1]],lit?'#587577':'#294653');}}
}
function platforms(r){
 if(typeof paintPlatforms==="function"&&paintPlatforms(r))return;
 for(const [x,y,w,h] of [...r.floor,...r.pads]){
  const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,r.stone);g.addColorStop(.4,'#172633');g.addColorStop(1,'#090f19');
  const shape=[[x,y+3],[x+7,y],[x+w-8,y],[x+w,y+5],[x+w-9,y+h-4],[x+w-36,y+h],[x+20,y+h-2],[x+5,y+h-8]];
  path(shape,g,'#0b121b',3);line(x+7,y+3,x+w-8,y+3,'#849da0',1.35);line(x+6,y+8,x+w-9,y+8,'#59707880',1.4);
  for(let j=0;j<Math.floor(w/23);j++){const xx=x+8+j*23,yy=y+9+rnd(xx)*12;path([[xx,yy],[xx+8,yy-3],[xx+14,yy],[xx+9,yy+5]],'#63798531');if(j%3===0)line(xx+10,yy+4,xx+16,y+Math.min(32,h-4),'#050d18',1.2)}
  if(h>40){for(let z=y+27;z<y+h-4;z+=19){line(x+9,z,x+w-12,z,'#070e18',1);for(let j=x+27+(z%3)*18;j<x+w-18;j+=52)line(j,z-18,j-3,z,'#0b121b',1.4)}}
  for(let j=0;j<Math.floor(w/56);j++){const xx=x+13+j*56+rnd(x+j)*19;if(rnd(x+j+5)>.31)plant(xx,y+2,9+rnd(xx+1)*25,xx)}
 }
}
function interact(r){
 const x=r.bench;line(x-19,531,x+23,531,'#797269',3);line(x-12,531,x-14,540,'#374b51',3);line(x+14,531,x+16,540,'#374b51',3);line(x,531,x,472,'#61787b',2);line(x,472,x+13,470,'#61787b',2);
 glow(x+13,479,68,'#efad5f36');path([[x+8,473],[x+18,473],[x+21,478],[x+17,487],[x+9,487],[x+5,478]],'#ffc072','#28252a',2);oval(x+13,480,2,5,'#fff2bb');
 if(r.heart&&!heals.has(room))crystal(...r.heart,'#f9a475',false);
 if(r.relic&&!windRune)crystal(...r.relic,'#f4d694',true);
 if(r.gem&&!gems.has(room))crystal(...r.gem,'#f5ca84',false);
 if(r.altar){line(r.altar[0]-15,357,r.altar[0]+15,357,'#99b7bc',3);if(!unlocked)crystal(...r.altar,'#b4fff3',true)}
}
function crystal(x,y,col,big){y+=Math.sin(t*3)*5;const s=big?16:9;glow(x,y,s*6,col+'48');c.save();c.translate(x,y);c.rotate(t*.35);path([[0,-s],[s*.7,0],[0,s],[-s*.7,0]],'#2a4656',col,2);path([[0,-s],[s*.7,0],[0,s],[2,0]],col+'95');oval(0,0,2.2,2.2,'#fff9dd');c.restore();}
function courier(x,y,face,alpha=1,echo=false){
 if(typeof paintCourier==="function"&&paintCourier(x,y,face,alpha,echo))return;
 c.save();c.translate(x,y);c.scale(face,1);c.globalAlpha=alpha;
 const stride=echo?0:clamp(Math.abs(p.vx)/280,0,1)*Math.sin(t*19), bob=p.ground?Math.abs(stride)*2:2;
 if(!echo)oval(0,1,21,3,'#04081188');
 c.translate(0,-bob);
 const hem=(p.dash?38:19)+Math.abs(stride)*8, flair=Math.sin(t*8.4)*3;
 line(-8,-12,-10-stride*9,0,'#151929',8);line(6,-13,7+stride*9,0,'#283442',8);line(-12-stride*9,-1,-6-stride*9,-1,'#9d805e',2);line(6+stride*9,-1,13+stride*9,-1,'#9d805e',2);
 c.beginPath();c.moveTo(0,-32);c.bezierCurveTo(-13,-38,-21-hem*.35,-27+flair,-27-hem,-19+flair);c.quadraticCurveTo(-41-hem*.15,-11,-11,-20);c.lineTo(3,-25);c.fillStyle=echo?'#4dc0d2':'#df973e';c.fill();c.strokeStyle=echo?'#9ce8df':'#522e28';c.lineWidth=2.2;c.stroke();
 path([[-10,-33],[3,-35],[13,-25],[10,-10],[-9,-10],[-16,-17]],echo?'#3b9aaa':'#35474b','#111f28',2);
 line(-2,-32,-7,-13,'#72796a',2);line(-11,-22,10,-22,'#b78045',2);
 path([[-14,-31],[-23,-30],[-26,-23],[-23,-12],[-15,-11],[-12,-19]],'#7b563a','#191f26',2);
 const g=c.createLinearGradient(-14,-62,17,-36);g.addColorStop(0,'#efe0a5');g.addColorStop(.42,'#b98753');g.addColorStop(1,'#4b3c42');
 c.beginPath();c.moveTo(-17,-33);c.quadraticCurveTo(-25,-47,-14,-58);c.quadraticCurveTo(-6,-65,6,-57);c.lineTo(16,-52);c.lineTo(20,-43);c.lineTo(18,-33);c.quadraticCurveTo(2,-27,-17,-33);c.fillStyle=echo?'#599aa7':g;c.fill();c.lineWidth=2.8;c.strokeStyle='#211e2b';c.stroke();
 c.beginPath();c.moveTo(-14,-53);c.quadraticCurveTo(-6,-58,1,-55);c.strokeStyle='#f3d5a0';c.lineWidth=1.6;c.stroke();
 oval(9,-44,9,8,'#302b31');oval(9,-44,6.6,5.9,echo?'#c3fff0':'#ffdf92');oval(11,-46,2.3,1.8,'#fff7cd');line(-13,-34,2,-33,'#d1905c',1.7);
 oval(-13,-43,1.3,1.2,'#f3cf8a');oval(-10,-37,1.2,1.1,'#f3cf8a');
 if(!echo){const swing=Math.sin(t*9)*stride*4;line(-11,-22,-10+swing,-15,'#121a2d',4);glow(-10+swing,-10,29,'#f4ac6349');path([[-14+swing,-14],[-6+swing,-14],[-4+swing,-5],[-15+swing,-5]],'#ebae62','#443337',1.55);oval(-9+swing,-9,2.2,3.3,'#fff0ad');}
 c.restore();
}
function player(){
 for(const e of dashGhosts)if(e.life>0)courier(e.x,e.y,e.face,Math.min(.45,e.life*1.8),true);
 const a=p.inv>.22&&Math.floor(t*19)%2===0?.57:1;
 courier(p.x,p.y,p.face,a);
 c.save();c.translate(p.x,p.y);c.scale(p.face,1);c.globalAlpha=a;
 if(p.slash){const f=clamp((.23-p.slash)/.23,0,1);c.save();c.translate(6,-27);c.rotate(-1.35+f*2.19);if(typeof hasArt!=='function'||!hasArt('courier')){line(-3,0,45,0,'#0c1721',5);line(5,0,49,0,'#ffe9c0',2.6);line(7,-5,7,5,'#ac805b',3);}c.restore();
  c.globalCompositeOperation='screen';glow(48,-28,64,'#fbac5140');c.globalAlpha=Math.min(1,p.slash*8);
  const arc=c.createLinearGradient(2,-66,100,-18);arc.addColorStop(0,'#b1655e11');arc.addColorStop(.42,'#ffe7b2');arc.addColorStop(1,'#ed94573b');
  c.beginPath();c.ellipse(16,-28,79,48,-.12,-1.22,1.18);c.strokeStyle=arc;c.lineWidth=7;c.stroke();c.beginPath();c.ellipse(17,-28,84,52,-.12,-.99,.65);c.strokeStyle='#fff4ce';c.lineWidth=1.8;c.stroke();
 }else if(typeof hasArt!=='function'||!hasArt('courier')){line(10,-20,-7,-3,'#b5cfcd',2.6)}
 c.restore();
}
function monster(a){
 if(a.hp<=0)return;if(typeof paintCreature==='function'&&paintCreature(a))return;c.save();c.translate(a.x,a.y);c.scale(a.face||1,1);
 if(a.kind==='sentinel'){
  oval(-1,1,57,6,'#060c15c8');const bob=Math.sin(t*5)*2;
  path([[-30,-58],[-49,-33],[-37,-12],[-21,-3],[-16,-26],[16,-24],[21,-1],[39,-1],[38,-43],[29,-62]],a.hit?'#f8d5a4':'#40534e','#101e24',3.3);
  path([[-30,-46],[-23,-77],[-10,-86],[-17,-109],[-2,-94],[16,-92],[22,-109],[29,-79],[37,-64],[21,-42],[-3,-37]],a.hit?'#fff3ca':'#657268','#131d20',3.4);
  path([[0,-77],[14,-82],[27,-74],[22,-64],[8,-62],[-1,-68]],'#222938','#191923',2);
  line(10,-73,24,-74,a.wind?'#fff2af':'#d1ba6f',4);
  path([[-40,-52],[-61,-35],[-53,-10],[-35,-16],[-24,-41]],'#515e55','#101a21',3);
  line(25,-32,80,-23-bob,'#172321',9);line(53,-34,88,-20-bob,'#a3ae8b',4);
  if(a.wind){glow(31,-68,74,'#e9ae655c');line(42,-18,112,-18,'#d7995c',2)}
  for(let j=0;j<8;j++)line(-28+j*8,-53,-31+j*8,-42,'#9d8d5b80',1);
  c.fillStyle='#111b22';c.fillRect(-40,-122,80,5);c.fillStyle='#db9868';c.fillRect(-40,-122,a.hp*10,5);
 }else if(a.kind==='wisp'){
  glow(0,-22,66,'#78e8f540');const wig=Math.sin(t*8+a.x)*7;c.beginPath();c.moveTo(10,-30);c.bezierCurveTo(10,-54,-19,-43,-18,-23);c.bezierCurveTo(-26,-7,-22+wig,6,-31,10);c.quadraticCurveTo(-2,8,4,-12);c.quadraticCurveTo(18,-12,10,-30);c.fillStyle=a.hit?'#fff1d1':'#46748d';c.fill();c.strokeStyle='#182438';c.lineWidth=2.2;c.stroke();oval(0,-28,7,9,'#b5eeda');oval(3,-29,2,4,'#223743');
 }else{
  const q=clamp(Math.abs(a.vx)/88,0,1)*Math.sin(t*14);oval(0,1,25,4,'#01060c99');
  line(-9,-12,-16-q*7,0,'#232638',9);line(8,-12,11+q*7,0,'#303d49',9);
  path([[-5,-31],[-29,-51],[-26,-29],[-36,-13],[-17,-22],[-12,-8],[6,-9],[20,-21],[17,-37]],a.hit?'#ffcaa1':'#425066','#151e2d',2.4);
  path([[-13,-28],[-10,-47],[-15,-61],[-3,-56],[7,-53],[19,-62],[18,-45],[24,-36],[17,-26],[1,-22]],a.hit?'#fff1d7':'#66727f','#192332',2.5);line(7,-42,18,-39,'#ffc388',2.7);line(-13,-27,-26,-11,'#7e8592',2);line(5,-22,14,-13,'#818f99',1.4)
 }c.restore()
}
function dragon(b){
 if(!b||!b.hp)return;if(typeof paintDragon==='function'&&paintDragon(b))return;const f=b.face;
 c.save();c.translate(b.x,b.y);c.scale(f,1);
 oval(-12,3,101,7,'#02070dc9');const breath=b.state==='tell', wing=Math.sin(t*3.1)*(breath?10:5);
 glow(45,-55,131,breath?'#ed9c615c':'#77608039');
 path([[-34,-47],[-83,-80-wing],[-117,-151-wing],[-73,-129-wing],[-52,-158-wing],[-22,-119-wing],[0,-127-wing],[15,-62],[-4,-44]],'#372f4e','#111623',3.6);
 for(const [x,y] of [[-117,-151],[-52,-158],[0,-127]])line(-40,-69,x,y-wing,'#6d6178',1.75);
 c.beginPath();c.moveTo(-31,-26);c.bezierCurveTo(-68,5,-110,-11,-140,-28);c.bezierCurveTo(-98,-16,-99,-23,-115,-46);c.bezierCurveTo(-84,-31,-72,-28,-56,-50);c.fillStyle='#495065';c.fill();c.strokeStyle='#171a29';c.lineWidth=3;c.stroke();
 path([[-50,-48],[-30,-69],[6,-74],[28,-100],[46,-88],[47,-61],[25,-37],[5,-17],[-33,-18],[-47,-29]],b.hit?'#f7caa4':'#434860','#151927',3.5);
 for(const x of [-23,9])path([[x-12,-40],[x+9,-40],[x+9,-23],[x+23,-8],[x+20,-3],[x-1,-5],[x-9,-15]],'#525b70','#191b29',2.4);
 path([[11,-74],[13,-102],[3,-125],[27,-115],[35,-102],[52,-109],[67,-127],[63,-99],[79,-90],[90,-79],[83,-67],[53,-61],[46,-56],[32,-64]],b.hit?'#fff2d2':'#707184','#131823',3.3);
 path([[39,-82],[54,-90],[79,-82],[84,-74],[61,-72],[50,-65]],'#323649');line(47,-88,59,-87,breath?'#fff0a6':'#f7b667',3.7);
 const jaw=breath?7:0;path([[54,-70],[86,-78+jaw],[83,-65+jaw],[60,-59+jaw],[47,-64]],'#282b3b','#161b29',1.5);line(64,-69,83,-72+jaw,breath?'#ffc67f':'#b8a8a0',2);
 line(31,-58,8,-37,'#9a8990',1.4);line(30,-52,12,-35,'#ad98a0',1);
 if(breath){glow(83,-64,54,'#ff9549ad');oval(86,-62,7+Math.sin(t*24)*3,4,'#ffd297')}
 if(b.state==='recover'){for(let j=0;j<3;j++)oval(55+j*12,-116-Math.sin(t*4+j)*6,1.6,1.6,'#ebc177')}
 c.restore();
}
function foreground(){
 c.save();c.globalAlpha=.8;
 for(let i=0;i<12;i++){const x=[0,12,25,53,103,150,988,1030,1075,1100,1115,1120][i];const l=19+rnd(i)*94;const s=i<6?1:-1;c.beginPath();c.moveTo(x,H);c.quadraticCurveTo(x+s*l*.17,H-l*.62,x+s*l*.48+Math.sin(t+i)*4,H-l);c.lineWidth=2+rnd(i+19)*4;c.strokeStyle='#080f18';c.stroke();}
 c.restore();
 const v=c.createRadialGradient(W*.51,H*.5,200,W*.51,H*.5,690);v.addColorStop(0,'transparent');v.addColorStop(1,'#060912c7');c.fillStyle=v;c.fillRect(0,0,W,H)
}
function label(txt,x,y,font,col='#f4e7ce',align='center'){c.font=font;c.textAlign=align;c.fillStyle=col;c.fillText(txt,x,y)}
function hud(){
 if(!active)return;
 const dashReady=1-clamp(p.dc/.46,0,1);
 c.fillStyle='#080f1caa';c.fillRect(19,18,191,74);
 line(20,18,199,18,'#b5a5767a',1);line(19,19,19,80,'#b5a57671',1);
 label('W I C K',32,31,'700 8px system-ui','#e9c98e','left');
 for(let i=0;i<5;i++){const x=40+i*21;path([[x,36],[x+7,41],[x+6,49],[x,53],[x-6,49],[x-7,41]],i<p.hp?'#e5d3a8':'#2c3849',i<p.hp?'#ffebb9':'#617283',1.2);if(i<p.hp)line(x-2,42,x-1,47,'#f9f3db',2)}
 label('SEALS  '+gems.size+'/'+sealTotal+'     ·     '+(windRune?'WIND RUNE':unlocked?'AIR DASH':'GROUND DASH'),32,69,'9px system-ui','#b5c8cd','left');
 line(32,80,154,80,'#26384a',3);line(32,80,32+122*dashReady,80,dashReady>.98?'#9acdc5':'#5e8898',3);
 if(banner>0){c.globalAlpha=Math.min(banner*1.7,1);line(W/2-82,68,W/2+82,68,'#ad986e98',1);label(rooms[room].name,W/2,92,'19px Georgia','#f4dbb0');c.globalAlpha=1}
 if(toastT>0){c.globalAlpha=Math.min(toastT*2,1);c.fillStyle='#0a1423c9';c.fillRect(W/2-231,572,462,35);label(toast,W/2,595,'15px Georgia','#e4e0d3');c.globalAlpha=1}
 const r=rooms[room];if(Math.abs(p.x-r.bench)<72&&Math.abs(p.y-540)<45&&!(boss?.awake&&boss.hp>0)){label('E / REST',r.bench,451,'11px system-ui','#ffe1ac')}
 if(room===LAST_ROOM){glow(1060,486,106,'#ffd79f84');line(1060,540,1060,459,'#dbc596',3);oval(1060,471,8,16,'#fff0b0');}
 if(room!==LAST_ROOM){path([[1081,491],[1092,491],[1092,485],[1104,495],[1092,505],[1092,499],[1081,499]],'#e7c785');}
 if(boss?.awake&&boss.hp>0){const x=W/2-210,labelY=44;label('VESPER  ·  THE BELL DRAGON',W/2,labelY,'13px Georgia','#f3d1a5');c.fillStyle='#121526';c.fillRect(x,52,420,7);c.fillStyle=boss.hp>9?'#d8a06c':'#d47b64';c.fillRect(x,52,420*boss.hp/boss.max,7);c.strokeStyle='#c7a178';c.strokeRect(x+.5,52.5,420,7);}
}
function render(dt){
 const r=rooms[room];dashGhosts=dashGhosts.filter(e=>(e.life-=dt)>0);c.save();back(r);
 if(cameraKick&&!motionReduced)c.translate((rnd(t*500)-.5)*cameraKick,(rnd(t*438)-.5)*cameraKick);
 platforms(r);interact(r);for(const a of enemies)monster(a);dragon(boss);
 for(const o of fire){glow(o.x,o.y,43,o.spell?'#b489ffaf':'#ed8d58a0');oval(o.x,o.y,13,6,o.spell?'#b489fc':'#e68b55');oval(o.x+Math.sign(o.vx)*5,o.y,7,4,'#fff1b3')}
 player();
 for(const a of parts){a.life-=dt;a.x+=a.vx*dt;a.y+=a.vy*dt;a.vy+=115*dt;c.globalAlpha=clamp(a.life/.5,0,1);c.save();c.translate(a.x,a.y);c.rotate(a.life*9);c.fillStyle=a.color;c.fillRect(0,0,a.r*1.8,a.r);c.restore();}parts=parts.filter(a=>a.life>0);c.globalAlpha=1;
 foreground();c.restore();
 if(pulse>0&&!motionReduced){glow(p.x,p.y-30,75,p.dash?'#72dee251':'#e4a68730')}
 if(flash&&!motionReduced){c.fillStyle='rgba(244,139,123,'+(flash*.68)+')';c.fillRect(0,0,W,H);}
 hud();
}
let last=0,acc=0;
function frame(ts){const real=last?Math.min(.05,(ts-last)/1000):.016;last=ts;
 if(active&&!paused&&!won){acc+=real;while(acc>=1/120){update(1/120);taps.clear();acc-=1/120;if(won)break}}
 else{t+=real*.8;taps.clear();}
 render(paused?0:real);requestAnimationFrame(frame);
}
loadRoom(0);overlay('start');requestAnimationFrame(frame);
