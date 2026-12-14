import { mountCards } from '/atlas-genetique/atlas-cards.js?v=19';
const res=await fetch('/atlas-genetique/data.json?v=19');if(!res.ok)throw Error('Herbarium indisponible');mountCards(document.querySelector('#herbarium'),await res.json(),id=>{location.href='/atlas-genetique/?cultivar='+encodeURIComponent(id)+'#detail'});
