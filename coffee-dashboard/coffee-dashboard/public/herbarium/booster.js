import {mountCards} from '/atlas-genetique/atlas-cards.js?v=32';
import {drawPack,tiers} from './booster-loot.js?v=1';
const q=id=>document.getElementById(id);
const stage=q('booster-stage'),pack=q('pack'),wrap=q('pack-wrap'),body=q('pack-body'),top=q('pack-top'),peel=q('pack-peel'),rear=q('pack-rear'),flex=q('opening-flex'),stack=q('stack'),handle=q('tear-handle'),root=q('reveal-root'),primary=q('primary'),skip=q('skip'),reset=q('reset'),label=q('reveal-label'),speed=q('opening-speed'),guarantee=q('guarantee');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches, template=root.innerHTML;
let rows=[],pulls=[],items=[],index=-1,state='sealed',opens=0,owned=new Map(),dialog=null,drag=null,progress=0,animating=false;
const controls=[speed,guarantee,flex],ease='cubic-bezier(.22,.75,.22,1)';
const duration=n=>reduced?1:n*Number(speed.value);
async function motion(el,keyframes,ms,options={}){if(!el.animate){Object.assign(el.style,keyframes.at(-1));return;}const animation=el.animate(keyframes,{duration:duration(ms),easing:ease,fill:'forwards',...options});try{await animation.finished;Object.assign(el.style,keyframes.at(-1));}finally{animation.cancel();}}
function setState(s){state=s;stage.dataset.state=s;controls.forEach(x=>x.disabled=['opening','reveal','ready'].includes(s));}
function update(){q('session-count').textContent=opens+' ouverture(s) · '+owned.size+' carte(s) unique(s)';q('pack-count').textContent=state==='sealed'?'1':'0';q('steps').replaceChildren(...Array.from({length:5},(_,i)=>{const a=document.createElement('i');if(i<=index)a.className='done';return a}));}
function clean(){if(dialog){dialog.remove();dialog=null;}root.innerHTML=template;items=[];}
// The foil is a lightweight articulated surface. All bands reuse the same printed art.
const seam=[[0,88],[8,93],[15,84],[23,95],[33,87],[43,96],[54,84],[65,91],[77,83],[89,95],[100,88]];
function seamAt(x){for(let i=1;i<seam.length;i++){if(x<=seam[i][0]){const [a,b]=seam[i-1],[c,d]=seam[i];return b+(d-b)*(x-a)/(c-a);}}return 88;}
function fragment(a,b){const edge=[[a,seamAt(a)],...seam.filter(([x])=>x>a&&x<b),[b,seamAt(b)]].reverse();return 'polygon('+[a+'% 0%',b+'% 0%',...edge.map(([x,y])=>x+'% '+y+'%')].join(',')+')';}
const radians=n=>n*Math.PI/180,clamp=n=>Math.max(0,Math.min(1,n));
const bandCount=10,segmentCount=12, bands=[],segments=[];
const print=body.cloneNode(true), seal=top.cloneNode(true);
print.removeAttribute('id');seal.removeAttribute('id');body.replaceChildren();body.classList.add('pack-flex');
for(let i=0;i<bandCount;i++){const band=document.createElement('div'),inner=print.cloneNode(true);band.className='pack-band';band.append(inner);body.append(band);bands.push({band,inner});}
peel.replaceChildren();for(let i=0;i<segmentCount;i++){const band=document.createElement('div'),inner=seal.cloneNode(true);band.className='peel-segment';band.append(inner);peel.append(band);segments.push({band,inner});}
let bend=0,bendTarget=0,bendVelocity=0,bendRAF=0,lastBend=0;
function bodySurface(amount){
 const height=pack.clientHeight||316,step=height/bandCount;
 let y=0,z=5;
 for(let i=0;i<bandCount;i++){const {band,inner}=bands[i],u=(i+.5)/bandCount, angle=amount*(20*Math.exp(-u*4)*Math.cos(u*7)+4*Math.sin(u*Math.PI))*Number(flex.value);
 band.style.top='0';band.style.height=(step+.8)+'px';band.style.transform='translate3d(0,'+y+'px,'+z+'px) rotateX('+angle+'deg)';
 inner.style.height=height+'px';inner.style.top=(-i*step)+'px';inner.style.clipPath='none';
 // Top edge and printed content are continuous in the undeformed pose.
 inner.style.clipPath='polygon(0 10%,8% 10.6%,15% 9.5%,23% 10.8%,33% 10%,43% 11%,54% 9.6%,65% 10.4%,77% 9.5%,89% 10.8%,100% 10%,100% 100%,0 100%)';
 y+=step*Math.cos(radians(angle));z+=step*Math.sin(radians(angle));
 }
}
function curlSurface(t,flop=0){
 const width=pack.clientWidth||218,cut=t*width,step=width/segmentCount,soft=Number(flex.value);
 let x=cut,z=6,y=-2;
 // Build backwards from the tear front, bending each piece around a different axis.
 for(let i=segmentCount-1;i>=0;i--){const {band,inner}=segments[i],left=i*step,len=Math.min(step,cut-left);
 if(len<=.05){band.hidden=true;continue;}band.hidden=false;
 const u=(cut-left-len/2)/Math.max(cut,1),angle=soft*(22+72*u+17*Math.sin(u*5+flop*.09))*Math.min(1,t*3),roll=soft*(-8-24*u+flop*Math.sin(u*Math.PI));
 x-=len*Math.cos(radians(angle));z+=len*Math.sin(radians(angle));y-=len*Math.sin(radians(roll))*.45;
 band.style.width=(len+.35)+'px';band.style.transform='translate3d('+x+'px,'+y+'px,'+z+'px) rotateY('+angle+'deg) rotateZ('+roll+'deg)';
 inner.style.width=width+'px';inner.style.left=(-left)+'px';
 // Clip each fragment in the original print coordinates, including its irregular lower edge.
 inner.style.clipPath=fragment(left/width*100,(left+len)/width*100);
 }
}
function tickBend(now){const dt=Math.min(.035,Math.max(.001,(now-(lastBend||now-16))/1000));lastBend=now;
 bendVelocity+=(bendTarget-bend)*125*dt;bendVelocity*=Math.exp(-12*dt);bend+=bendVelocity*dt;
 bodySurface(bend);if(Math.abs(bendTarget-bend)+Math.abs(bendVelocity)>.003){bendRAF=requestAnimationFrame(tickBend);}else{bend=bendTarget;bodySurface(bend);bendRAF=0;lastBend=0;}}
