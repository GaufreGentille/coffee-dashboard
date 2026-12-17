import {mountCards} from '/atlas-genetique/atlas-cards.js?v=35';
import {drawPack,tiers,demoTier} from './booster-loot.js?v=2';
import {createCelebration} from './booster-celebration.js?v=3';
const q=id=>document.getElementById(id);
const collectionSession=new URLSearchParams(location.search).get('collection');
const collectionMode=Boolean(collectionSession&&window.parent!==window);
function collectionDraw(){
 const request=crypto.randomUUID();
 return new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>{window.removeEventListener('message',receive);reject(Error('Réponse indisponible. Réessayez le même booster.'));},20000);
  function receive(event){
   if(event.origin!==location.origin||event.source!==window.parent||event.data?.type!=='kohidex-result'||event.data.session!==collectionSession||event.data.request!==request)return;
   clearTimeout(timer);window.removeEventListener('message',receive);
   if(event.data.error){reject(Error(event.data.error));return;}
   const pulls=event.data.pulls;
   if(!Array.isArray(pulls)||pulls.length!==5||new Set(pulls.map(x=>x.id)).size!==5||pulls.some(x=>!Number.isInteger(x.tier)||x.tier<0||x.tier>5||!rows.some(r=>r.id===x.id))){reject(Error('Tirage incompatible avec le catalogue.'));return;}
   resolve(pulls.map(x=>({row:rows.find(r=>r.id===x.id),tier:x.tier})));
  }
  window.addEventListener('message',receive);window.parent.postMessage({type:'kohidex-open',session:collectionSession,request},location.origin);
 });
}
const stage=q('booster-stage'),pack=q('pack'),wrap=q('pack-wrap'),body=q('pack-body'),top=q('pack-top'),peel=q('pack-peel'),rear=q('pack-rear'),flex=q('opening-flex'),stack=q('stack'),handle=q('tear-handle'),root=q('reveal-root'),primary=q('primary'),skip=q('skip'),reset=q('reset'),label=q('reveal-label'),speed=q('opening-speed'),guarantee=q('guarantee');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches, template=root.innerHTML;
const celebration=createCelebration(stage),revealed=new Set();let forceExceptional=false;
const testRare=q('test-exceptional');
function testDraw(){const result=drawPack(rows,{guarantee:true});if(!result.some(p=>p.tier===5)){const candidates=rows.filter(row=>demoTier(row)===5&&!result.some(p=>p.row.id===row.id));if(!candidates.length)throw Error('Aucune carte exceptionnelle disponible');result[4]={row:candidates[Math.floor(Math.random()*candidates.length)],tier:5};}return result;}
let rows=[],pulls=[],items=[],index=-1,state='sealed',opens=0,owned=new Map(),dialog=null,drag=null,progress=0,animating=false;
const controls=[speed,guarantee,flex],ease='cubic-bezier(.22,.75,.22,1)';
const duration=n=>reduced?1:n*Number(speed.value);
async function motion(el,keyframes,ms,options={}){if(!el.animate){Object.assign(el.style,keyframes.at(-1));return;}const animation=el.animate(keyframes,{duration:duration(ms),easing:ease,fill:'forwards',...options});try{await animation.finished;Object.assign(el.style,keyframes.at(-1));}finally{animation.cancel();}}
function setState(s){state=s;stage.dataset.state=s;controls.forEach(x=>x.disabled=['opening','reveal','ready'].includes(s));}
function update(){q('session-count').textContent=opens+' ouverture(s) · '+owned.size+' carte(s) unique(s)';q('pack-count').textContent=state==='sealed'?'1':'0';q('steps').replaceChildren(...Array.from({length:5},(_,i)=>{const a=document.createElement('i');if(i<=index)a.className='done';return a}));}
function clean(){if(dialog){dialog.remove();dialog=null;}root.innerHTML=template;items=[];}
// One continuous SVG surface, with a matching cut on the printed body.
const W=218,SEAL_REFERENCE_H=316,clamp=n=>Math.max(0,Math.min(1,n));
const seam=[[0,10],[8,10.6],[15,9.5],[23,10.8],[33,10],[43,11],[54,9.6],[65,10.4],[77,9.5],[89,10.8],[100,10]].map(([x,y])=>[x*W/100,y*SEAL_REFERENCE_H/100]);
const fixedShape=q('seal-fixed-shape'),fixedClip=q('seal-fixed-clip-path'),fixedCrimp=q('seal-fixed-crimp'),curlShape=q('seal-curl-shape'),curlClip=q('seal-curl-clip-path'),curlCrimp=q('seal-curl-crimp'),baseline=q('seal-curl-baseline');
const fixedCrimpPath=Array.from({length:73},(_,i)=>'M'+(i*3+.5)+' 1v12').join(' ');fixedCrimp.setAttribute('d',fixedCrimpPath);
let target=0,tearRAF=0,previousFrame=0,velocity=0;
function seamAt(x){for(let i=1;i<seam.length;i++){if(x<=seam[i][0]){const [a,b]=seam[i-1],[c,d]=seam[i];return b+(d-b)*(x-a)/(c-a);}}return seam.at(-1)[1];}
function point(x,y){return x.toFixed(2)+' '+y.toFixed(2);}
function line(points){return points.map(([x,y],i)=>(i?'L':'M')+point(x,y)).join(' ');}
function curvedMap(x,y,cut,flop=0){
 // The two edges share a smooth deformation field. At the tear front, displacement is zero.
 const d=Math.max(0,cut-x),u=d/Math.max(cut,1),strength=Number(flex.value);
 const curl=(.18+.82*Math.min(1,cut/95))*strength;
 const angle=Math.min(1.45,curl*(.75*u+.45*u*u));
 const cx=x+d*(1-Math.cos(angle))*.65;
 const cy=y-(10*u+22*u*u)*curl+flop*Math.sin(u*Math.PI)*u;
 const widthScale=1-.12*curl*u*u;
 return [cx+(y-16)*Math.sin(angle)*.18,cy+(y-16)*(widthScale-1)];
}
function drawSeal(t,flop=0){
 progress=clamp(t);const cut=W*progress;pack.style.setProperty('--tear',progress);
 const rest=[[cut,0],[W,0],[W,seamAt(W)+.65],...seam.filter(([x])=>x>cut&&x<W).reverse().map(([x,y])=>[x,y+.65]),[cut,seamAt(cut)+.65]];
 const fd=line(rest)+'Z';fixedShape.setAttribute('d',fd);fixedClip.setAttribute('d',fd);top.style.visibility=progress>=.9999?'hidden':'visible';
 peel.style.visibility=progress>.0001?'visible':'hidden';
 if(cut>.01){
 const xs=[0,...Array.from({length:48},(_,i)=>cut*(i+1)/48)];
 const upper=xs.map(x=>curvedMap(x,0,cut,flop));
 const lower=[0,...seam.filter(([x])=>x>0&&x<cut).map(([x])=>x),...xs.slice(1,-1),cut].sort((a,b)=>a-b).reverse().map(x=>curvedMap(x,seamAt(x)+.65,cut,flop));
 const cd=line([...upper,...lower])+'Z';curlShape.setAttribute('d',cd);curlClip.setAttribute('d',cd);
 let crimp='';for(let x=.5;x<cut;x+=3){const a=curvedMap(x,1,cut,flop),b=curvedMap(x,13,cut,flop);crimp+='M'+point(...a)+'L'+point(...b)+' ';}curlCrimp.setAttribute('d',crimp);
 // Keep the text centered in the original full-width print; clip it to the torn fragment.
 const textLine=Array.from({length:49},(_,i)=>curvedMap(W*i/48,24,cut,flop));baseline.setAttribute('d',line(textLine));
 }
 if(state==='sealed'||state==='opening')pack.style.transform='rotateY('+(-progress*5)+'deg) rotateX('+(progress*2)+'deg) rotateZ('+(-progress*1.4)+'deg)';
}
function tickTear(now){const dt=Math.min(.04,Math.max(.001,(now-(previousFrame||now-16))/1000));previousFrame=now;
 velocity+=(target-progress)*180*dt;velocity*=Math.exp(-23*dt);
 const next=clamp(progress+velocity*dt);drawSeal(next);
 if(Math.abs(target-progress)+Math.abs(velocity)>.0005){tearRAF=requestAnimationFrame(tickTear);}else{drawSeal(target);tearRAF=0;previousFrame=0;velocity=0;}}
