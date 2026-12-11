function rankGroup(items,edges){
 const ids=new Set(items.map(r=>r.id)),ranks=new Map(items.map(r=>[r.id,0])),ind=new Map(items.map(r=>[r.id,0])),out=new Map(items.map(r=>[r.id,[]]));
 const links=edges.filter(e=>ids.has(e.from)&&ids.has(e.to)&&e.from!==e.to&&e.confidence!=='hypothèse'&&e.confidence!=='schématique'&&!/famille|composition|appartenance|clones parentaux/.test(e.type));
 for(const e of links){ind.set(e.to,ind.get(e.to)+1);out.get(e.from).push(e.to)}
 const q=items.filter(r=>!ind.get(r.id)).map(r=>r.id).sort();
 for(let i=0;i<q.length;i++)for(const id of out.get(q[i])){ranks.set(id,Math.max(ranks.get(id),ranks.get(q[i])+1));ind.set(id,ind.get(id)-1);if(!ind.get(id))q.push(id)}
 const linked=new Set(links.flatMap(e=>[e.from,e.to])),levels=new Map();
 for(const r of items){const k=!linked.has(r.id)||ind.get(r.id)>0?999:ranks.get(r.id);if(!levels.has(k))levels.set(k,[]);levels.get(k).push(r)}
 const prev=new Map();return [...levels].sort((a,b)=>a[0]-b[0]).map(([level,rs])=>{const bary=r=>{const v=links.filter(e=>e.to===r.id&&prev.has(e.from)).map(e=>prev.get(e.from));return v.length?v.reduce((a,b)=>a+b,0)/v.length:Infinity};rs.sort((a,b)=>bary(a)-bary(b)||a.name.localeCompare(b.name,'fr'));rs.forEach((r,i)=>prev.set(r.id,i));return {level,items:rs}});
}
const NS='http://www.w3.org/2000/svg';
function sv(tag,attrs={},text){const n=document.createElementNS(NS,tag);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,v));if(text!=null)n.textContent=text;return n}
const W=164,H=54,STEP=190;
const nodeLabel=r=>r.name;
const groupKey=r=>r.group&&r.group!=='Non attribué à l’ensemble'?r.group:'Groupe non attribué';
export function createGraph(host, data, onSelect, onGroup){
 const svg=host.querySelector('svg'), legend=host.querySelector('.graph-summary');
 const scene=sv('g');svg.append(scene);let zoom=1,tx=0,ty=0,bounds={w:900,h:600},drag=null,mode='focus',args,layoutKey='',lastSize=null,needsFit=true,suppressClick=false,activeScene=null,hoverId=null;const offsets=new Map();let showAll=false,expanded=false;
 function offsetMap(){if(!offsets.has(layoutKey))offsets.set(layoutKey,new Map());return offsets.get(layoutKey)}
 function apply(){scene.setAttribute('transform','translate('+tx+' '+ty+') scale('+zoom+')')}
 function dimensions(){return {w:svg.clientWidth,h:svg.clientHeight}}
 function fit(){const {w,h}=dimensions();if(w<2||h<2){needsFit=true;return}const box=scene.getBBox(),bw=Math.max(1,box.width),bh=Math.max(1,box.height);zoom=Math.max(.035,Math.min(1.25,(w-32)/bw,(h-32)/bh));tx=(w-bw*zoom)/2-box.x*zoom;ty=(h-bh*zoom)/2-box.y*zoom;lastSize={w,h};needsFit=false;apply()}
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
  scene.replaceChildren();hoverId=null;let visible=new Map(),edges=[],clusters=[],positions=new Map(),groups=new Map(),nodeEls=new Map(),groupEls=new Map(),clusterEls=new Map(),edgeEls=[];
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
   for(const [name,items] of bucketList){const levels=rankGroup(items,data.edges),cols=Math.min(5,Math.max(2,...levels.map(l=>Math.min(l.items.length,5)))),cw=cols*STEP+48;let yy=96;const id='group:'+name;
    if(col===2){x=24;y=maxY+54;col=0}const gx=x,gy=y;
    for(const level of levels){const rs=level.items;for(let i=0;i<rs.length;i+=cols){const slice=rs.slice(i,i+cols);slice.forEach((v,k)=>positions.set(v.id,{x:gx+cw/2+(k-(slice.length-1)/2)*STEP,y:gy+yy}));yy+=102}if(level.level<999)yy+=20}
    const ch=yy+12;clusters.push({id,x:gx,y:gy,w:cw,h:ch});groups.set(id,{name,x:gx+cw/2,y:gy+30,members:items.map(r=>r.id)});x+=cw+54;maxY=Math.max(maxY,gy+ch);col++;
   }
   bounds={w:Math.max(700,...clusters.map(c=>c.x+c.w+24)),h:Math.max(420,maxY+28)};
   for(const c of clusters){const rect=sv('rect',{x:c.x,y:c.y,width:c.w,height:c.h,rx:14,class:'graph-cluster'});clusterEls.set(c.id,rect);scene.append(rect)}
  }
  edges=data.edges.filter(e=>visible.has(e.from)&&visible.has(e.to));
  const lines=sv('g',{'aria-hidden':'true'});scene.append(lines);
  const manual=offsetMap();
  function point(id){const base=positions.get(id)||groups.get(id);if(!base)return null;const p=manual.get(id)||{x:0,y:0};return{x:base.x+p.x,y:base.y+p.y}}
  function edgePath(a,b){if(!a||!b)return '';const dx=b.x-a.x,dy=b.y-a.y;if(Math.abs(dy)<60){const dir=dx>=0?1:-1;return 'M '+(a.x+W/2*dir)+' '+a.y+' C '+(a.x+W/2*dir+36*dir)+' '+(a.y-65)+' '+(b.x-W/2*dir-36*dir)+' '+(b.y-65)+' '+(b.x-W/2*dir)+' '+b.y}const dir=dy>=0?1:-1,ay=a.y+H/2*dir,by=b.y-H/2*dir,mid=(ay+by)/2;return 'M '+a.x+' '+ay+' C '+a.x+' '+mid+' '+b.x+' '+mid+' '+b.x+' '+by}
  function path(from,to,cls,title){if(!point(from)||!point(to))return;const p=sv('path',{d:edgePath(point(from),point(to)),class:'graph-edge '+cls});if(title)p.append(sv('title',{},title));lines.append(p);edgeEls.push({from,to,p,cls})}
  if(mode==='focus')for(const [id,g] of groups)for(const r of visible.values())if(groupKey(r)===g.name&&r.id===selected)path(id,r.id,'affiliation','Affiliation : '+g.name+' (pas un parent)');
  for(const e of edges){const a=byId.get(e.from),b=byId.get(e.to),debated=a?.controversy||b?.controversy;const cls=e.confidence==='hypothèse'||debated?'disputed':e.confidence==='schématique'||/famille|composition|appartenance|clones parentaux/.test(e.type)?'family-edge':'parent-edge';path(e.from,e.to,cls,e.type+' · '+data.sources[e.source].label)}
  for(const r of visible.values())for(const id of r.related||[])if(visible.has(id)&&!edgeEls.some(e=>e.cls==='related-edge'&&((e.from===r.id&&e.to===id)||(e.to===r.id&&e.from===id))))path(r.id,id,'related-edge','Matériel associé, pas de filiation directe');
  const movable=new Set(edgeEls.filter(e=>visible.has(e.from)&&visible.has(e.to)).flatMap(e=>[e.from,e.to]));
  function highlight(){const id=hoverId||selected,neighbors=new Set([id]);let count=0;for(const e of edgeEls){const direct=e.from===id||e.to===id,shown=mode==='focus'||showAll||direct;e.p.classList.toggle('edge-hidden',!shown);e.p.classList.toggle('edge-active',direct);if(direct){neighbors.add(e.from);neighbors.add(e.to);count++}}for(const [nid,n] of nodeEls)n.classList.toggle('graph-neighbor',nid!==id&&neighbors.has(nid));legend.textContent=visible.size+' entrées · '+(mode==='overview'&&!showAll?count+' liens directs affichés / '+edgeEls.length+' relations disponibles':edgeEls.length+' relations affichées')+(mode==='overview'?' · appartenance indiquée par les groupes':' · contexte du cultivar')}
  function refresh(){for(const [id,n] of [...nodeEls,...groupEls]){const p=point(id);n.setAttribute('transform','translate('+p.x+' '+p.y+')')}for(const c of clusters){const p=manual.get(c.id)||{x:0,y:0},n=clusterEls.get(c.id);n.setAttribute('x',c.x+p.x);n.setAttribute('y',c.y+p.y)}for(const e of edgeEls)e.p.setAttribute('d',edgePath(point(e.from),point(e.to)))}
  function activate(n,fn){n.setAttribute('tabindex','0');n.setAttribute('role','button');n.addEventListener('click',e=>{if(!suppressClick&&e.button===0)fn()});n.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fn()}})}
  for(const [id,g] of groups){const n=sv('g',{transform:'translate('+g.x+' '+g.y+')',class:'graph-group','aria-label':'Filtrer : '+g.name});n.append(sv('rect',{x:-108,y:-18,width:216,height:36,rx:18}),sv('text',{'text-anchor':'middle',y:4},g.name.length>31?g.name.slice(0,30)+'…':g.name));if(g.name!=='Groupe non attribué')activate(n,()=>onGroup(g.name));groupEls.set(id,n);scene.append(n)}
  for(const [id,r] of visible){const pos=positions.get(id);if(!pos)continue;const n=sv('g',{transform:'translate('+pos.x+' '+pos.y+')',class:'graph-node'+(id===selected?' selected':'')+(r.controversy?' debated':'')+(r.species!==species?' cross-species':'')+(!matches.has(id)?' context-node':''),'data-node-id':id,...(movable.has(id)?{'data-drag-id':id}:{}),'aria-label':r.name+(r.controversy?', sujet à débat':'')});n.append(sv('rect',{x:-W/2,y:-H/2,width:W,height:H,rx:6}));label(n,nodeLabel(r));n.append(sv('text',{x:0,y:18,'text-anchor':'middle',class:'graph-sub'},r.species!==species?'C. '+r.species:r.controversy?'SUJET À DÉBAT':r.status==='index'?'À DOCUMENTER':r.kind.length>24?r.kind.slice(0,23)+'…':r.kind));n.append(sv('title',{},r.name+' · '+r.kind));activate(n,()=>onSelect(id));nodeEls.set(id,n);scene.append(n)}
  if(!visible.size)scene.append(sv('text',{x:bounds.w/2,y:bounds.h/2,'text-anchor':'middle'},'Aucun résultat'));
  activeScene={manual,groups,nodeEls,refresh,highlight};refresh();highlight();if(changed||needsFit)fit();else{resize();apply()}
 }
 svg.addEventListener('wheel',e=>{e.preventDefault();const b=svg.getBoundingClientRect();zoomAt(e.deltaY<0?1.13:1/1.13,e.clientX-b.left,e.clientY-b.top)},{passive:false});
 svg.addEventListener('pointerdown',e=>{if(e.button!==0||!e.isPrimary||drag)return;suppressClick=false;const block=e.target.closest('.graph-node[data-drag-id]')?.getAttribute('data-drag-id'),keys=block&&activeScene?[block]:[];drag={id:e.pointerId,x:e.clientX,y:e.clientY,tx,ty,moved:false,keys,initial:new Map(keys.map(k=>[k,{...(activeScene.manual.get(k)||{x:0,y:0})}]))}});
 svg.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved){if(Math.hypot(dx,dy)<5)return;drag.moved=true;suppressClick=true;svg.setPointerCapture(e.pointerId);svg.classList.add('is-panning')}e.preventDefault();if(drag.keys.length&&activeScene){for(const k of drag.keys){const p=drag.initial.get(k);activeScene.manual.set(k,{x:p.x+dx/zoom,y:p.y+dy/zoom})}activeScene.refresh()}else{tx=drag.tx+dx;ty=drag.ty+dy;apply()}});
 function stop(e){if(!drag||drag.id!==e.pointerId)return;if(drag.moved)suppressClick=true;drag=null;svg.classList.remove('is-panning')}
 window.addEventListener('pointerup',stop);window.addEventListener('pointercancel',stop);svg.addEventListener('lostpointercapture',stop);
 svg.addEventListener('click',e=>{if(suppressClick&&e.detail!==0){e.preventDefault();e.stopImmediatePropagation();suppressClick=false}},true);
 svg.addEventListener('keydown',e=>{if(e.target!==svg)return;const {w,h}=dimensions();if(['+','=','-','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key)){e.preventDefault();if(e.key==='+'||e.key==='=')zoomAt(1.2,w/2,h/2);else if(e.key==='-')zoomAt(1/1.2,w/2,h/2);else if(e.key==='Home')fit();else{tx+=(e.key==='ArrowLeft'?40:e.key==='ArrowRight'?-40:0);ty+=(e.key==='ArrowUp'?40:e.key==='ArrowDown'?-40:0);apply()}}});
 svg.addEventListener('pointerover',e=>{if(drag||mode!=='overview')return;const n=e.target.closest('.graph-node');if(!n)return;hoverId=n.dataset.nodeId;activeScene?.highlight()});
 svg.addEventListener('pointerout',e=>{if(drag||!hoverId||e.relatedTarget?.closest?.('.graph-node')===e.target.closest('.graph-node'))return;hoverId=null;activeScene?.highlight()});
 svg.addEventListener('pointerleave',()=>{hoverId=null;activeScene?.highlight()});
 host.querySelectorAll('[data-graph-action]').forEach(b=>b.addEventListener('click',()=>{const a=b.dataset.graphAction,{w,h}=dimensions();if(a==='fit')fit();else if(a==='reset'){offsetMap().clear();if(args){build(args);fit()}}else if(a==='links'){showAll=!showAll;b.setAttribute('aria-pressed',String(showAll));b.textContent=showAll?'Tous les liens':'Liens directs';activeScene?.highlight()}else if(a==='expand'){expanded=!expanded;host.classList.toggle('graph-expanded',expanded);b.setAttribute('aria-pressed',String(expanded));b.textContent=expanded?'Réduire':'Agrandir';if(expanded)host.scrollIntoView({block:'start'});requestAnimationFrame(resize)}else zoomAt(a==='in'?1.25:0.8,w/2,h/2)}));
 host.querySelectorAll('[data-graph-mode]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.graphMode;host.querySelector('[data-graph-action=links]').hidden=mode!=='overview';host.querySelectorAll('[data-graph-mode]').forEach(v=>v.setAttribute('aria-pressed',String(v===b)));if(args)build(args)}));
 new ResizeObserver(()=>{if(args)resize()}).observe(host);
 return {render(v){args=v;build(v)},fit,getMode:()=>mode};
}
