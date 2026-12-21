import { mountCards } from '/atlas-genetique/atlas-cards.js?v=41';
const res=await fetch('/atlas-genetique/data.json?v=36');if(!res.ok)throw Error('Kohidex indisponible');
const data=await res.json();
const controller=mountCards(document.querySelector('#herbarium'),data,id=>{location.href='/atlas-genetique/?cultivar='+encodeURIComponent(id)+'#detail'},{catalogueOwned:new Set()});
const status=document.getElementById('catalogue-ownership-status');
const texts={
 loading:'Chargement de tes cartes découvertes…',
 guest:'Connecte-toi via « Ma collection » pour retrouver tes cartes découvertes en couleur.',
 ready:'Tes cartes découvertes sont en couleur.',
 error:'Impossible de récupérer tes cartes découvertes pour le moment.'
};
const show=(ids,phase)=>{controller.setCatalogueOwnership(ids);status.textContent=texts[phase];};
show([], 'loading');
import('/assets/kohidex-ownership.js?v=1').then(({observeCatalogueOwnership})=>observeCatalogueOwnership(show)).catch(()=>show([], 'error'));
