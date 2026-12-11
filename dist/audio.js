'use strict';
const cache=Object.create(null), tracks=[];
let musicId=-1, audioStarted=false, soundCursor=0;
const names=['slash','hit','break','dash','jump','land','step','hurt','fire','roar','tell','seal','sigil','rest','return','victory'];
if(typeof Audio==='function'){
 for(const n of names){const a=new Audio('audio/'+n+'.ogg');a.preload='auto';cache[n]=a;}
 for(const n of ['undertow','vesper','first-dawn']){const a=new Audio('audio/'+n+'.ogg');a.loop=true;a.preload='metadata';tracks.push(a);}
}
const voices=[];
function audioKick(){
 audioStarted=true;
}
function effect(id,volume=1){
 if(!audioStarted||mute||!cache[id])return;
 while(voices.length&&voices[0].ended)voices.shift();
 if(voices.length>=12){const v=voices.shift();v.pause();}
 const a=cache[id].cloneNode();a.volume=Math.min(1,volume*.81);a.playbackRate=id==='step'?.91+(++soundCursor%4)*.052:1;
 voices.push(a);a.play()?.catch(()=>{});
}
function mixMusic(n,battle=false){
 const idx=battle?1:n>=5?2:0;
 if(!audioStarted||mute||!tracks.length)return;
 if(musicId!==idx){tracks.forEach((a,i)=>{if(i!==idx)a.pause()});musicId=idx;}
 const a=tracks[idx];
 a.volume=battle?.50:.47;
 if(a.paused)a.play()?.catch(()=>{});
}