function stopTear(){if(tearRAF)cancelAnimationFrame(tearRAF);tearRAF=0;previousFrame=0;velocity=0;}
function setTear(t){target=clamp(t);if(reduced){drawSeal(target);return;}if(!tearRAF)tearRAF=requestAnimationFrame(tickTear);}
function sleep(ms){return new Promise(resolve=>setTimeout(resolve,duration(ms)));}
async function finishTear(){
 stopTear();const from=progress;target=1;
 if(reduced){drawSeal(1);return;}
 const start=performance.now(),ms=duration(Math.max(100,480*(1-from)));
 await new Promise(resolve=>{function frame(now){const t=clamp((now-start)/ms),s=t*t*(3-2*t);drawSeal(from+(1-from)*s);if(t<1)requestAnimationFrame(frame);else resolve();}requestAnimationFrame(frame);});
}
async function releaseSeal(){
 if(reduced){peel.style.visibility='hidden';return;}
 const start=performance.now(),ms=duration(620);
 await new Promise(resolve=>{function frame(now){const t=clamp((now-start)/ms),s=t*t*(3-2*t);
 // A single curved strip follows a smooth arc, with one damped oscillation.
 drawSeal(1,Math.sin(t*Math.PI*2.7)*7*(1-t));peel.style.transform='translate3d('+(s*185)+'px,'+(-Math.sin(t*Math.PI)*39-s*77)+'px,'+(5+Math.sin(t*Math.PI)*24)+'px) rotateZ('+(s*33)+'deg) rotateX('+(Math.sin(t*Math.PI)*22)+'deg)';peel.style.opacity=String(1-Math.max(0,(t-.77)/.23));
 if(t<1)requestAnimationFrame(frame);else{peel.style.visibility='hidden';resolve();}}requestAnimationFrame(frame);});
}
function sealed(){celebration.clear();revealed.clear();forceExceptional=false;testRare.hidden=collectionMode;testRare.disabled=false;clean();pulls=[];index=-1;drag=null;animating=false;setState('sealed');for(const el of [pack,top,peel,body,stack,rear]){el.getAnimations?.().forEach(a=>a.cancel());el.removeAttribute('style');}for(const c of stack.children){c.getAnimations?.().forEach(a=>a.cancel());c.removeAttribute('style');}stopTear();target=0;drawSeal(0);handle.hidden=false;handle.disabled=false;wrap.hidden=false;root.hidden=true;primary.hidden=false;primary.disabled=false;primary.textContent='Ouvrir le booster →';skip.hidden=true;reset.hidden=true;q('pack-hint').textContent='Glissez de gauche à droite pour ouvrir le paquet.';label.textContent='Votre booster est prêt.';update();}
function renderPulls(){const before=new Set(document.querySelectorAll('.tcg-dialog'));mountCards(root,{rows:pulls.map(p=>p.row)},id=>{location.href='/atlas-genetique/?cultivar='+encodeURIComponent(id)+'#detail'});dialog=[...document.querySelectorAll('.tcg-dialog')].find(x=>!before.has(x));const grid=root.querySelector('.tcg-grid');const byId=new Map([...grid.children].map(item=>[item.querySelector('.tcg-card').dataset.cultivar,item]));items=pulls.map(({row,tier})=>{const item=byId.get(row.id);if(!item)throw Error('Carte absente du rendu');item.dataset.tier=String(tier);const tag=document.createElement('p');tag.className='booster-tier';tag.dataset.tier=String(tier);tag.textContent='Tirage · '+tiers[tier];item.append(tag);item.hidden=true;const card=item.querySelector('.tcg-card'),zoom=item.querySelector('.tcg-zoom');card.addEventListener('click',ev=>{if(state!=='summary')return;ev.preventDefault();ev.stopImmediatePropagation();if(dialog?.open||animating)return;item.dataset.zoomActive='true';zoom.click();},{capture:true});return item;});grid.replaceChildren(...items);if(dialog){dialog.querySelector('.tcg-dialog-flip').hidden=true;dialog.addEventListener('close',()=>{if(state==='summary')queueMicrotask(()=>{items.find(i=>i.dataset.zoomActive==='true')?.querySelector('.tcg-card')?.focus();items.forEach(i=>delete i.dataset.zoomActive);});});}}
function cover(item){const c=document.createElement('div');c.className='card-back booster-card-cover';c.setAttribute('aria-hidden','true');c.innerHTML='<span class="kohidex-back-title">Kohidex<i>.</i></span><small class="kohidex-back-brand">KISSA SŌKO</small>';return c;}
function makeRig(item){const stage=item.querySelector('.tcg-stage'),rig=document.createElement('div');rig.className='booster-flip-rig';stage.replaceWith(rig);rig.append(stage,cover(item));for(const side of ['left','right']){const edge=document.createElement('i');edge.className='card-edge '+side;edge.setAttribute('aria-hidden','true');rig.append(edge);}rig.style.setProperty('--edge-half',(rig.clientWidth/2)+'px');return {rig,stage};}
async function show(i){
 if(animating)return;celebration.clear();animating=true;index=i;setState('reveal');primary.disabled=true;skip.disabled=true;
 for(const [j,item] of items.entries()){item.hidden=j!==i;item.style.transform='';}
 const item=items[i],{rig,stage:front}=makeRig(item),card=item.querySelector('.tcg-card');item.querySelector('.booster-tier').classList.add('is-concealed');item.querySelector('.booster-tier').setAttribute('aria-hidden','true');card.disabled=true;label.textContent='Carte '+(i+1)+' sur 5';
 // One continuous rotation of both faces. At 90° the camera sees the actual thin edge.
 try{
 await motion(item,[{transform:'translate3d(38px,85px,-90px) rotateZ(9deg) scale(.83)',opacity:'0'},{transform:'translate3d(0,-13px,18px) rotateZ(-2deg) scale(1.015)',opacity:'1',offset:.72},{transform:'translate3d(0,0,0) rotateZ(0deg) scale(1)',opacity:'1'}],430);
 await motion(rig,[{transform:'translateZ(0px) rotateY(0deg)',offset:0},{transform:'translateZ(25px) rotateY(40deg)',offset:.28},{transform:'translateZ(40px) rotateY(90deg)',offset:.5},{transform:'translateZ(22px) rotateY(146deg)',offset:.76},{transform:'translateZ(0px) rotateY(180deg)',offset:1}],850,{easing:'cubic-bezier(.42,0,.58,1)'});
 }finally{rig.replaceWith(front);card.disabled=false;item.querySelector('.booster-tier').classList.remove('is-concealed');item.querySelector('.booster-tier').removeAttribute('aria-hidden');animating=false;}
 const {row,tier}=pulls[i];revealed.add(i);if(tier>=3)celebration.play(front,tier);label.textContent='Carte '+(i+1)+' sur 5 · '+(row.collectible.name||row.name)+' · '+tiers[tier];primary.hidden=false;primary.disabled=false;primary.textContent=i===4?'Voir les cinq cartes →':'Carte suivante →';skip.hidden=i===4;skip.disabled=false;update();
}
async function summary(){if(animating)return;celebration.clear();const unseen=pulls.map((p,i)=>({...p,i})).filter(p=>!revealed.has(p.i)&&p.tier>=3).sort((a,b)=>b.tier-a.tier)[0];animating=true;index=4;setState('summary');primary.hidden=true;skip.hidden=true;label.textContent='Votre tirage · Cinq cartes';for(const item of items){item.hidden=false;item.querySelector('.booster-card-cover')?.remove();const card=item.querySelector('.tcg-card');card.querySelector('.tcg-face').hidden=false;card.querySelector('.tcg-back').hidden=true;card.removeAttribute('aria-pressed');card.setAttribute('aria-label','Agrandir la carte');card.title='Agrandir la carte';item.querySelector('.booster-tier').classList.remove('is-concealed');item.querySelector('.booster-tier').removeAttribute('aria-hidden');}await Promise.all(items.map((item,i)=>motion(item,[{transform:'translateY(25px) rotateZ('+((i-2)*5)+'deg)',opacity:'0'},{transform:'none',opacity:'1'}],380,{delay:duration(i*75)})));reset.hidden=false;animating=false;update();if(unseen){celebration.play(items[unseen.i].querySelector('.tcg-stage'),unseen.tier);}pulls.forEach((_,i)=>revealed.add(i));}
async function open(){if(state!=='sealed')return;setState('opening');testRare.hidden=true;primary.disabled=true;handle.disabled=true;label.textContent='Ouverture du booster…';try{
 pulls=collectionMode?await collectionDraw():forceExceptional?testDraw():drawPack(rows,{guarantee:guarantee.checked});
 await finishTear();handle.hidden=true;stack.style.visibility='visible';q('pack-hint').textContent='';
 // Start extracting while the detached seal is still travelling; no pauses between phases.
 const release=releaseSeal();await sleep(175);
 await Promise.all([release,motion(stack,[{transform:'translateZ(1px)'},{transform:'translate3d(-5px,-82px,8px) rotateZ(-3deg)',offset:.53},{transform:'translate3d(0,-46px,8px) rotateZ(0deg)'}],790,{easing:'cubic-bezier(.25,.65,.25,1)'}),
 motion(body,[{transform:'translateZ(4px)',opacity:'1'},{transform:'translate3d(4px,72px,10px) rotateX(10deg) rotateZ(-3deg)',opacity:'1',offset:.46},{transform:'translate3d(28px,260px,28px) rotateX(22deg) rotateZ(-13deg)',opacity:'0'}],790),
 motion(rear,[{transform:'translateZ(-5px)',opacity:'1'},{transform:'translate3d(4px,72px,1px) rotateX(10deg) rotateZ(-3deg)',opacity:'1',offset:.46},{transform:'translate3d(28px,260px,19px) rotateX(22deg) rotateZ(-13deg)',opacity:'0'}],790)]);
 body.style.visibility='hidden';rear.style.visibility='hidden';
 await Promise.all([...stack.children].map((card,i)=>motion(card,[{transform:'translate3d('+((4-i)*2)+'px,'+(-(4-i)*2)+'px,'+i+'px)'},{transform:'translate3d('+((i-2)*19)+'px,'+(-i*3)+'px,'+i+'px) rotateZ('+((i-2)*10)+'deg)'}],360,{delay:duration(i*25)})));
 // Mount photo cards only once the opening movement has finished.
 renderPulls();opens++;for(const {row} of pulls)owned.set(row.id,(owned.get(row.id)||0)+1);setState('ready');label.textContent='Les cinq cartes sont prêtes à être révélées.';primary.disabled=false;primary.textContent='Révéler la première carte →';skip.hidden=false;update();
 }catch(err){console.error(err);sealed();label.textContent=collectionMode?'Ouverture indisponible. Réessayez le même booster : le tirage est conservé.':'Impossible de préparer le booster. Réessayez.';}}
