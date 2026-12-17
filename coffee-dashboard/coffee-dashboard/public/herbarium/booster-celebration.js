// Visual-only celebration. No access to the draw engine or ownership.
export function createCelebration(stage){
 let layer=null,timer=0;
 function clear(){clearTimeout(timer);if(layer){for(const a of layer.getAnimations?.({subtree:true})||[])a.cancel();layer.remove();layer=null;}}
 function play(target,tier){
  clear();if(tier<3||!target)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bounds=stage.getBoundingClientRect(),card=target.getBoundingClientRect(),x=card.left+card.width/2-bounds.left,y=card.top+card.height/2-bounds.top;
  const exceptional=tier===4,scale=Math.min(1,Math.max(.55,bounds.width/620));
  layer=document.createElement('div');layer.className='kd-celebration '+(exceptional?'is-exceptional':'is-very-rare');layer.setAttribute('aria-hidden','true');
  layer.style.setProperty('--fx-x',x+'px');layer.style.setProperty('--fx-y',y+'px');layer.style.setProperty('--fx-radius',Math.max(120,card.width*.86)+'px');
  const halo=document.createElement('div');halo.className='kd-fx-halo';layer.append(halo);
  const title=document.createElement('div');title.className='kd-fx-title';title.textContent=exceptional?'Exceptionnelle':'Très rare';layer.append(title);
  if(!reduced){
   const fragment=document.createDocumentFragment(),n=exceptional?64:22;
   const palette=['#da5d16','#f4ede3','#07172b','#f2a462','#fff8e9'];
   for(let i=0;i<n;i++){
    const angle=(i/n)*Math.PI*2+(Math.random()-.5)*.24,reach=(exceptional?155:105)+Math.random()*(exceptional?180:90);
    const dx=Math.cos(angle)*reach*scale,dy=Math.sin(angle)*reach*scale;
    const piece=document.createElement('i');piece.className='kd-fx-particle '+(i%5===0?'is-spark':'');
    piece.style.setProperty('--particle-color',palette[i%palette.length]);piece.style.setProperty('--particle-size',(4+Math.random()*5)*scale+'px');
    piece.style.setProperty('--dx',dx+'px');piece.style.setProperty('--dy',dy+'px');
    piece.style.setProperty('--fall-x',dx*1.24+'px');piece.style.setProperty('--fall-y',dy+90+Math.random()*65+'px');
    piece.style.setProperty('--spin',(Math.random()-.5)*650+'deg');piece.style.setProperty('--delay',Math.random()*95+'ms');piece.style.setProperty('--life',(exceptional?1500:970)+Math.random()*450+'ms');
    fragment.append(piece);
   }
   layer.append(fragment);
  }
  stage.append(layer);timer=setTimeout(clear,reduced?1300:exceptional?2700:1850);
 }
 return {play,clear};
}
