import { useState,useEffect,useRef,useCallback,useMemo } from 'react'
import { demoTier,tiers } from '../lib/kohidexLoot.mjs'
import { isKohidexPreview as preview, kohidexTestDb, kohidexRpc as rpc } from '../lib/kohidexTestClient'
import KohidexTestAuth,{useKohidexTestAuth} from './KohidexTestAuth'
import './kohidex.css'
import KohidexRewards from './KohidexRewards'
import KohidexTrades from './KohidexTrades'
import KohidexAdmin from './KohidexAdmin'
import KohidexMissionAdmin from './KohidexMissionAdmin'
import KohidexEventAdmin from './KohidexEventAdmin'
const enabled=Boolean(kohidexTestDb)
const demoModule=()=>import('../lib/kohidexDemo.mjs')
const PAGE_SIZE=12;
const TAB_HASH={packs:'kd-packs',album:'kd-album',missions:'kd-rewards',success:'kd-success',trades:'kd-trades',admin:'kd-admin'};
const readTab=()=>({'#kd-packs':'packs','#kd-history':'packs','#kd-album':'album','#kd-rewards':'missions','#kd-success':'success','#kd-trades':'trades','#kd-admin':'admin','#kd-mission-admin':'admin'}[location.hash]||'packs');
let rendererPromise;
function loadAlbumRenderer(){
 if(customElements.get('kohidex-album-cards'))return Promise.resolve();
 if(!rendererPromise)rendererPromise=new Promise((resolve,reject)=>{
  const script=document.createElement('script');script.type='module';script.src='/herbarium/album-cards.js?v=1';
  script.onload=()=>customElements.get('kohidex-album-cards')?resolve():reject(Error('Moteur de cartes indisponible'));
  script.onerror=()=>{script.remove();reject(Error('Moteur de cartes indisponible'))};document.head.append(script);
 }).catch(e=>{rendererPromise=null;throw e});
 return rendererPromise;
}
function AlbumCards({rows,entries}){
 const host=useRef(null),[error,setError]=useState('');
 useEffect(()=>{let active=true;setError('');loadAlbumRenderer().then(()=>{if(active&&host.current)host.current.albumData={rows,entries}}).catch(e=>{if(active)setError(e.message)});return()=>{active=false}},[rows,entries]);
 return <>{error&&<p role="alert" className="kd-error">{error}</p>}<kohidex-album-cards ref={host}/></>;
}
export default function KohidexPage(){
 const auth=useKohidexTestAuth(),[mode,setMode]=useState(()=>preview()&&new URLSearchParams(location.search).get('mode')==='member'?'member':'demo');
 if(!preview())return <section className="kd-page"><h1>Kohidex<span>.</span></h1><p>La collection personnelle est en préparation.</p><a href="/herbarium/">Consulter le catalogue</a></section>;
 return <KohidexCollection key={mode==='demo'?'demo':'member:'+(auth.user?.id||'guest')} mode={mode} setMode={setMode} auth={auth}/>;
}
function KohidexCollection({mode,setMode,auth}){
 const {user,loading}=auth,[rows,setRows]=useState([]),[state,setState]=useState(null),[error,setError]=useState(''),[busy,setBusy]=useState(false),[selected,setSelected]=useState(null),[filter,setFilter]=useState('all'),[search,setSearch]=useState(''),[rarity,setRarity]=useState('all'),[order,setOrder]=useState('number'),[page,setPage]=useState(1)
 const [tab,setTab]=useState(readTab),[adminAccess,setAdminAccess]=useState(null);
 const tabNav=useRef(null);
 const frame=useRef(null),active=useRef(null),inFlight=useRef(null),generation=useRef(0)
 useEffect(()=>{if(!preview())return;let live=true;fetch('/atlas-genetique/data.json?v=33').then(r=>{if(!r.ok)throw Error('Catalogue indisponible');return r.json()}).then(d=>{if(live)setRows(d.rows.filter(r=>r.collectible?.art?.preview).sort((a,b)=>a.collectible.number.localeCompare(b.collectible.number)))}).catch(e=>{if(live)setError(e.message)});return()=>{live=false}},[])
 const refresh=useCallback(async()=>{if(!rows.length||!preview())return;const g=generation.current;try{const result=mode==='demo'?await(await demoModule()).demoState(rows):enabled&&user?await rpc('ks_kohidex_state'):null;if(g===generation.current){setState(result);setError('')}}catch(e){if(g===generation.current){setState(null);setError(e.message||'Collection indisponible')}}},[mode,rows,user?.id])
 useEffect(()=>{generation.current++;active.current=null;inFlight.current=null;setSelected(null);setState(null);setError('');refresh();return()=>{generation.current++}},[refresh])
 const hasState=Boolean(state);
 useEffect(()=>{if(mode!=='member'||!user||!hasState){setAdminAccess(null);return;}let live=true;rpc('ks_kohidex_rewards').then(data=>{if(live)setAdminAccess(data.isAdmin===true)}).catch(()=>{if(live)setAdminAccess(false)});return()=>{live=false}},[mode,user?.id,hasState]);
 const tabs=[{id:'packs',label:'Mes boosters'},{id:'album',label:'Mon album'},{id:'missions',label:'Missions'},{id:'success',label:'Succès'},...(mode==='member'?[{id:'trades',label:'Échanges'}]:[]),...(mode==='demo'||adminAccess===true?[{id:'admin',label:mode==='demo'?'Administration (test)':'Administration'}]:[])];
 const visibleTab=tabs.some(t=>t.id===tab)?tab:'packs';
 function switchTab(id,focus=false){if(active.current||!tabs.some(t=>t.id===id))return;setTab(id);const hash='#'+TAB_HASH[id];if(location.hash!==hash)window.history.pushState(window.history.state,'',location.pathname+location.search+hash);if(focus)tabNav.current?.querySelector('[data-tab="'+id+'"]')?.focus();}
 useEffect(()=>{function sync(){if(active.current){if(location.hash!=='#kd-packs')window.history.replaceState(window.history.state,'',location.pathname+location.search+'#kd-packs');return;}setTab(readTab())}window.addEventListener('hashchange',sync);window.addEventListener('popstate',sync);return()=>{window.removeEventListener('hashchange',sync);window.removeEventListener('popstate',sync)}},[]);
 function tabKey(e,id){if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const i=tabs.findIndex(t=>t.id===id);const next=e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;switchTab(tabs[next].id,true);}
 function choose(pack){if(active.current)return;const session=crypto.randomUUID();const selection={pack,session};active.current=selection;inFlight.current=null;setSelected(selection)}
 function close(){active.current=null;inFlight.current=null;setSelected(null);refresh()}
 useEffect(()=>{
  async function onMessage(event){
   const current=active.current;
   if(!current||event.origin!==location.origin||event.source!==frame.current?.contentWindow||event.data?.session!==current.session)return;
   if(event.data.type==='kohidex-close'){close();return}
   if(event.data.type!=='kohidex-open'||typeof event.data.request!=='string')return;
   const source=event.source,request=event.data.request,g=generation.current;
   try{
    if(!inFlight.current)inFlight.current=mode==='demo'?demoModule().then(m=>m.demoOpen(rows,current.pack.id)):rpc('ks_kohidex_open',{p_pack:current.pack.id});
    const pulls=await inFlight.current;
    if(active.current!==current||g!==generation.current)return;
    source.postMessage({type:'kohidex-result',session:current.session,request,pulls},location.origin);refresh();
   }catch(e){if(active.current===current&&g===generation.current){inFlight.current=null;source.postMessage({type:'kohidex-result',session:current.session,request,error:e.message||'Ouverture indisponible'},location.origin)}}
  }
  window.addEventListener('message',onMessage);return()=>window.removeEventListener('message',onMessage)
 },[mode,rows,refresh])
 async function extra(){if(busy||mode!=='demo')return;setBusy(true);try{await(await demoModule()).demoGrant();await refresh()}catch(e){setError(e.message)}finally{setBusy(false)}}
 const owned=useMemo(()=>new Map((state?.cards||[]).map(c=>[c.id,c.quantity])),[state]),cards=useMemo(()=>{const eligible=new Set(state?.catalogue||rows.map(r=>r.id));return rows.filter(r=>eligible.has(r.id))},[state,rows]),available=(state?.packs||[]).filter(p=>!p.opened_at),history=(state?.packs||[]).filter(p=>p.opened_at).reverse(),total=[...owned.values()].reduce((a,b)=>a+b,0)
 const stats=useMemo(()=>tiers.map((name,i)=>{const subset=cards.filter(r=>demoTier(r)===i);return {name,all:subset.length,owned:subset.filter(r=>owned.has(r.id)).length}}),[cards,owned])
 const normalize=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const visible=useMemo(()=>{const result=cards.filter(r=>(filter==='all'||(filter==='owned'?owned.has(r.id):filter==='missing'?!owned.has(r.id):(owned.get(r.id)||0)>1))&&(rarity==='all'||demoTier(r)===Number(rarity))&&(!search||normalize([r.name,r.collectible.name,r.collectible.number,r.species].join(' ')).includes(normalize(search))));if(order==='rarity')result.sort((a,b)=>demoTier(b)-demoTier(a)||a.collectible.number.localeCompare(b.collectible.number));else if(order==='quantity')result.sort((a,b)=>(owned.get(b.id)||0)-(owned.get(a.id)||0)||a.collectible.number.localeCompare(b.collectible.number));else if(order==='name')result.sort((a,b)=>(a.collectible.name||a.name).localeCompare(b.collectible.name||b.name,'fr'));return result;},[cards,owned,filter,rarity,search,order])
 const pages=Math.max(1,Math.ceil(visible.length/PAGE_SIZE)),safePage=Math.min(page,pages);
 const pageRows=useMemo(()=>visible.slice((safePage-1)*PAGE_SIZE,safePage*PAGE_SIZE),[visible,safePage]);
 const albumEntries=useMemo(()=>Object.fromEntries(pageRows.map(r=>[r.id,{quantity:owned.get(r.id)||0,rarity:tiers[demoTier(r)]}])),[pageRows,owned])
 useEffect(()=>setPage(1),[filter,rarity,search,order,mode])
 if(!preview())return <section className="kd-page"><h1>Kohidex<span>.</span></h1><p>La collection personnelle est en préparation.</p><a href="/herbarium/">Consulter le catalogue</a></section>
 return <section className="kd-page"><header className="kd-heading"><div><p className="kd-eyebrow">KISSA SŌKO / SAISON 01 · VARIÉTÉS</p><h1>Ma collection<span>.</span></h1></div><a href="/herbarium/">Catalogue complet →</a></header>
 <div className="kd-switch"><button type="button" disabled={!!selected} aria-pressed={mode==='demo'} onClick={()=>setMode('demo')}>Démonstration locale</button><button type="button" disabled={!!selected||!enabled} aria-pressed={mode==='member'} onClick={()=>setMode('member')}>Compte membre (test)</button></div>
 <p className="kd-notice">{mode==='demo'?'Démonstration locale, sans compte.': 'Kohidex-dev · comptes et tirages de test indépendants de Kissa Sōko.'}</p>
 {mode==='member'&&<KohidexTestAuth user={user} loading={loading} disabled={!!selected}/>} 
 {mode==='member'&&user&&!state&&!loading&&<p>Si l'accès est refusé, le compte doit être autorisé dans Kohidex-dev après confirmation de l'adresse.</p>}
 {error&&<p role="alert" className="kd-error">{error} <button type="button" onClick={refresh}>Réessayer</button></p>}
 {state&&<><div className="kd-stats"><div><strong>{owned.size}/{cards.length}</strong><span>Cartes uniques</span></div><div><strong>{total-owned.size}</strong><span>Doublons</span></div><div><strong>{available.length}</strong><span>Boosters disponibles</span></div><div><strong>{history.length}</strong><span>Ouvertures</span></div></div>
 <progress value={owned.size} max={Math.max(cards.length,1)} aria-label="Progression de la collection"/>
 <nav ref={tabNav} className="kd-section-nav kd-tabs" role="tablist" aria-label="Kohidex">{tabs.map(t=><button type="button" key={t.id} data-tab={t.id} id={'kd-tab-'+t.id} role="tab" aria-selected={visibleTab===t.id} aria-controls={'kd-panel-'+t.id} tabIndex={visibleTab===t.id?0:-1} disabled={!!selected&&t.id!=='packs'} onClick={()=>switchTab(t.id)} onKeyDown={e=>tabKey(e,t.id)}>{t.label}{t.id==='packs'&&available.length>0&&<span className="kd-tab-count">{available.length}</span>}</button>)}</nav>
 {visibleTab==='packs'&&<section className="kd-tab-panel" role="tabpanel" id="kd-panel-packs" aria-labelledby="kd-tab-packs">
 <div className="kd-packs" id="kd-packs"><div><p className="kd-eyebrow">RÉCOMPENSES</p><h2>Mes boosters<span>.</span></h2><p>{available.length?'Un booster vous attend.':'Aucun booster disponible.'}</p></div>{available[0]&&<button className="kd-button" disabled={!!selected} onClick={()=>choose(available[0])}>Ouvrir un booster →</button>}{mode==='demo'&&<button className="kd-secondary" disabled={busy||!!selected} onClick={extra}>Ajouter un booster fictif</button>}</div>
 {selected&&<div className="kd-opening"><button className="kd-secondary" onClick={close}>Retour à ma collection</button><iframe key={selected.session} ref={frame} title="Ouverture Kohidex" src={'/herbarium/booster.html?collection='+encodeURIComponent(selected.session)} /></div>}
 <details className="kd-history"><summary>Historique des ouvertures ({history.length})</summary>{history.map(p=><div key={p.id}><span>{new Date(p.opened_at).toLocaleString('fr-FR')} · Saison {p.season}</span><button className="kd-secondary" disabled={!!selected} onClick={()=>choose(p)}>Revoir le tirage</button></div>)}</details></section>}
 {visibleTab==='album'&&<section className="kd-tab-panel" role="tabpanel" id="kd-panel-album" aria-labelledby="kd-tab-album">
 <div className="kd-album-head" id="kd-album"><div><p className="kd-eyebrow">ALBUM / SAISON 01</p><h2>Mon album<span>.</span></h2><p>{cards.length} cartes à collectionner · Variétés</p></div><label className="kd-season">Saison<select value="1" onChange={()=>setPage(1)}><option value="1">01 · Variétés</option></select></label></div>
 <div className="kd-rarity-progress" aria-label="Progression par rareté">{stats.map((s,i)=><button type="button" key={s.name} className={'kd-rarity kd-rarity-'+i} aria-pressed={rarity===String(i)} onClick={()=>setRarity(v=>v===String(i)?'all':String(i))}><span>{s.name}</span><strong>{s.owned}/{s.all}</strong><progress value={s.owned} max={Math.max(1,s.all)} aria-label={s.name}/></button>)}</div>
 <div className="kd-toolbar"><div className="kd-filter-tabs" aria-label="Filtrer la collection">{[['all','Toutes'],['owned','Possédées'],['missing','Manquantes'],['duplicates','Doublons']].map(([value,label])=><button type="button" key={value} aria-pressed={filter===value} onClick={()=>setFilter(value)}>{label}</button>)}</div><div className="kd-filter-fields"><label>Rareté<select value={rarity} onChange={e=>setRarity(e.target.value)}><option value="all">Toutes</option>{tiers.map((t,i)=><option key={t} value={i}>{t}</option>)}</select></label><label>Tri<select value={order} onChange={e=>setOrder(e.target.value)}><option value="number">Numéro</option><option value="rarity">Rareté décroissante</option><option value="quantity">Quantité</option><option value="name">Nom</option></select></label><label>Recherche<input placeholder="Nom, numéro, espèce…" value={search} onChange={e=>setSearch(e.target.value)}/></label></div></div>
 <div className="kd-page-status" aria-live="polite">{visible.length?((safePage-1)*PAGE_SIZE+1)+'–'+Math.min(safePage*PAGE_SIZE,visible.length)+' sur '+visible.length+' cartes':'Aucune carte'}</div>
 {visible.length?<AlbumCards rows={pageRows} entries={albumEntries}/>:<div className="kd-empty-results"><p>Aucune carte ne correspond à ces filtres.</p><button className="kd-secondary" onClick={()=>{setFilter('all');setRarity('all');setSearch('')}}>Afficher toutes les cartes</button></div>}
 {pages>1&&<nav className="kd-pagination" aria-label="Pages de l’album"><button type="button" className="kd-secondary" disabled={safePage===1} onClick={()=>setPage(safePage-1)}>← Précédente</button><label>Page <select value={safePage} onChange={e=>setPage(Number(e.target.value))}>{Array.from({length:pages},(_,i)=><option key={i+1} value={i+1}>{i+1}</option>)}</select> / {pages}</label><button type="button" className="kd-secondary" disabled={safePage===pages} onClick={()=>setPage(safePage+1)}>Suivante →</button></nav>}
</section>}
 {(visibleTab==='missions'||visibleTab==='success')&&<section className="kd-tab-panel" role="tabpanel" id={'kd-panel-'+visibleTab} aria-labelledby={'kd-tab-'+visibleTab}><KohidexRewards mode={mode} state={state} rows={cards} refresh={refresh} disabled={!!selected} section={visibleTab} onBoosters={()=>switchTab('packs')}/></section>}
 {visibleTab==='trades'&&mode==='member'&&<section className="kd-tab-panel" role="tabpanel" id="kd-panel-trades" aria-labelledby="kd-tab-trades"><KohidexTrades rows={cards} state={state} refresh={refresh} disabled={!!selected}/></section>}
 {visibleTab==='admin'&&(mode==='demo'||adminAccess===true)&&<section className="kd-tab-panel" role="tabpanel" id="kd-panel-admin" aria-labelledby="kd-tab-admin">{mode==='demo'?<KohidexAdmin state={state} rows={cards} refresh={refresh} disabled={!!selected}/>:<><h2>Administration<span>.</span></h2><KohidexMissionAdmin rows={cards} disabled={!!selected}/><KohidexEventAdmin disabled={!!selected}/></>}</section>}</>}
 {!state&&!error&&!(mode==='member'&&!user)&&<p>Chargement de la collection…</p>}</section>
}
