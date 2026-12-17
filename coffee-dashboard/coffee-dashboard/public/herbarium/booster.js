import {mountCards} from '/atlas-genetique/atlas-cards.js?v=32';
import {drawPack,tiers} from './booster-loot.js?v=1';
const q=id=>document.getElementById(id);
const stage=q('booster-stage'),pack=q('pack'),wrap=q('pack-wrap'),root=q('reveal-root'),primary=q('primary'),skip=q('skip'),reset=q('reset'),label=q('reveal-label'),mode=q('opening-mode'),speed=q('opening-speed'),guarantee=q('guarantee');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let rows=[],pulls=[],items=[],index=-1,state='sealed',opens=0,owned=new Map(),dialog=null,startX=null;
const controls=[mode,speed,guarantee];
function setState(s){state=s;stage.dataset.state=s;controls.forEach(x=>x.disabled=s==='opening'||s==='reveal');}
function update(){q('session-count').textContent=opens+' ouverture(s) · '+owned.size+' carte(s) unique(s)';q('pack-count').textContent=state==='sealed'?'1 booster fictif':'0 booster fictif';q('steps').replaceChildren(...Array.from({length:5},(_,i)=>{const a=document.createElement('i');if(i<=index)a.className='done';return a}));}
function sleep(ms){return new Promise(resolve=>setTimeout(resolve,reduced?1:ms));}
function clean(){if(dialog){dialog.remove();dialog=null;}root.querySelector('.tcg-grid').replaceChildren();for(const select of root.querySelectorAll('select'))select.replaceChildren(new Option('',''));items=[];}
function sealed(){clean();pulls=[];index=-1;setState('sealed');pack.className='pack';pack.disabled=false;wrap.hidden=false;root.hidden=true;primary.hidden=false;primary.disabled=false;primary.textContent='Ouvrir le booster';skip.hidden=true;reset.hidden=true;label.textContent='Votre booster Origins est prêt.';update();}
function renderPulls(){
 const before=new Set(document.querySelectorAll('.tcg-dialog'));
 mountCards(root,{rows:pulls.map(p=>p.row)},id=>{location.href='/atlas-genetique/?cultivar='+encodeURIComponent(id)+'#detail'});
 dialog=[...document.querySelectorAll('.tcg-dialog')].find(x=>!before.has(x));
 const grid=root.querySelector('.tcg-grid');
 const byId=new Map([...grid.children].map(item=>[item.querySelector('.tcg-card').dataset.cultivar,item]));
 items=pulls.map(({row,tier})=>{const item=byId.get(row.id);if(!item)throw Error('Carte absente du rendu');item.dataset.tier=String(tier);const tag=document.createElement('p');tag.className='booster-tier';tag.dataset.tier=String(tier);tag.textContent='Tirage · '+tiers[tier];item.append(tag);item.hidden=true;return item;});
 grid.replaceChildren(...items);
}
function show(i){index=i;setState('reveal');for(const [j,item] of items.entries()){item.hidden=j!==i;item.classList.remove('revealing');}const item=items[i];item.style.setProperty('--duration',(.55*Number(speed.value))+'s');item.classList.add('revealing');const {row,tier}=pulls[i];label.textContent='Carte '+(i+1)+' / 5 · '+(row.collectible.name||row.name)+' · '+tiers[tier];primary.hidden=false;primary.disabled=false;primary.textContent=i===4?'Voir le récapitulatif':'Carte suivante';skip.hidden=i===4;update();}
function summary(){index=4;setState('summary');items.forEach(item=>{item.hidden=false;item.classList.remove('revealing');});label.textContent='Cinq cartes révélées · Touchez une carte pour lire son verso.';primary.hidden=true;skip.hidden=true;reset.hidden=false;update();}
async function open(){if(state!=='sealed')return;setState('opening');primary.disabled=true;pack.disabled=true;label.textContent='Ouverture du booster…';try{
 pulls=drawPack(rows,{guarantee:guarantee.checked});renderPulls();
 const ms=(mode.value==='quick'?260:950)*Number(speed.value);pack.style.setProperty('--duration',ms+'ms');pack.classList.add('open-'+mode.value);
 await sleep(ms+70);wrap.hidden=true;root.hidden=false;opens++;for(const {row} of pulls)owned.set(row.id,(owned.get(row.id)||0)+1);show(0);
 }catch(err){console.error(err);sealed();label.textContent='Impossible de préparer le booster. Réessayez.';}}
primary.addEventListener('click',()=>{if(state==='sealed')open();else if(state==='reveal'){if(index===4)summary();else show(index+1);}});
pack.addEventListener('click',open);pack.addEventListener('pointerdown',e=>{startX=e.clientX;});pack.addEventListener('pointerup',e=>{if(startX!==null&&e.clientX-startX>42)open();startX=null;});pack.addEventListener('pointercancel',()=>{startX=null;});
skip.addEventListener('click',()=>{if(state==='reveal')summary();});reset.addEventListener('click',sealed);
try{if(location.hostname!=='deploy-preview-13--kissasoko.netlify.app'&&!['localhost','127.0.0.1'].includes(location.hostname))throw Error('Atelier accessible uniquement sur la prévisualisation privée.');
 const response=await fetch('/atlas-genetique/data.json?v=33');if(!response.ok)throw Error('Catalogue indisponible');const data=await response.json();rows=data.rows.filter(r=>r.collectible?.art?.preview);if(rows.length<5)throw Error('Catalogue insuffisant');q('lab').hidden=false;q('lab-error').hidden=true;sealed();
}catch(err){q('lab-error').textContent=err.message;console.error(err);}