function setBend(value){bendTarget=value;if(reduced){bend=value;bodySurface(bend);return;}if(!bendRAF)bendRAF=requestAnimationFrame(tickBend);}
function setTear(t){progress=clamp(t);pack.style.setProperty('--tear',progress);const cut=progress*100;top.style.visibility=progress>=1?'hidden':'visible';top.style.clipPath=fragment(cut,100);peel.style.visibility=progress>0?'visible':'hidden';curlSurface(progress);setBend(progress*(1-progress)*2.8+progress*.18);pack.style.transform='rotateY('+(-progress*9)+'deg) rotateX('+(progress*4)+'deg) rotateZ('+(-progress*2)+'deg)';}
async function releaseSeal(){
 const soft=Number(flex.value);
 if(reduced){peel.style.visibility='hidden';return;}
 const start=performance.now(),ms=duration(760);
 await new Promise(resolve=>{function frame(now){const t=clamp((now-start)/ms),s=t*t*(3-2*t);
 curlSurface(1,Math.sin(t*Math.PI*4)*24*(1-t)*soft);
 peel.style.transform='translate3d('+(s*185)+'px,'+(-Math.sin(t*Math.PI)*42-s*78)+'px,'+(Math.sin(t*Math.PI)*55)+'px) rotateZ('+(s*42)+'deg) rotateX('+(Math.sin(t*Math.PI)*35)+'deg)';
 // Preserve the material's 3D depth until the fragment has left the scene.
 if(t<1)requestAnimationFrame(frame);else{peel.style.visibility='hidden';resolve();}}requestAnimationFrame(frame);});
}
function sealed(){clean();pulls=[];index=-1;drag=null;animating=false;setState('sealed');for(const el of [pack,top,peel,body,stack,rear]){el.getAnimations?.().forEach(a=>a.cancel());el.removeAttribute('style');}for(const c of stack.children){c.getAnimations?.().forEach(a=>a.cancel());c.removeAttribute('style');}if(bendRAF)cancelAnimationFrame(bendRAF);bendRAF=0;lastBend=0;bend=bendTarget=bendVelocity=0;bodySurface(0);setTear(0);handle.hidden=false;handle.disabled=false;wrap.hidden=false;root.hidden=true;primary.hidden=false;primary.disabled=false;primary.textContent='Ouvrir le booster →';skip.hidden=true;reset.hidden=true;q('pack-hint').textContent='Glissez de gauche à droite pour ouvrir le paquet.';label.textContent='Votre booster est prêt.';update();}
function renderPulls(){const before=new Set(document.querySelectorAll('.tcg-dialog'));mountCards(root,{rows:pulls.map(p=>p.row)},id=>{location.href='/atlas-genetique/?cultivar='+encodeURIComponent(id)+'#detail'});dialog=[...document.querySelectorAll('.tcg-dialog')].find(x=>!before.has(x));const grid=root.querySelector('.tcg-grid');const byId=new Map([...grid.children].map(item=>[item.querySelector('.tcg-card').dataset.cultivar,item]));items=pulls.map(({row,tier})=>{const item=byId.get(row.id);if(!item)throw Error('Carte absente du rendu');item.dataset.tier=String(tier);const tag=document.createElement('p');tag.className='booster-tier';tag.dataset.tier=String(tier);tag.textContent='Tirage · '+tiers[tier];item.append(tag);item.hidden=true;return item;});grid.replaceChildren(...items);}
function cover(item){const c=document.createElement('div');c.className='card-back booster-card-cover';c.setAttribute('aria-hidden','true');c.innerHTML='<span>KS / 01</span><b>Herbarium<i>.</i></b><small>COFFEA</small>';return c;}
function makeRig(item){const stage=item.querySelector('.tcg-stage'),rig=document.createElement('div');rig.className='booster-flip-rig';stage.replaceWith(rig);rig.append(stage,cover(item));for(const side of ['left','right']){const edge=document.createElement('i');edge.className='card-edge '+side;edge.setAttribute('aria-hidden','true');rig.append(edge);}rig.style.setProperty('--edge-half',(rig.clientWidth/2)+'px');return {rig,stage};}
async function show(i){
 if(animating)return;animating=true;index=i;setState('reveal');primary.disabled=true;skip.disabled=true;
 for(const [j,item] of items.entries()){item.hidden=j!==i;item.style.transform='';}
 const item=items[i],{rig,stage:front}=makeRig(item),card=item.querySelector('.tcg-card');item.querySelector('.booster-tier').hidden=true;card.disabled=true;label.textContent='Carte '+(i+1)+' sur 5';
 // One continuous rotation of both faces. At 90° the camera sees the actual thin edge.
 try{
 await motion(item,[{transform:'translate3d(38px,85px,-90px) rotateZ(9deg) scale(.83)',opacity:'0'},{transform:'translate3d(0,-13px,18px) rotateZ(-2deg) scale(1.015)',opacity:'1',offset:.72},{transform:'translate3d(0,0,0) rotateZ(0deg) scale(1)',opacity:'1'}],430);
 await motion(rig,[{transform:'translateZ(0px) rotateY(0deg)',offset:0},{transform:'translateZ(25px) rotateY(40deg)',offset:.28},{transform:'translateZ(40px) rotateY(90deg)',offset:.5},{transform:'translateZ(22px) rotateY(146deg)',offset:.76},{transform:'translateZ(0px) rotateY(180deg)',offset:1}],850,{easing:'cubic-bezier(.42,0,.58,1)'});
 }finally{rig.replaceWith(front);card.disabled=false;item.querySelector('.booster-tier').hidden=false;animating=false;}
 const {row,tier}=pulls[i];label.textContent='Carte '+(i+1)+' sur 5 · '+(row.collectible.name||row.name)+' · '+tiers[tier];primary.hidden=false;primary.disabled=false;primary.textContent=i===4?'Voir les cinq cartes →':'Carte suivante →';skip.hidden=i===4;skip.disabled=false;update();
}
async function summary(){if(animating)return;animating=true;index=4;setState('summary');primary.hidden=true;skip.hidden=true;label.textContent='Votre tirage · Cinq cartes';for(const item of items){item.hidden=false;item.querySelector('.booster-card-cover')?.remove();item.querySelector('.booster-tier').hidden=false;}await Promise.all(items.map((item,i)=>motion(item,[{transform:'translateY(25px) rotateZ('+((i-2)*5)+'deg)',opacity:'0'},{transform:'none',opacity:'1'}],380,{delay:duration(i*75)})));reset.hidden=false;animating=false;update();}
async function open(){if(state!=='sealed')return;setState('opening');primary.disabled=true;handle.disabled=true;label.textContent='Ouverture du booster…';try{pulls=drawPack(rows,{guarantee:guarantee.checked});renderPulls();const from=progress;await new Promise(resolve=>{if(reduced){setTear(1);resolve();return;}const start=performance.now();function frame(now){const t=Math.min(1,(now-start)/duration(Math.max(100,480*(1-from))));setTear(from+(1-from)*(1-Math.pow(1-t,2)));if(t<1)requestAnimationFrame(frame);else resolve();}requestAnimationFrame(frame);});handle.hidden=true;stack.style.visibility='visible';q('pack-hint').textContent='';await releaseSeal();setBend(.75);await Promise.all([motion(stack,[{transform:'translate3d(0,0,2px)'},{transform:'translate3d(-9px,-97px,22px) rotateZ(-6deg)',offset:.65},{transform:'translate3d(0,-46px,10px) rotateZ(0deg)'}],920),motion(body,[{transform:'translate3d(0,0,0)'},{transform:'translate3d(6px,100px,18px) rotateX(18deg) rotateZ(-4deg)',offset:.55},{transform:'translate3d(35px,250px,45px) rotateX(42deg) rotateZ(-18deg)'}],920),motion(rear,[{transform:'translateZ(-8px)'},{transform:'translate3d(6px,100px,10px) rotateX(18deg) rotateZ(-4deg)',offset:.55},{transform:'translate3d(35px,250px,37px) rotateX(42deg) rotateZ(-18deg)'}],920)]);body.style.visibility='hidden';rear.style.visibility='hidden';setBend(0);await Promise.all([...stack.children].map((c,i)=>motion(c,[{transform:'translate3d('+((4-i)*2)+'px,'+(-(4-i)*2)+'px,'+i+'px)'},{transform:'translate3d('+((i-2)*19)+'px,'+(-i*3)+'px,'+i+'px) rotateZ('+((i-2)*10)+'deg)'}],430,{delay:duration(i*35)})));opens++;for(const {row} of pulls)owned.set(row.id,(owned.get(row.id)||0)+1);setState('ready');label.textContent='Les cinq cartes sont prêtes à être révélées.';primary.disabled=false;primary.textContent='Révéler la première carte →';skip.hidden=false;update();}catch(err){console.error(err);sealed();label.textContent='Impossible de préparer le booster. Réessayez.';}}
function startReveal(all=false){wrap.hidden=true;root.hidden=false;if(all)summary();else show(0);}
primary.addEventListener('click',()=>{if(state==='sealed')open();else if(state==='ready')startReveal();else if(state==='reveal'){if(index===4)summary();else show(index+1);}});
handle.addEventListener('pointerdown',e=>{if(state!=='sealed'||drag!==null)return;drag={id:e.pointerId,x:e.clientX,initial:progress};handle.setPointerCapture(e.pointerId);});
handle.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId||state!=='sealed')return;setTear(drag.initial+(e.clientX-drag.x)/pack.clientWidth);if(progress>=.96){drag=null;open();}});
handle.addEventListener('pointerup',e=>{if(!drag||drag.id!==e.pointerId)return;drag=null;if(progress>.8)open();else setBend(progress*.18);});
handle.addEventListener('pointercancel',()=>{drag=null;setBend(progress*.18);});flex.addEventListener('change',()=>{if(state==='sealed')setTear(progress);});handle.addEventListener('click',e=>{if(e.detail===0)open();});
skip.addEventListener('click',()=>{if(state==='ready')startReveal(true);else if(state==='reveal')summary();});reset.addEventListener('click',sealed);
try{if(location.hostname!=='deploy-preview-13--kissasoko.netlify.app'&&!['localhost','127.0.0.1'].includes(location.hostname))throw Error('Atelier accessible uniquement sur la prévisualisation.');const response=await fetch('/atlas-genetique/data.json?v=33');if(!response.ok)throw Error('Catalogue indisponible');const data=await response.json();rows=data.rows.filter(r=>r.collectible?.art?.preview);if(rows.length<5)throw Error('Catalogue insuffisant');q('lab').hidden=false;q('lab-error').hidden=true;sealed();}catch(err){q('lab-error').textContent=err.message;console.error(err);}
