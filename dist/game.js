'use strict';
const d=document, $=id=>d.getElementById(id), c=$('game').getContext('2d'), W=1120,H=630;
const backdrop=new Image(), keep=new Image(); backdrop.src='belfry.webp';keep.src='keep.webp';
const rooms=[
 {name:'I  /  THE TIDEGATE',sky:'#70c7ce', stone:'#263d46', spawn:95,floor:[[0,540,1120,95]], pads:[[244,448,155,25],[488,367,135,28],[710,441,164,26]], mobs:[['wisp',525,499],['gargoyle',872,540]], bench:126, gem:[556,325], text:'A kingdom drowned. Its bells forgot to stop.'},
 {name:'II  /  ABBEY OF THE LOST TIDE',sky:'#92b5d6',stone:'#28354f',spawn:98,floor:[[0,540,1120,95]],pads:[[244,450,145,24],[425,357,156,25],[636,427,129,25],[846,464,132,24]],mobs:[['gargoyle',350,540],['wisp',650,412],['gargoyle',885,540]],bench:126, gem:[916,423],altar:[500,321],text:'Climb to the relic. It will carry you across the breach.'},
 {name:'III  /  THE BROKEN CAUSEWAY',sky:'#93a4b9',stone:'#273749',spawn:70,floor:[[0,540,420,95],[620,540,500,95]],pads:[[122,425,143,23],[730,447,143,23],[900,363,130,25]],mobs:[['wisp',719,415],['gargoyle',957,540]],bench:88,gem:[958,324],text:'Dash across the breach before the tide takes you.'},
 {name:'IV  /  THE BELL DRAGON’S KEEP',sky:'#b48b7d',stone:'#3a3346',spawn:83,floor:[[0,540,1120,95]],pads:[],mobs:[],bench:112, text:'Watch the dragon’s mouth. Strike between breaths.'}
];
const keys=new Set(), taps=new Set(); const touchKeys=new Map(); const moves=['ArrowLeft','ArrowRight','KeyA','KeyD','Space','KeyZ','KeyX','ShiftLeft','KeyE','Escape'];
let active=false, won=false, paused=false, unlocked=false, room=0, cp=0, t=0, tick=0, cameraKick=0, flash=0, banner=0, toast='', toastT=0, timeMs=0, parts=[], enemies=[], fire=[], boss=null, gems=new Set(), deathCount=0, mute=false, audio=null, strikeSeq=0;
const p={x:95,y:540,vx:0,vy:0,face:1,hp:5,ground:true,coyote:0,jb:0, dash:0,dc:0,slash:0,sc:0,inv:0,usedAir:false};
const rnd=(s)=>{let n=Math.sin(s*129.13+27.48)*43758.5453;return n-Math.floor(n)};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), approach=(v,g,a)=>v<g?Math.min(v+a,g):Math.max(v-a,g);
const down=(...k)=>k.some(x=>keys.has(x)), tap=(...k)=>k.some(x=>taps.has(x));
function give(s){toast=s;toastT=2.75}
function sound(freq,dur=.16,type='sine',gain=.09,end=freq*.48){
 if(mute||!audio)return;const n=audio.currentTime,o=audio.createOscillator(),v=audio.createGain();o.type=type;o.frequency.setValueAtTime(freq,n);o.frequency.exponentialRampToValueAtTime(Math.max(30,end),n+dur);v.gain.setValueAtTime(.001,n);v.gain.exponentialRampToValueAtTime(gain,n+.015);v.gain.exponentialRampToValueAtTime(.001,n+dur);o.connect(v);v.connect(audio.destination);o.start(n);o.stop(n+dur+.02);
}
function bell(f=135){sound(f,.8,'sine',.09,f*.99);sound(f*2.73,.54,'sine',.035,f*2.70)}
function startAudio(){try{audio ||= new (window.AudioContext||window.webkitAudioContext)();audio.resume().catch(()=>{});}catch{}}
function overlay(mode){
 const data={start:['An original metroidvania demo','Bellwake','THE DROWNED BELFRY','The tide carried away the kingdom. Something beneath it still rings the bells.','Enter the Belfry'],pause:['The tide will wait','Paused','THE DROWNED BELFRY','Take a breath.','Resume'],win:['The last bell is silent','Bellwake','THE DAWN RETURNS','The dragon sleeps. Tide seals recovered: '+gems.size+' / 3. Falls: '+deathCount+'.','Play again']};
 ['eyebrow','title','sub','desc','start'].forEach((id,i)=>$(id).textContent=data[mode][i]);$('overlay').hidden=false;$('stage').classList.remove('play');
}
function play(){ $('overlay').hidden=true;$('stage').classList.add('play');active=true;paused=false; }
function reset(){won=false;unlocked=false;cp=0;deathCount=0;gems.clear();p.hp=5;loadRoom(0,95);play();}
$('start').onclick=()=>{startAudio();if(paused)play();else reset();bell()};
$('mute').onclick=()=>{mute=!mute;$('mute').textContent=mute?'SOUND OFF':'SOUND ON';if(!mute){startAudio();bell(170)}};
function pause(){if(active&&!won){paused=!paused;if(paused){keys.clear();taps.clear();overlay('pause')}else play()}}
$("pause").onclick=pause;window.addEventListener("visibilitychange",()=>{if(d.hidden&&active&&!paused&&!won)pause()});
window.addEventListener('keydown',e=>{if(moves.includes(e.code)&&!(e.code==='Space'&&e.target.tagName==='BUTTON'&&e.target!==$('mute')))e.preventDefault();if(e.code==='Escape'&&!e.repeat){pause();return}if(!e.repeat)taps.add(e.code);keys.add(e.code);});
window.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',()=>{keys.clear();taps.clear();touchKeys.clear()});
for(const b of d.querySelectorAll('[data-key]')){
 const k=b.dataset.key;b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);touchKeys.set(e.pointerId,k);taps.add(k);keys.add(k)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{touchKeys.delete(e.pointerId);if(![...touchKeys.values()].includes(k))keys.delete(k)};
}
function loadRoom(n,x){
 room=n;const r=rooms[n];p.x=x??r.spawn;p.y=540;p.vx=p.vy=0;p.ground=true;p.dash=p.dc=p.slash=p.sc=p.jb=0;p.coyote=.10;p.usedAir=false;p.inv=.5;
 enemies=r.mobs.map(([kind,x,y])=>({kind,x,y,ox:x,oy:y,hp:kind==='wisp'?2:3,face:-1,hit:0,last:-1,vx:0,phase:rnd(x)*6}));
 boss=n===3?{x:854,y:540,hp:18,max:18,face:-1,state:'idle',timer:.85,step:0,hit:0,last:-1,awake:false}:null;fire=[];parts=[];banner=3;give(r.text);
}
function burst(x,y,n,color,s=1){for(let i=0;i<n;i++){const a=Math.random()*6.283, v=(35+Math.random()*235)*s;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.25+Math.random()*.55,max:.8,color,r:1+Math.random()*3});}}
function damage(src){
 if(p.inv>0||p.dash>0||won)return;p.hp--;p.inv=1.1;p.vx=(p.x<src?-1:1)*285;p.vy=-260;flash=.21;cameraKick=10;burst(p.x,p.y-24,18,'#efb388');sound(95,.22,'triangle',.14);
 if(p.hp<=0)respawn();
}
function respawn(){deathCount++;p.hp=5;loadRoom(cp,rooms[cp].bench);give('The lantern calls you back.');bell(110)}
function platformStep(dt,r){
 const py=p.y;p.y+=p.vy*dt;p.ground=false;
 for(const [x,y,w] of [...r.floor,...r.pads]) if(p.vy>=0&&py<=y+.15&&p.y>=y&&p.x+10>x&&p.x-10<x+w){p.y=y;p.vy=0;p.ground=true;break}
}
function canSlash(x,y,w,h){const dx=(x-p.x)*p.face;return p.slash>.045&&dx>-w-5&&dx<77+w&&p.y-10>y-h&&p.y-53<y+9}
function update(dt){
 tick+=dt;t+=dt;for(const k of ['dc','dash','slash','sc','inv','jb','coyote'])p[k]=Math.max(0,p[k]-dt);
 cameraKick=Math.max(0,cameraKick-dt*35);flash=Math.max(0,flash-dt);banner=Math.max(0,banner-dt);toastT=Math.max(0,toastT-dt);
 const r=rooms[room],axis=(down('ArrowRight','KeyD')?1:0)-(down('ArrowLeft','KeyA')?1:0);
 if(p.ground){p.coyote=.107;p.usedAir=false}
 if(tap('Space'))p.jb=.13;
 if(p.jb>0&&p.coyote>0&&p.dash===0){p.vy=-535;p.ground=false;p.jb=p.coyote=0;sound(200,.14,'sine',.05,355);burst(p.x,p.y,7,'#70adb8',.55)}
 if(tap('KeyZ')&&!p.sc){p.slash=.23;p.sc=.29;strikeSeq++;sound(410,.18,'triangle',.052,109)}
 if(tap('KeyX','ShiftLeft')&&unlocked&&!p.dc&&!p.usedAir){if(axis)p.face=axis;p.dash=.215;p.dc=.55;p.usedAir=!p.ground;p.vy=0;burst(p.x,p.y-23,14,'#94efe5',.65);sound(125,.28,'triangle',.10,680)}
 if(tap('KeyX','ShiftLeft')&&!unlocked)give('Find the Tide Sigil in the abbey to unlock Dash.');
 if(p.dash){p.vx=p.face*770;p.vy=0;if(Math.random()<.48)burst(p.x-p.face*10,p.y-21,1,'#aee8ff',.3)}
 else{if(axis)p.face=axis;const recoil=p.inv>.92;if(!recoil)p.vx=approach(p.vx,axis*292,(p.ground?2250:1750)*dt);p.vy=Math.min(750,p.vy+1320*dt);if(!down('Space')&&p.vy<-226)p.vy=approach(p.vy,-226,2010*dt)}
 p.x+=p.vx*dt;platformStep(dt,r);
 if(p.y>660){respawn();return}
 if(p.x>W+5){if(room<3){loadRoom(room+1,18);return}p.x=W-14}
 if(p.x<-5){if(room>0&&!(boss&&boss.awake&&boss.hp>0)){loadRoom(room-1,W-19);return}p.x=13}
 if(tap('KeyE')&&Math.abs(p.x-r.bench)<72&&Math.abs(p.y-540)<45&&!(boss?.awake&&boss.hp>0)){cp=room;p.hp=5;give('Lantern lit. Health restored.');bell(186);burst(r.bench,489,16,'#ffda9a',.6)}
 if(r.altar&&!unlocked&&Math.hypot(p.x-r.altar[0],p.y-26-r.altar[1])<46){unlocked=true;give('TIDE SIGIL FOUND  ·  Press X to dash');burst(...r.altar,45,'#9ee6e0',1.35);bell(190)}
 if(r.gem&&!gems.has(room)&&Math.hypot(p.x-r.gem[0],p.y-25-r.gem[1])<36){gems.add(room);give('Tide seal recovered  ·  '+gems.size+' / 3');burst(...r.gem,22,'#f3c780');bell(400)}
 for(const a of enemies){
  if(a.hp<=0)continue;a.hit=Math.max(0,a.hit-dt);a.phase+=dt;
  if(a.kind==='wisp'){a.x=a.ox+Math.sin(a.phase*1.6)*56;a.y=a.oy+Math.sin(a.phase*2.5)*25}
  else{const s=Math.sign(p.x-a.x);a.face=s||a.face;const target=Math.abs(p.x-a.x)<195&&Math.abs(p.y-a.y)<76?s*88:Math.sign(a.ox-a.x)*32;a.vx=approach(a.vx,target,450*dt);a.x=clamp(a.x+a.vx*dt,a.ox-102,a.ox+102)}
  if(canSlash(a.x,a.y,22,44)&&a.last!==strikeSeq){a.last=strikeSeq;a.hp--;a.hit=.17;a.ox=clamp(a.ox+p.face*9,93,W-90);cameraKick=5;burst(a.x,a.y-22,a.hp?13:26,'#f6b36f');sound(155,.17,'triangle',.12)}
  if(a.hp>0&&Math.abs(p.x-a.x)<(a.kind==='wisp'?25:31)&&p.y>a.y-40&&p.y-42<a.y)damage(a.x);
 }
 if(boss&&!won){
  const b=boss;b.hit=Math.max(0,b.hit-dt);
  if(!b.awake&&p.x>300){b.awake=true;p.hp=5;bell(88);give('Vesper, the Bell Dragon');}
  if(b.awake){
   b.timer-=dt;
   if(b.state==='idle'){b.face=p.x<b.x?-1:1;b.x=approach(b.x,clamp(p.x-b.face*155,160,1000), (b.hp<=9?142:102)*dt);if(b.timer<=0){b.state='tell';b.timer=b.hp<=9?.58:.84;b.step++;bell(b.step%2?90:112)}}
   else if(b.state==='tell'&&b.timer<=0){b.state=b.step%2?'breath':'rush';b.timer=b.state==='breath'?.34:.49;cameraKick=9;if(b.state==='breath'){for(let i=0;i<3;i++)fire.push({x:b.x+b.face*62,y:520-i*6,vx:b.face*(428-i*94),vy:-i*69,life:2.5});sound(72,.48,'sawtooth',.065)}}
   else if(b.state==='rush'||b.state==='breath'){if(b.state==='rush')b.x=clamp(b.x+b.face*(b.hp<=9?600:505)*dt,135,1000);if(b.timer<=0){b.state='recover';b.timer=b.hp<=9?1.05:1.32}}
   else if(b.state==='recover'&&b.timer<=0){b.state='idle';b.timer=.46}
   if(canSlash(b.x,b.y,48,87)&&b.last!==strikeSeq){b.last=strikeSeq;b.hp=Math.max(0,b.hp-(b.state==='recover'?2:1));b.hit=.17;cameraKick=8;burst(b.x+b.face*25,b.y-53,22,'#ffba76');sound(98,.21,'triangle',.14);if(!b.hp){won=true;cameraKick=20;burst(b.x,b.y-60,100,'#f9ce7c',1.6);bell(185);window.setTimeout(()=>overlay('win'),950);return}}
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
 const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#08121d');g.addColorStop(.53,r.stone);g.addColorStop(1,'#0b1721');c.fillStyle=g;c.fillRect(0,0,W,H);
 const bg=room===3&&keep.complete&&keep.naturalWidth?keep:backdrop;
 if(bg.complete&&bg.naturalWidth){
  const iw=bg.naturalWidth,ih=bg.naturalHeight, sw=Math.min(iw,ih*1.91);
  c.drawImage(bg,(iw-sw)*([.03,.38,.68,.55][room]),0,sw,ih,Math.sin(t*.21)*5-8,-9,W+16,H+18);
 }
 c.fillStyle=['#16374423','#27295345','#14304048','#291b3862'][room];c.fillRect(0,0,W,H);
 const fade=c.createLinearGradient(0,0,0,H);fade.addColorStop(0,'#09111c42');fade.addColorStop(.52,'#15334608');fade.addColorStop(.84,'#1023305c');fade.addColorStop(1,'#03080e');c.fillStyle=fade;c.fillRect(0,0,W,H);
 for(let i=0;i<24;i++){const xx=i*51+12*Math.sin(i*1.84), y=522+Math.sin(i*1.7)*19; line(xx,y,xx+28+rnd(i)*120,y,'#8cc6d425');}
 for(let i=0;i<64;i++){const x=(rnd(i)*W+t*(8+12*rnd(i+90)))%W;const y=(rnd(i+80)*H-t*(3+rnd(i+19)*10)%H+H)%H;const o=.15+(.37+.3*Math.sin(t+i))*rnd(i+20);c.globalAlpha=o;oval(x,y,1+rnd(i+2)*1.5,1.1,i%5===0?'#ffe2a1':'#a1d9df');c.globalAlpha=1}
}
function plant(x,y,sz,seed,lit=false){
 for(let i=0;i<5;i++){const a=(rnd(seed+i)-.5)*sz, bh=sz*(.38+rnd(seed+3*i)*.67);c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+a*.3,y-bh*.79,x+a,y-bh);c.strokeStyle=lit?'#648f8b':'#294752';c.lineWidth=1.2;c.stroke();
 for(let j=1;j<5;j++){const f=j/5,px=x+a*f*f, py=y-bh*f;path([[px,py],[px+((j%2)*2-1)*sz*.17,py-sz*.11],[px+((j%2)*2-1)*sz*.12,py+1]],lit?'#587577':'#294653');}}
}
function platforms(r){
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
 if(r.gem&&!gems.has(room))crystal(...r.gem,'#f5ca84',false);
 if(r.altar){line(r.altar[0]-15,357,r.altar[0]+15,357,'#99b7bc',3);if(!unlocked)crystal(...r.altar,'#b4fff3',true)}
}
function crystal(x,y,col,big){y+=Math.sin(t*3)*5;const s=big?16:9;glow(x,y,s*6,col+'48');c.save();c.translate(x,y);c.rotate(t*.35);path([[0,-s],[s*.7,0],[0,s],[-s*.7,0]],'#2a4656',col,2);path([[0,-s],[s*.7,0],[0,s],[2,0]],col+'95');oval(0,0,2.2,2.2,'#fff9dd');c.restore();}
function player(){
 c.save();c.translate(p.x,p.y);c.scale(p.face,1);
 if(p.inv>.22&&Math.floor(t*19)%2===0)c.globalAlpha=.48;
 const stride=clamp(Math.abs(p.vx)/290,0,1)*Math.sin(t*19), bob=p.ground?Math.abs(stride)*2:2;
 oval(0,1,22,3,'#04081188');line(-8,-11,-10-stride*8,-1,'#121421',7);line(6,-11,7+stride*8,-1,'#171c24',7);
 c.translate(0,-bob);const hem=p.dash?35:17+Math.abs(stride)*5;
 c.beginPath();c.moveTo(2,-35);c.quadraticCurveTo(-8,-35,-25-hem*.46,-11);c.quadraticCurveTo(-16,-7,-11,-13);c.lineTo(8,-7);c.quadraticCurveTo(12,-20,5,-36);c.fillStyle='#46577a';c.fill();c.strokeStyle='#151925';c.lineWidth=2.5;c.stroke();
 path([[-8,-33],[4,-31],[12,-18],[3,-11],[-7,-15]],'#243148','#101722',2);line(-5,-31,-19,-14,'#6f839e',1);
 c.beginPath();c.moveTo(-19,-37);c.quadraticCurveTo(-23,-61,-10,-65);c.lineTo(-6,-53);c.quadraticCurveTo(2,-57,9,-52);c.lineTo(13,-66);c.quadraticCurveTo(23,-57,18,-34);c.quadraticCurveTo(13,-28,1,-28);c.quadraticCurveTo(-15,-29,-19,-37);c.fillStyle='#e7e2cd';c.fill();c.lineWidth=2.5;c.strokeStyle='#18202c';c.stroke();
 oval(-3,-42,3,5.1,'#243440');oval(10,-42,2.65,4.1,'#243440');line(-11,-33,0,-31,'#a3b4b2',1);
 if(p.slash){const a=.23-p.slash;const f=clamp(a/.23,0,1);c.save();c.translate(6,-29);c.rotate(-1.28+f*2.05);line(0,0,51,0,'#0a1015',5);line(4,0,52,0,'#fef1d0',2.5);c.restore();c.globalAlpha=Math.min(1,p.slash*7);c.beginPath();c.ellipse(15,-28,66,41,-.12,-1.18,1.12);c.strokeStyle='#fddda3';c.lineWidth=3.3;c.stroke();c.beginPath();c.ellipse(15,-28,70,44,-.12,-.97,.58);c.strokeStyle='#fff5de';c.lineWidth=1.8;c.stroke()}
 else line(8,-19,-9,-2,'#b3cacc',2);
 c.restore();
}
function monster(a){
 if(a.hp<=0)return;c.save();c.translate(a.x,a.y);c.scale(a.face||1,1);
 if(a.kind==='wisp'){
  glow(0,-22,66,'#78e8f540');const wig=Math.sin(t*8+a.x)*7;c.beginPath();c.moveTo(10,-30);c.bezierCurveTo(10,-54,-19,-43,-18,-23);c.bezierCurveTo(-26,-7,-22+wig,6,-31,10);c.quadraticCurveTo(-2,8,4,-12);c.quadraticCurveTo(18,-12,10,-30);c.fillStyle=a.hit?'#fff1d1':'#46748d';c.fill();c.strokeStyle='#182438';c.lineWidth=2.2;c.stroke();oval(0,-28,7,9,'#b5eeda');oval(3,-29,2,4,'#223743');
 }else{
  const q=clamp(Math.abs(a.vx)/88,0,1)*Math.sin(t*14);oval(0,1,25,4,'#01060c99');
  line(-9,-12,-16-q*7,0,'#232638',9);line(8,-12,11+q*7,0,'#303d49',9);
  path([[-5,-31],[-29,-51],[-26,-29],[-36,-13],[-17,-22],[-12,-8],[6,-9],[20,-21],[17,-37]],a.hit?'#ffcaa1':'#425066','#151e2d',2.4);
  path([[-13,-28],[-10,-47],[-15,-61],[-3,-56],[7,-53],[19,-62],[18,-45],[24,-36],[17,-26],[1,-22]],a.hit?'#fff1d7':'#66727f','#192332',2.5);line(7,-42,18,-39,'#ffc388',2.7);line(-13,-27,-26,-11,'#7e8592',2);line(5,-22,14,-13,'#818f99',1.4)
 }c.restore()
}
function dragon(b){
 if(!b||!b.hp)return;const f=b.face;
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
 c.fillStyle='#080f1cc2';c.fillRect(20,20,218,61);c.strokeStyle='#7f97a87b';c.strokeRect(20.5,20.5,218,61);
 for(let i=0;i<5;i++){const x=40+i*23;path([[x,31],[x+7,36],[x+6,44],[x,48],[x-6,44],[x-7,36]],i<p.hp?'#e5d3a8':'#2c3849',i<p.hp?'#ffebb9':'#617283',1.2);if(i<p.hp)line(x-2,37,x-1,42,'#f9f3db',2)}
 label('SEALS  '+gems.size+'/3     ·     '+(unlocked?'DASH READY':'DASH LOCKED'),32,67,'10px system-ui','#b5c8cd','left');
 if(banner>0){c.globalAlpha=Math.min(banner*1.7,1);label(rooms[room].name,W/2,85,'18px Georgia','#f4dbb0');c.globalAlpha=1}
 if(toastT>0){c.globalAlpha=Math.min(toastT*2,1);c.fillStyle='#0a1423c9';c.fillRect(W/2-231,572,462,35);label(toast,W/2,595,'15px Georgia','#e4e0d3');c.globalAlpha=1}
 const r=rooms[room];if(Math.abs(p.x-r.bench)<72&&Math.abs(p.y-540)<45&&!(boss?.awake&&boss.hp>0)){label('E / REST',r.bench,451,'11px system-ui','#ffe1ac')}
 if(room<3){path([[1081,491],[1092,491],[1092,485],[1104,495],[1092,505],[1092,499],[1081,499]],'#e7c785');}
 if(boss?.awake&&boss.hp>0){const x=W/2-210,labelY=44;label('VESPER  ·  THE BELL DRAGON',W/2,labelY,'13px Georgia','#f3d1a5');c.fillStyle='#121526';c.fillRect(x,52,420,7);c.fillStyle=boss.hp>9?'#d8a06c':'#d47b64';c.fillRect(x,52,420*boss.hp/boss.max,7);c.strokeStyle='#c7a178';c.strokeRect(x+.5,52.5,420,7);}
}
function render(dt){
 const r=rooms[room];c.save();back(r);
 if(cameraKick)c.translate((rnd(t*500)-.5)*cameraKick,(rnd(t*438)-.5)*cameraKick);
 platforms(r);interact(r);for(const a of enemies)monster(a);dragon(boss);
 for(const o of fire){glow(o.x,o.y,43,'#ed8d58a0');oval(o.x,o.y,13,6,'#e68b55');oval(o.x+Math.sign(o.vx)*5,o.y,7,4,'#fff1b3')}
 player();
 for(const a of parts){a.life-=dt;a.x+=a.vx*dt;a.y+=a.vy*dt;a.vy+=115*dt;c.globalAlpha=clamp(a.life/.5,0,1);c.save();c.translate(a.x,a.y);c.rotate(a.life*9);c.fillStyle=a.color;c.fillRect(0,0,a.r*1.8,a.r);c.restore();}parts=parts.filter(a=>a.life>0);c.globalAlpha=1;
 foreground();c.restore();
 if(flash){c.fillStyle='rgba(244,139,123,'+(flash*.68)+')';c.fillRect(0,0,W,H);}
 hud();
}
let last=0,acc=0;
function frame(ts){const real=last?Math.min(.035,(ts-last)/1000):.016;last=ts;
 if(active&&!paused&&!won){acc+=real;while(acc>=1/120){update(1/120);taps.clear();acc-=1/120;if(won)break}}
 else{t+=real*.8;taps.clear();}
 render(paused?0:real);requestAnimationFrame(frame);
}
loadRoom(0);requestAnimationFrame(frame);
