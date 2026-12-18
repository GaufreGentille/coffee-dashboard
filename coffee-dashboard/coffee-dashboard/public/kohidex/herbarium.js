import { mountCards } from '/atlas-genetique/atlas-cards.js?v=39';
const res=await fetch('/atlas-genetique/data.json?v=36');if(!res.ok)throw Error('Kohidex indisponible');
const data=await res.json();
mountCards(document.querySelector('#herbarium'),data,id=>{location.href='/atlas-genetique/?cultivar='+encodeURIComponent(id)+'#detail'});
