import {useEffect,useRef,useState} from 'react'
let rendererPromise;
function loadAlbumRenderer(){
 if(customElements.get('kohidex-album-cards'))return Promise.resolve();
 if(!rendererPromise)rendererPromise=new Promise((resolve,reject)=>{
  const script=document.createElement('script');script.type='module';script.src='/herbarium/album-cards.js?v=2';
  script.onload=()=>customElements.get('kohidex-album-cards')?resolve():reject(Error('Moteur de cartes indisponible'));
  script.onerror=()=>{script.remove();reject(Error('Moteur de cartes indisponible'))};document.head.append(script);
 }).catch(e=>{rendererPromise=null;throw e});
 return rendererPromise;
}
export default function KohidexCardRenderer({rows,entries,variant}){
 const host=useRef(null),[error,setError]=useState('');
 useEffect(()=>{let active=true;setError('');loadAlbumRenderer().then(()=>{if(active&&host.current)host.current.albumData={rows,entries}}).catch(e=>{if(active)setError(e.message)});return()=>{active=false}},[rows,entries]);
 return <>{error&&<p role="alert" className="kd-error">{error}</p>}<kohidex-album-cards ref={host} variant={variant}/></>;
}
