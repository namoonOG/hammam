const tabs=document.querySelectorAll('.tab');
const pages=document.querySelectorAll('.page');
tabs.forEach(tab=>tab.addEventListener('click',()=>{
 const target=tab.dataset.page;
 tabs.forEach(item=>item.classList.toggle('active',item===tab));
 pages.forEach(page=>page.classList.toggle('active',page.id===`page-${target}`));
}));
const audio=document.getElementById('audio');
const list=document.getElementById('track-list');
const playButton=document.getElementById('play');
const progress=document.getElementById('progress');
const volume=document.getElementById('volume');
let tracks=[
 {name:'Пацаны из падиков',artist:'ТАТАРИН',file:'music/ТАТАРИН - Пацаны из падиков.mp3'},
 {name:'Shut up Chicken',artist:'El Capon',file:'music/El Capon Shut up Chicken.mp3'}
];
let currentIndex=-1;
function formatTime(seconds){
 if(!Number.isFinite(seconds)) return '0:00';
 return `${Math.floor(seconds/60)}:${Math.floor(seconds%60).toString().padStart(2,'0')}`;
}
function renderTracks(){
 list.innerHTML='';
 if(!tracks.length){
  list.innerHTML='<div class="no-tracks">Плейлист пока пуст. Добавь треки в список в script.js.</div>';
  return;
 }
 tracks.forEach((track,index)=>{
  const button=document.createElement('button');
  button.type='button';
  button.className=`track${index===currentIndex?' selected':''}`;
  button.innerHTML=`<span class="track-number">${String(index+1).padStart(2,'0')}</span><span class="track-label"></span>`;
  button.querySelector('.track-label').textContent=track.name;
  button.addEventListener('click',()=>loadTrack(index,true));
  list.appendChild(button);
 });
}
function loadTrack(index,autoplay=false){
 if(index<0||index>=tracks.length)return;
 currentIndex=index;
 audio.src=tracks[index].file;
 document.getElementById('current-title').textContent=tracks[index].name;
 document.getElementById('current-artist').textContent=tracks[index].artist||'MP3';
 document.getElementById('cover').textContent='♫';
 renderTracks();
 if(autoplay) audio.play().catch(()=>{});
 else playButton.textContent='▶';
}
playButton.addEventListener('click',()=>{
 if(currentIndex===-1&&tracks.length)loadTrack(0);
 if(currentIndex===-1)return;
 if(audio.paused)audio.play().catch(()=>{});
 else audio.pause();
});
document.getElementById('prev').addEventListener('click',()=>{
 if(tracks.length)loadTrack((currentIndex-1+tracks.length)%tracks.length,true);
});
document.getElementById('next').addEventListener('click',()=>{
 if(tracks.length)loadTrack((currentIndex+1)%tracks.length,true);
});
audio.addEventListener('play',()=>playButton.textContent='Ⅱ');
audio.addEventListener('pause',()=>playButton.textContent='▶');
audio.addEventListener('timeupdate',()=>{
 if(!audio.duration)return;
 progress.value=audio.currentTime/audio.duration*100;
 document.getElementById('current-time').textContent=formatTime(audio.currentTime);
 document.getElementById('duration').textContent=formatTime(audio.duration);
});
audio.addEventListener('loadedmetadata',()=>{
 document.getElementById('duration').textContent=formatTime(audio.duration);
 progress.value=0;
});
audio.addEventListener('ended',()=>{
 if(tracks.length)loadTrack((currentIndex+1)%tracks.length,true);
});
progress.addEventListener('input',()=>{
 if(audio.duration)audio.currentTime=Number(progress.value)/100*audio.duration;
});
volume.addEventListener('input',()=>audio.volume=Number(volume.value));
audio.volume=Number(volume.value);
renderTracks();

