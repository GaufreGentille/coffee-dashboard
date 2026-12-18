// Visual-only celebration. No access to the draw engine or ownership.
// One canvas for exceptional paper confetti: ballistic launch, air drag,
// flutter and independent 3D-like tumbling. No changes to the card or loot.
function exceptionalConfetti(canvas,bounds,card,x,y){
 const ctx=canvas.getContext('2d',{alpha:true});if(!ctx)return ()=>{};
 const w=bounds.width,h=bounds.height,dpr=Math.min(2,window.devicePixelRatio||1);
 canvas.width=Math.max(1,Math.round(w*dpr));canvas.height=Math.max(1,Math.round(h*dpr));
 ctx.setTransform(dpr,0,0,dpr,0,0);
 const rand=(a,b)=>a+Math.random()*(b-a),palette=['#da5d16','#07172b','#f4ede3','#da5d16','#f4ede3'];
 const scale=Math.max(.65,Math.min(1.12,w/700)),mobile=w<480,particles=[];
 function paper(px,py,vx,vy,born,kind){
  const spark=kind==='spark',width=rand(spark?3:6,spark?7:12)*scale;
  particles.push({x:px,y:py,vx,vy,born,kind,width,height:width*rand(.55,1.55),angle:rand(0,Math.PI*2),spin:rand(-5.5,5.5),pitch:rand(0,6.28),pitchSpeed:rand(4,11)*(Math.random()<.5?-1:1),phase:rand(0,6.28),flutter:rand(12,48),frequency:rand(2,5),gravity:rand(145,235),drag:rand(.46,.85),color:palette[Math.floor(rand(0,palette.length))],life:spark?rand(.75,1.5):rand(2.4,3.55)});
 }
 // Twin fountains at the upper sides of the card. Paper rises then falls.
 const count=mobile?62:86;
 for(let i=0;i<count;i++){
  const side=i%2===0?-1:1,angle=rand(-1.35,-.28),speed=rand(190,420)*scale;
  paper(x+side*card.width*.34+rand(-12,12),y-card.height*.09+rand(-24,24),side*Math.cos(angle)*speed,Math.sin(angle)*speed,rand(0,.14),'paper');
 }
 // A delayed shower descends from the upper edge across the scene.
 for(let i=0;i<(mobile?30:44);i++){
  paper(rand(w*.08,w*.92),rand(-28,12),rand(-36,36),rand(8,70),rand(.38,1.02),'rain');
 }
 for(let i=0;i<(mobile?9:14);i++){
  const a=rand(0,Math.PI*2),v=rand(85,240);
  paper(x+Math.cos(a)*card.width*.28,y+Math.sin(a)*card.height*.22,Math.cos(a)*v,Math.sin(a)*v-45,rand(0,.19),'spark');
 }
 let raf=0,start=null,last=null,stopped=false;
 function frame(now){
  if(stopped)return;if(start===null){start=now;last=now;}
  const t=(now-start)/1000,dt=Math.min(.04,(now-last)/1000);last=now;
  ctx.clearRect(0,0,w,h);
  for(const p of particles){
   const age=t-p.born;if(age<0||age>p.life)continue;
   const step=Math.min(dt,Math.max(0,age));
   const drag=Math.exp(-p.drag*step);
   p.vx*=drag;p.vy=p.vy*drag+p.gravity*step;
   p.x+=(p.vx+Math.sin(age*p.frequency+p.phase)*p.flutter)*step;p.y+=p.vy*step;
   p.angle+=p.spin*step;p.pitch+=p.pitchSpeed*step;
   if(p.y>h+30||p.x<-40||p.x>w+40)continue;
   const alpha=Math.min(1,age/.07,Math.max(0,(p.life-age)/.4));
   ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);ctx.globalAlpha=alpha;
   if(p.kind==='spark'){
    ctx.fillStyle='#fff8e9';ctx.shadowColor='#da5d16';ctx.shadowBlur=5;
    const s=p.width;ctx.beginPath();ctx.moveTo(0,-s);ctx.lineTo(s*.19,-s*.19);ctx.lineTo(s,0);ctx.lineTo(s*.19,s*.19);ctx.lineTo(0,s);ctx.lineTo(-s*.19,s*.19);ctx.lineTo(-s,0);ctx.lineTo(-s*.19,-s*.19);ctx.closePath();ctx.fill();
   }else{
    // Alternating face / edge makes each piece look like tumbling paper.
    const facing=Math.cos(p.pitch),fold=Math.max(.10,Math.abs(facing));
    ctx.scale(fold,1);ctx.fillStyle=facing>0?p.color:(p.color==='#07172b'?'#46515d':p.color==='#da5d16'?'#f2a462':'#e0d4c3');
    ctx.fillRect(-p.width/2,-p.height/2,p.width,p.height);
    if(p.color==='#f4ede3'){ctx.strokeStyle='#07172b36';ctx.lineWidth=.55;ctx.strokeRect(-p.width/2,-p.height/2,p.width,p.height);}
   }
   ctx.restore();
  }
  if(t<4.65)raf=requestAnimationFrame(frame);else ctx.clearRect(0,0,w,h);
 }
 raf=requestAnimationFrame(frame);
 return ()=>{stopped=true;cancelAnimationFrame(raf);ctx.clearRect(0,0,w,h);};
}

export function createCelebration(stage){
 let layer=null,timer=0,stopCanvas=null;
 function clear(){clearTimeout(timer);if(stopCanvas){stopCanvas();stopCanvas=null;}if(layer){for(const a of layer.getAnimations?.({subtree:true})||[])a.cancel();layer.remove();layer=null;}}
 function play(target,tier){
  clear();if(tier<3||!target)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bounds=stage.getBoundingClientRect(),card=target.getBoundingClientRect(),x=card.left+card.width/2-bounds.left,y=card.top+card.height/2-bounds.top;
  const exceptional=tier===5,scale=Math.min(1,Math.max(.55,bounds.width/620));
  layer=document.createElement('div');layer.className='kd-celebration '+(exceptional?'is-exceptional':'is-very-rare');layer.setAttribute('aria-hidden','true');
  layer.style.setProperty('--fx-x',x+'px');layer.style.setProperty('--fx-y',y+'px');layer.style.setProperty('--fx-radius',Math.max(120,card.width*.86)+'px');
  const halo=document.createElement('div');halo.className='kd-fx-halo';layer.append(halo);
  const title=document.createElement('div');title.className='kd-fx-title';title.textContent=exceptional?'Obscure':tier===4?'Full Art':'Emboss';layer.append(title);
  if(!reduced&&exceptional){
   const canvas=document.createElement('canvas');canvas.className='kd-fx-paper-canvas';layer.insertBefore(canvas,title);
   stopCanvas=exceptionalConfetti(canvas,bounds,card,x,y);
  }else if(!reduced){
   const fragment=document.createDocumentFragment(),n=22;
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
  stage.append(layer);timer=setTimeout(clear,reduced?1300:exceptional?4800:1850);
 }
 return {play,clear};
}
