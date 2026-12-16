import { mountCards } from '/atlas-genetique/atlas-cards.js?v=32';
const res=await fetch('/atlas-genetique/data.json?v=33');if(!res.ok)throw Error('Herbarium indisponible');
const data=await res.json(),entries=data.rows.filter(r=>r.collectible);
document.querySelector('#herbarium-total').textContent=entries.length;
document.querySelector('#herbarium-photo-total').textContent=entries.filter(r=>r.collectible.art?.preview).length;
mountCards(document.querySelector('#herbarium'),data,id=>{location.href='/atlas-genetique/?cultivar='+encodeURIComponent(id)+'#detail'});
