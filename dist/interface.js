'use strict';
const pane=$('pane'), paneTitle=$('paneTitle'), paneBody=$('paneBody');
let panelPrev=null;
function closePane(){
 if(pane.hidden)return false;
 pane.hidden=true;
 if(panelPrev&&typeof panelPrev.focus==='function')panelPrev.focus();
 return true;
}
function backInGame(){
 if(closePane())return true;
 if(active&&!won){pause();return true;}
 return false;
}
function showPane(kind){
 if(!pane.hidden&&kind==='journey'){closePane();return;}
 if(active&&!paused&&!won)pause();
 panelPrev=d.activeElement;
 pane.hidden=false;
 if(kind==='journey'){
  paneTitle.textContent='Journey';
  const previous=readSave()?.seen||[];
  const seals=active?gems.size:readSave()?.seals?.length||0;
  paneBody.innerHTML='<div class="kicker">'+seals+' / '+sealTotal+' tide seals recovered</div><ol class="route"></ol>';
  const list=paneBody.querySelector('ol');
  order.forEach((id,i)=>{const li=d.createElement('li'),num=d.createElement('span');num.textContent=String(i+1).padStart(2,'0');li.append(num);
   const known=visited.has(id)||previous.includes(id),here=room===id&&active;
   if(!known)li.className='unknown';if(here)li.className='here';
   li.append(d.createTextNode(known?rooms[id].name.split(' / ')[1]:'Uncharted'));list.append(li);
  });
 }else if(kind==='settings'){
  paneTitle.textContent='Audio mix';
  paneBody.innerHTML='<label class="mixrow">Music <input id="mixMusicSlider" type="range" min="0" max="100" aria-label="Music volume"><output id="mixMusicValue"></output></label><label class="mixrow">Effects <input id="mixSfxSlider" type="range" min="0" max="100" aria-label="Sound effects volume"><output id="mixSfxValue"></output></label><p>Changes are saved on this device.</p>';
  for(const [k,el] of [['music','Music'],['sfx','Sfx']]){
   const slider=$('mix'+el+'Slider'),out=$('mix'+el+'Value'), update=()=>{out.textContent=slider.value+'%';};
   slider.value=Math.round(soundPref[k]*100);update();
   slider.oninput=()=>{soundPref[k]=Number(slider.value)/100;update();try{localStorage.setItem('bellwake-mix',JSON.stringify(soundPref))}catch{}
    if(k==='music'&&tracks[musicId])tracks[musicId].volume=soundPref.music*.63;};
   slider.onchange=()=>{if(k==='sfx'){startAudio();effect('rest',.7)}};
  }
 }else{
  paneTitle.textContent='Controls';
  paneBody.innerHTML='<dl><dt>Move</dt><dd>Arrows or A/D · touch arrows</dd><dt>Jump</dt><dd>Space · Jump button. Find the Wind Rune to jump again in the air.</dd><dt>Slash</dt><dd>Z · Slash button</dd><dt>Dash</dt><dd>X or Left Shift · Dash button. The Tide Sigil grants air dash.</dd><dt>Rest</dt><dd>E · Rest near a lantern to heal and save</dd><dt>Journey</dt><dd>M · Journey in the pause menu</dd></dl>';
 }
 $('closePane').focus();
}
$('journey').onclick=()=>showPane('journey');$('settings').onclick=()=>showPane('settings');$('controls').onclick=()=>showPane('controls');$('closePane').onclick=closePane;
