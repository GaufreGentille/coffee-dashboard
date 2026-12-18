import {mountCards} from '/atlas-genetique/atlas-cards.js?v=38';
// Shadow DOM keeps the shared atlas stylesheet from changing the React site.
// Cards, full-art masks, emboss and the enlargement dialog use the original renderer.
class KohidexAlbumCards extends HTMLElement {
 constructor(){super();this.attachShadow({mode:'open'});this.controller=null;this.payload=null;this.revision=0;}
 connectedCallback(){if(this.payload)this.renderAlbum();}
 disconnectedCallback(){this.revision++;this.controller?.destroy();this.controller=null;}
 set albumData(value){this.payload=value;if(this.isConnected)this.renderAlbum();}
 renderAlbum(){
  const rev=++this.revision;this.controller?.destroy();this.controller=null;
  const {rows,entries}=this.payload||{rows:[],entries:{}};this.shadowRoot.replaceChildren();
  const link=document.createElement('link');link.rel='stylesheet';link.href='/atlas-genetique/atlas.css?v=35';
  const styles=document.createElement('link');styles.rel='stylesheet';styles.href='/herbarium/album-cards.css?v=2';
  const host=document.createElement('div');host.className='herbarium-page kd-album-surface';
  const controls=document.createElement('div');controls.hidden=true;
  for(const id of ['card-species','card-edition','card-origin','card-genetics','card-sensory','card-finish']){const select=document.createElement('select');select.id=id;select.append(new Option('',''));controls.append(select);}
  const count=document.createElement('p');count.className='tcg-count';controls.append(count);
  const grid=document.createElement('div');grid.className='tcg-grid';host.append(controls,grid);this.shadowRoot.append(link,styles,host);
  if(rev!==this.revision||!rows.length)return;
  this.controller=mountCards(host,{rows},id=>{location.href='/atlas-genetique/?cultivar='+encodeURIComponent(id)+'#detail'},{album:entries,dialogHost:host});
 }
}
if(!customElements.get('kohidex-album-cards'))customElements.define('kohidex-album-cards',KohidexAlbumCards);
