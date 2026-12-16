import { mountCards } from '/atlas-genetique/atlas-cards.js?v=32';
const res=await fetch('/atlas-genetique/data.json?v=32');if(!res.ok)throw Error('Herbarium indisponible');
const data=await res.json();
const entries=data.rows.filter(r=>r.collectible);
if(location.hostname==='deploy-preview-13--kissasoko.netlify.app'){
 await Promise.all(entries.filter(r=>r.collectible.art?.pendingUpload).map(async r=>{
  const art=r.collectible.art;
  try{const response=await fetch(art.file+'?v=32',{method:'HEAD',cache:'no-store'});art.preview=response.ok&&/^image\//i.test(response.headers.get('content-type')||'');}catch{art.preview=false;}
 }));
}
document.querySelector('#herbarium-total').textContent=entries.length;
document.querySelector('#herbarium-photo-total').textContent=entries.filter(r=>r.collectible.art?.preview).length;
mountCards(document.querySelector('#herbarium'),data,id=>{location.href='/atlas-genetique/?cultivar='+encodeURIComponent(id)+'#detail'});
