const NS='http://www.w3.org/2000/svg';
function sv(tag,attrs={},text){const n=document.createElementNS(NS,tag);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,v));if(text!=null)n.textContent=text;return n}
const W=164,H=54,STEP=190;
const nodeLabel=r=>r.name;
const groupKey=r=>r.group&&r.group!=='Non attribué à l’ensemble'?r.group:'Groupe non attribué';
export function createGraph(host, data, onSelect, onGroup){
 const svg=host.querySelector('svg'), legend=host.querySelector('.graph-summary');
 const scene=sv('g');svg.append(scene);let zoom=1,tx=0,ty=0,bounds={w:900,h:600},drag=null,mode='focus',args,layoutKey='',lastSize=null,needsFit=true,suppressClick=false;
 function apply(){scene.setAttribute('transform','translate('+tx+' '+ty+') scale('+zoom+')')}
 function dimensions(){return {w:svg.clientWidth,h:svg.clientHeight}}
 function fit(){const {w,h}=dimensions();if(w<2||h<2){needsFit=true;return}zoom=Math.max(.035,Math.min(1.25,(w-32)/bounds.w,(h-32)/bounds.h));tx=(w-bounds.w*zoom)/2;ty=(h-bounds.h*zoom)/2;lastSize={w,h};needsFit=false;apply()}
 // ResizeObserver sur le panneau HTML, jamais sur le SVG : son bounding box
 // peut dépendre des descendants transformés. Un changement de contenu ou de
 // position ne doit pas recadrer la scène. Seule sa surface réelle compte.
 function resize(){if(host.hidden)return;const {w,h}=dimensions();if(w<2||h<2)return;if(needsFit||!lastSize){fit();return}if(w===lastSize.w&&h===lastSize.h)return;tx+=(w-lastSize.w)/2;ty+=(h-lastSize.h)/2;lastSize={w,h};apply()}
 function zoomAt(f,x,y){const next=Math.max(.035,Math.min(3,zoom*f));tx=x-(x-tx)*next/zoom;ty=y-(y-ty)*next/zoom;zoom=next;apply()}
 function label(n,s,max=22){const t=sv('text',{x:0,y:-4,'text-anchor':'middle',class:'graph-label'});if(s.length<=max)t.textContent=s;else{let cut=s.lastIndexOf(' ',max);if(cut<5)cut=max;t.append(sv('tspan',{x:0,y:-9},s.slice(0,cut)),sv('tspan',{x:0,dy:14},s.slice(cut).trim().slice(0,30)))}n.append(t)}
 function build({species,rows,selected}){
  // En réseau, changer la sélection ne modifie pas la disposition. En focus,
  // un autre cultivar crée un nouveau graphe et mérite un nouveau cadrage.
  const key=JSON.stringify([species,mode,mode==='focus'?selected:null,mode==='overview'?rows.map(r=>r.id).sort():null]);
  const changed=key!==layoutKey;layoutKey=key;
  scene.replaceChildren();let visible=new Map(),edges=[],clusters=[],positions=new Map(),groups=new Map();
  const all=data.rows.filter(r=>r.species===species),byId=new Map(data.rows.map(r=>[r.id,r])),chosen=byId.get(selected),matches=new Set(rows.map(r=>r.id));
  const add=r=>{if(r)visible.set(r.id,r)};
  if(mode==='focus'&&chosen){
   add(chosen);const parents=data.edges.filter(e=>e.to===selected),children=data.edges.filter(e=>e.from===selected);
   for(const e of [...parents,...children]){add(byId.get(e.from));add(byId.get(e.to))}
   // Add the co-parent of each child, to avoid depicting a cross as a one-parent mutation.
   const childIds=new Set(children.map(e=>e.to));for(const e of data.edges)if(childIds.has(e.to))add(byId.get(e.from));
   for(const id of chosen.related||[])add(byId.get(id));
   const parentIds=new Set(parents.map(e=>e.from)), relatedIds=new Set(chosen.related||[]);
   const levels=[[...visible.values()].filter(r=>r.id!==selected&&!childIds.has(r.id)&&!relatedIds.has(r.id)),[chosen],[...visible.values()].filter(r=>childIds.has(r.id)),[...visible.values()].filter(r=>relatedIds.has(r.id)&&!childIds.has(r.id))];
   const nonempty=levels.map((a,i)=>({a,i})).filter(x=>x.a.length);const max=Math.max(2,...nonempty.map(x=>x.a.length));bounds={w:Math.max(700,max*STEP+60),h:nonempty.length*144+150};
   nonempty.forEach(({a,i},j)=>{a.sort((x,y)=>x.name.localeCompare(y.name,'fr'));const y=120+j*144;a.forEach((v,k)=>positions.set(v.id,{x:bounds.w/2+(k-(a.length-1)/2)*STEP,y}));if(i!==1)scene.append(sv('text',{x:18,y:y-40,class:'graph-section-label'},['PARENTS ET CO-PARENTS','SÉLECTION','DESCENDANCE','APPELLATIONS ASSOCIÉES'][i]))});
   if(groupKey(chosen)!=='Groupe non attribué'){const id='group:'+groupKey(chosen);groups.set(id,{name:groupKey(chosen),x:bounds.w/2,y:32});}
  }else{
   // Stable layout by affiliation, including groups with no parentage data.
   rows.forEach(add);const buckets=new Map();for(const r of visible.values()){const k=groupKey(r);if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(r)}
   let col=0,y=24,x=24,maxY=100;const bucketList=[...buckets].sort((a,b)=>a[0].localeCompare(b[0],'fr'));
   for(const [name,items] of bucketList){items.sort((a,b)=>a.name.localeCompare(b.name,'fr'));const cols=Math.min(4,Math.max(1,Math.ceil(Math.sqrt(items.length))));const rowsN=Math.ceil(items.length/cols),cw=cols*STEP+32,ch=rowsN*88+100;if(col===2){x=24;y=maxY+28;col=0}const id='group:'+name;clusters.push({x,y,w:cw,h:ch});groups.set(id,{name,x:x+cw/2,y:y+28});items.forEach((v,k)=>positions.set(v.id,{x:x+16+STEP/2+(k%cols)*STEP,y:y+82+Math.floor(k/cols)*88}));x+=cw+24;maxY=Math.max(maxY,y+ch);col++}
   bounds={w:Math.max(700,...clusters.map(c=>c.x+c.w+24)),h:Math.max(420,maxY+28)};
   for(const c of clusters)scene.append(sv('rect',{x:c.x,y:c.y,width:c.w,height:c.h,rx:12,class:'graph-cluster'}));
  }
  edges=data.edges.filter(e=>visible.has(e.from)&&visible.has(e.to));
  const lines=sv('g',{'aria-hidden':'true'});scene.append(lines);
  function path(a,b,cls,title){if(!a||!b)return;const direction=b.y>=a.y?1:-1;const ay=a.y+H/2*direction,by=b.y-H/2*direction,mid=(ay+by)/2;const p=sv('path',{d:Math.abs(a.y-b.y)<60?'M '+a.x+' '+(a.y-H/2)+' Q '+((a.x+b.x)/2)+' '+(a.y-85)+' '+b.x+' '+(b.y-H/2):'M '+a.x+' '+ay+' C '+a.x+' '+mid+' '+b.x+' '+mid+' '+b.x+' '+by,class:'graph-edge '+cls});if(title)p.append(sv('title',{},title));lines.append(p)}
  for(const [id,g] of groups){for(const r of visible.values()){if(groupKey(r)===g.name&&g.name!=='Groupe non attribué'&&(mode!=='focus'||r.id===selected))path(g,positions.get(r.id),'affiliation','Affiliation : '+g.name+' (pas un parent)')}}
  for(const e of edges){const a=byId.get(e.from),b=byId.get(e.to),debated=a?.controversy||b?.controversy;const cls=e.confidence==='hypothèse'||debated?'disputed':e.confidence==='schématique'||e.type.includes('famille')||e.type.includes('composition')||e.type==='clones parentaux'||e.type.includes('appartenance')?'family-edge':'parent-edge';path(positions.get(e.from),positions.get(e.to),cls,e.type+' · '+data.sources[e.source].label)}
  if(chosen)for(const id of chosen.related||[])if(visible.has(id))path(positions.get(chosen.id),positions.get(id),'related-edge','Matériel ou appellation associé, pas de filiation directe');
  function activate(n,fn){n.setAttribute('tabindex','0');n.setAttribute('role','button');n.addEventListener('click',e=>{if(!suppressClick&&e.button===0)fn()});n.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fn()}})}
  for(const [id,g] of groups){const n=sv('g',{transform:'translate('+g.x+' '+g.y+')',class:'graph-group','aria-label':'Filtrer : '+g.name});n.append(sv('rect',{x:-108,y:-18,width:216,height:36,rx:18}),sv('text',{'text-anchor':'middle',y:4},g.name.length>31?g.name.slice(0,30)+'…':g.name));if(g.name!=='Groupe non attribué')activate(n,()=>onGroup(g.name));scene.append(n)}
  for(const [id,r] of visible){const pos=positions.get(id);if(!pos)continue;const n=sv('g',{transform:'translate('+pos.x+' '+pos.y+')',class:'graph-node'+(id===selected?' selected':'')+(r.controversy?' debated':'')+(r.species!==species?' cross-species':'')+(!matches.has(id)?' context-node':''),'aria-label':r.name+(r.controversy?', sujet à débat':'')});n.append(sv('rect',{x:-W/2,y:-H/2,width:W,height:H,rx:6}));label(n,nodeLabel(r));n.append(sv('text',{x:0,y:18,'text-anchor':'middle',class:'graph-sub'},r.species!==species?'C. '+r.species:r.controversy?'SUJET À DÉBAT':r.status==='index'?'À DOCUMENTER':r.kind.length>24?r.kind.slice(0,23)+'…':r.kind));n.append(sv('title',{},r.name+' · '+r.kind));activate(n,()=>onSelect(id));scene.append(n)}
  if(!visible.size)scene.append(sv('text',{x:bounds.w/2,y:bounds.h/2,'text-anchor':'middle'},'Aucun résultat'));
  legend.textContent=visible.size+' entrées visibles · '+edges.length+' liens de filiation / sélection'+(mode==='focus'?' · le contexte peut dépasser les filtres':' · groupes sans parenté explicite inclus');if(changed||needsFit)fit();else{resize();apply()}
 }
 svg.addEventListener('wheel',e=>{e.preventDefault();const b=svg.getBoundingClientRect();zoomAt(e.deltaY<0?1.13:1/1.13,e.clientX-b.left,e.clientY-b.top)},{passive:false});
 svg.addEventListener('pointerdown',e=>{if(e.button!==0||!e.isPrimary||drag)return;suppressClick=false;drag={id:e.pointerId,x:e.clientX,y:e.clientY,tx,ty,moved:false}});
 svg.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved){if(Math.hypot(dx,dy)<5)return;drag.moved=true;suppressClick=true;svg.setPointerCapture(e.pointerId);svg.classList.add('is-panning')}e.preventDefault();tx=drag.tx+dx;ty=drag.ty+dy;apply()});
 function stop(e){if(!drag||drag.id!==e.pointerId)return;if(drag.moved)suppressClick=true;drag=null;svg.classList.remove('is-panning')}
 window.addEventListener('pointerup',stop);window.addEventListener('pointercancel',stop);svg.addEventListener('lostpointercapture',stop);
 svg.addEventListener('click',e=>{if(suppressClick&&e.detail!==0){e.preventDefault();e.stopImmediatePropagation();suppressClick=false}},true);
 svg.addEventListener('keydown',e=>{if(e.target!==svg)return;const {w,h}=dimensions();if(['+','=','-','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key)){e.preventDefault();if(e.key==='+'||e.key==='=')zoomAt(1.2,w/2,h/2);else if(e.key==='-')zoomAt(1/1.2,w/2,h/2);else if(e.key==='Home')fit();else{tx+=(e.key==='ArrowLeft'?40:e.key==='ArrowRight'?-40:0);ty+=(e.key==='ArrowUp'?40:e.key==='ArrowDown'?-40:0);apply()}}});
 host.querySelectorAll('[data-graph-action]').forEach(b=>b.addEventListener('click',()=>{const a=b.dataset.graphAction,{w,h}=dimensions();if(a==='fit')fit();else zoomAt(a==='in'?1.25:0.8,w/2,h/2)}));
 host.querySelectorAll('[data-graph-mode]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.graphMode;host.querySelectorAll('[data-graph-mode]').forEach(v=>v.setAttribute('aria-pressed',String(v===b)));if(args)build(args)}));
 new ResizeObserver(()=>{if(args)resize()}).observe(host);
 return {render(v){args=v;build(v)},fit,getMode:()=>mode};
}
