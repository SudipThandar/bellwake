'use strict';
const arts=Object.fromEntries(['scenes-a','scenes-b','early','late','courier','menagerie','dragon','run','ledge','wardens'].map(k=>{const im=new Image();im.src='paint/'+k+(['scenes-a','scenes-b'].includes(k)?'.jpg':'.webp');return [k,im]}));
const sceneArt=[['scenes-a',0],['scenes-a',1],['scenes-a',2],['scenes-b',0],['scenes-b',1],['scenes-b',2],['early',0],['early',1],['early',2],['late',0],['late',1],['late',2]];
const roomGrade=['#122a382d','#1c283831','#29294026','#24302721','#22152b3c','#6e533026','#22223e35','#10342f28','#23334936','#29293d25','#3a203839','#39263225'];
const hasArt=k=>arts[k]?.complete&&arts[k].naturalWidth>0;
function paintedBack(r){
 const info=sceneArt[room];if(!info||!hasArt(info[0]))return false;
 const [k,n]=info,img=arts[k], ih=img.naturalHeight,iw=img.naturalWidth;
 const aH=Math.floor(ih/3)-5, iy=Math.floor(n*ih/3)+2;
 const par=clamp((p.x-W*.5)*.018,-11,11),tw=W+30;
 c.fillStyle='#101b26';c.fillRect(0,0,W,H);
 c.drawImage(img,0,iy,iw,aH,-15+par,0,tw,580);
 const g=c.createLinearGradient(0,35,0,H);g.addColorStop(0,'#06111d50');g.addColorStop(.45,roomGrade[room]);g.addColorStop(.76,'#08172412');g.addColorStop(.89,'#07152171');g.addColorStop(1,'#08131c');
 c.fillStyle=g;c.fillRect(0,0,W,H);
 c.globalAlpha=.14;glow(330+par,260,270,r.sky);c.globalAlpha=1;
 for(let i=0;i<48;i++){
  const x=(rnd(i*27+room)*W+t*(8+10*rnd(i+52)))%W,y=((rnd(i+80)*H-t*(5+rnd(i+19)*12))%H+H)%H;
  c.globalAlpha=.16+.25*rnd(i+2);oval(x,y,1+rnd(i+2)*1.5,.9,i%6===0?'#f8c580':'#b6dce8');c.globalAlpha=1;
 }
 return true;
}
function tile(i,x,y,w,h){
 const f=PAINT_RECTS.ledge[i];c.drawImage(arts.ledge,...f,x,y,w,h);
}
function paintPlatforms(r){
 if(!hasArt('ledge'))return false;
 const tileId=[0,0,1,2,1,3,1,2,0,3,1,3][room];
 for(const [x,y,w,h] of [...r.floor,...r.pads]){
  if(h>40){
   const g=c.createLinearGradient(0,y,0,H);g.addColorStop(0,r.stone);g.addColorStop(.92,'#0b131d');
   path([[x,y+3],[x+w,y+3],[x+w-13,H],[x+16,H]],g,'#101823',1);
   c.save();c.beginPath();c.rect(x,y,w,H-y);c.clip();for(let xx=x;xx<x+w;xx+=232)tile(tileId,xx-2,y-4,236,86);
   const v=c.createLinearGradient(0,y+6,0,H);v.addColorStop(0,'#07141e04');v.addColorStop(1,'#07111dbe');c.fillStyle=v;c.fillRect(x,y+4,w,H-y);c.restore();
  }else{
   glow(x+w*.48,y+11,w*.47,'#06090f63');tile(tileId,x-3,y-4,w+6,Math.min(48,Math.max(29,w*.235)));
  }
  line(x+3,y+1,x+w-3,y+1,'#b3c9bb87',1.2);
 }
 if(r.hazards)for(const [xa,xb] of r.hazards){for(let x=xa;x<xb;x+=13){path([[x,540],[x+6,519],[x+12,540]],'#845a4c','#30232b',1);line(x+6,520,x+4,532,'#dfb685',1.1)}}
 return true;
}
function artFrame(k,i,anchor,height,flip=1,heightScale=1,widthScale=1){
 if(!hasArt(k))return false;
 const f=PAINT_RECTS[k][i];if(!f)return false;
 const h=height*heightScale,w=height*f[2]/f[3]*widthScale;
 c.scale(flip,1);c.drawImage(arts[k],...f,-w*anchor,-h,w,h);return true;
}
function paintCourier(x,y,face,alpha,echo){
 if(!hasArt('courier'))return false;
 c.save();c.translate(x,y);c.globalAlpha=alpha;
 const moving=Math.abs(p.vx)>95, foot=Math.sin(t*29), impact=p.ground&&p.heldJump>.14&&!p.dash;
 const pose=echo?1:p.slash>.063?3:p.dash>0?1:!p.ground?2:0;
 if(!echo){oval(0,1,20+Math.abs(foot)*2,3.2,'#03080fb3');glow(face*8,-43,43,'#eab36c28')}
 if(echo){c.filter='brightness(1.65) saturate(.7) hue-rotate(135deg)';c.globalAlpha=alpha*.82}
 if(!pose&&moving&&hasArt('run')){
  const phase=Math.floor(t*(p.vx*p.vx>43000?15.5:11))%6;
  const bob=phase===1||phase===4?1.0:-1+foot*.8;
  c.translate(0,bob);
  artFrame('run',phase,[.62,.58,.58,.61,.59,.60][phase],66,face);
 }else{
  const s=pose===0?1+Math.sin(t*3.7)*.008:pose===2?1+clamp(-p.vy/900,-.055,.08):pose===1?.93:1;
  if(impact)c.translate(0,1.6);
  artFrame('courier',pose,[.68,.56,.62,.48][pose],[69,67,63,65][pose],face,s,pose===3?1.055:1);
 }
 c.restore();return true;
}
function paintCreature(a){
 if(!hasArt('menagerie'))return false;
 c.save();c.translate(a.x,a.y);
 const wisp=a.kind==='wisp', g=a.kind==='gargoyle', mobName=a.kind==='captain'?'SALTBOUND CAPTAIN':a.kind==='archivist'?'DROWNED ARCHIVIST':'ROOTBOUND KNIGHT';
 if(!wisp)oval(-1,2,g?26:40,5,'#050810b4');
 if(wisp){glow(-2,-24,62,'#9ee5e664');c.translate(0,-7);c.rotate(Math.sin(t*5+a.ox)*.108)}
 else if(!g&&a.wind){const col=a.kind==='archivist'?'#c796ff':'#ffb979';glow(a.face*15,-68,78,col+'79');c.rotate(-a.face*(.055+.045*a.wind));}
 else if(!g&&a.lock>1&&a.kind!=='archivist')c.rotate(a.face*.145);
 else if(g){c.translate(0,-Math.abs(Math.sin(t*12+a.ox))*1.8);c.rotate(Math.sin(t*9)*.032);}
 if(a.hit)c.filter='brightness(1.7) saturate(.78)';
 else if(a.kind==='archivist'&&!hasArt('wardens'))c.filter='hue-rotate(224deg) saturate(.95) brightness(1.2)';
 else if(a.kind==='captain'&&!hasArt('wardens'))c.filter='sepia(.7) saturate(1.5) brightness(1.06)';
 if((a.kind==='archivist'||a.kind==='captain')&&hasArt('wardens'))artFrame('wardens',a.kind==='captain'?0:1,.53,111,-a.face,1,1);
 else artFrame('menagerie',wisp?0:g?1:2,wisp?.23:g?.47:.57,wisp?36:g?62:107,-a.face,1,1);
 c.restore();
 if(!wisp&&!g&&(a.hit||Math.abs(p.x-a.x)<260)){
  c.fillStyle='#09131dc8';c.fillRect(a.x-44,a.y-128,88,5);
  c.fillStyle=a.kind==='archivist'?'#d3a6e6':'#dfae7c';c.fillRect(a.x-44,a.y-128,88*a.hp/(a.kind==='archivist'?10:a.kind==='captain'?9:8),5);
  label(mobName,a.x,a.y-136,'700 8px system-ui','#f2dabb');
 }
 return true;
}
function paintDragon(b){
 if(!hasArt('dragon'))return false;
 c.save();c.translate(b.x,b.y);
 oval(-9,2,103,8,'#03070bbd');
 const expect=b.state==='tell',rushing=b.state==='rush',recovery=b.state==='recover';
 if(expect||b.state==='breath')glow(b.face*101,-32,98,'#ffad5a73');
 if(b.hit)c.filter='brightness(1.5) saturate(.76)';
 if(expect)c.rotate(-b.face*.058);
 const sz=152+Math.sin(t*5.2)*2.8;
 artFrame('dragon',0,.44,sz,-b.face,rushing?.74:recovery?.89:expect?1.08:1,rushing?1.16:1);
 c.restore();
 if(expect||b.state==='breath'){glow(b.x+b.face*119,b.y-23,53,'#ffaa62b5');oval(b.x+b.face*119,b.y-22,6+Math.sin(t*26)*2.7,4,'#ffe2a8')}
 if(recovery&&!motionReduced)for(let j=0;j<4;j++){c.globalAlpha=.55;oval(b.x+b.face*(32+j*10),b.y-110-Math.sin(t*4+j)*8,1.8,1.8,'#ecbc7e');c.globalAlpha=1}
 return true;
}