function startReveal(all=false){wrap.hidden=true;root.hidden=false;if(all)summary();else show(0);}
testRare.addEventListener('click',()=>{if(!collectionMode&&state==='sealed'){forceExceptional=true;open();}});
primary.addEventListener('click',()=>{if(state==='sealed')open();else if(state==='ready')startReveal();else if(state==='reveal'){if(index===4)summary();else show(index+1);}});
handle.addEventListener('pointerdown',e=>{if(state!=='sealed'||drag!==null)return;drag={id:e.pointerId,x:e.clientX,initial:target};handle.setPointerCapture(e.pointerId);});
handle.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId||state!=='sealed')return;setTear(Math.max(target,drag.initial+(e.clientX-drag.x)/pack.clientWidth));if(target>=.96){drag=null;open();}});
handle.addEventListener('pointerup',e=>{if(!drag||drag.id!==e.pointerId)return;drag=null;if(target>.8)open();});
handle.addEventListener('pointercancel',()=>{drag=null;});flex.addEventListener('change',()=>{if(state==='sealed')drawSeal(target);});handle.addEventListener('click',e=>{if(e.detail===0)open();});
skip.addEventListener('click',()=>{if(state==='ready')startReveal(true);else if(state==='reveal')summary();});reset.addEventListener('click',()=>{if(collectionMode)window.parent.postMessage({type:'kohidex-close',session:collectionSession},location.origin);else sealed();});
try{if(location.hostname!=='deploy-preview-13--kissasoko.netlify.app'&&!['localhost','127.0.0.1'].includes(location.hostname))throw Error('Atelier accessible uniquement sur la prévisualisation.');const response=await fetch('/atlas-genetique/data.json?v=33');if(!response.ok)throw Error('Catalogue indisponible');const data=await response.json();rows=data.rows.filter(r=>r.collectible?.art?.preview);if(rows.length<5)throw Error('Catalogue insuffisant');q('lab').hidden=false;q('lab-error').hidden=true;if(collectionMode){document.body.classList.add('collection-embedded');guarantee.checked=true;guarantee.closest('label').hidden=true;q('collection-warning').textContent='Ouverture liée à votre album de test.';reset.textContent='Retour à ma collection';}sealed();}catch(err){q('lab-error').textContent=err.message;console.error(err);}
