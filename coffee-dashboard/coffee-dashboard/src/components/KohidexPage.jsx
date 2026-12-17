import { useState,useEffect,useRef,useCallback } from 'react'
import { useCommunityAuth } from './CommunityAuth'
import { communityDb } from '../lib/communityClient'
import './kohidex.css'
const preview=()=>location.hostname==='deploy-preview-13--kissasoko.netlify.app'||['localhost','127.0.0.1'].includes(location.hostname)
const enabled=import.meta.env.VITE_KOHIDEX_TEST_ENABLED==='true'
const demoModule=()=>import(/* @vite-ignore */ '/herbarium/collection-demo.js?v=1')
async function rpc(name,args){const {data,error}=await communityDb.rpc(name,args);if(error)throw error;return data}
export default function KohidexPage(){
 const {user,loading,openAuth}=useCommunityAuth(),[mode,setMode]=useState('demo'),[rows,setRows]=useState([]),[state,setState]=useState(null),[error,setError]=useState(''),[busy,setBusy]=useState(false),[selected,setSelected]=useState(null),[filter,setFilter]=useState('all'),[search,setSearch]=useState('')
 const frame=useRef(null),active=useRef(null),inFlight=useRef(null),generation=useRef(0)
 useEffect(()=>{if(!preview())return;let live=true;fetch('/atlas-genetique/data.json?v=33').then(r=>{if(!r.ok)throw Error('Catalogue indisponible');return r.json()}).then(d=>{if(live)setRows(d.rows.filter(r=>r.collectible?.art?.preview).sort((a,b)=>a.collectible.number.localeCompare(b.collectible.number)))}).catch(e=>{if(live)setError(e.message)});return()=>{live=false}},[])
 const refresh=useCallback(async()=>{if(!rows.length||!preview())return;const g=generation.current;try{const result=mode==='demo'?await(await demoModule()).demoState(rows):enabled&&communityDb&&user?await rpc('ks_kohidex_state'):null;if(g===generation.current){setState(result);setError('')}}catch(e){if(g===generation.current){setState(null);setError(e.message||'Collection indisponible')}}},[mode,rows,user?.id])
 useEffect(()=>{generation.current++;active.current=null;inFlight.current=null;setSelected(null);setState(null);setError('');refresh();return()=>{generation.current++}},[refresh])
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
 const owned=new Map((state?.cards||[]).map(c=>[c.id,c.quantity])),eligible=new Set(state?.catalogue||rows.map(r=>r.id)),cards=rows.filter(r=>eligible.has(r.id)),available=(state?.packs||[]).filter(p=>!p.opened_at),history=(state?.packs||[]).filter(p=>p.opened_at).reverse(),total=[...owned.values()].reduce((a,b)=>a+b,0)
 const visible=cards.filter(r=>(filter==='all'||(filter==='owned'?owned.has(r.id):filter==='missing'?!owned.has(r.id):(owned.get(r.id)||0)>1))&&(!search||[r.name,r.collectible.name,r.collectible.number,r.species].join(' ').toLowerCase().includes(search.toLowerCase())))
 if(!preview())return <section className="kd-page"><h1>Kohidex<span>.</span></h1><p>La collection personnelle est en préparation.</p><a href="/herbarium/">Consulter le catalogue</a></section>
 return <section className="kd-page"><header className="kd-heading"><div><p className="kd-eyebrow">KISSA SŌKO / SAISON 01 · VARIÉTÉS</p><h1>Ma collection<span>.</span></h1><p>Le café à collectionner, une carte à la fois.</p></div><a href="/herbarium/">Catalogue complet →</a></header>
 <div className="kd-switch"><button type="button" disabled={!!selected} aria-pressed={mode==='demo'} onClick={()=>setMode('demo')}>Démonstration locale</button><button type="button" disabled={!!selected||!enabled} aria-pressed={mode==='member'} onClick={()=>setMode('member')}>Compte membre (test)</button></div>
 <p className="kd-notice">{mode==='demo'?'Collection fictive sauvegardée uniquement dans ce navigateur. Aucun compte ni récompense réelle.': 'Compte de test autorisé uniquement. Les tirages sont enregistrés sur le serveur.'} {!enabled&&' Le mode membre attend la configuration de la base de test.'}</p>
 {mode==='member'&&!user&&!loading&&<button className="kd-button" onClick={openAuth}>Se connecter / S’inscrire →</button>}
 {error&&<p role="alert" className="kd-error">{error} <button type="button" onClick={refresh}>Réessayer</button></p>}
 {state&&<><div className="kd-stats"><div><strong>{owned.size}/{cards.length}</strong><span>Cartes uniques</span></div><div><strong>{total-owned.size}</strong><span>Doublons</span></div><div><strong>{available.length}</strong><span>Boosters disponibles</span></div><div><strong>{history.length}</strong><span>Ouvertures</span></div></div>
 <progress value={owned.size} max={Math.max(cards.length,1)} aria-label="Progression de la collection"/>
 <div className="kd-packs"><div><p className="kd-eyebrow">RÉCOMPENSES</p><h2>Mes boosters<span>.</span></h2><p>{available.length?'Un booster vous attend.':'Aucun booster disponible.'}</p></div>{available[0]&&<button className="kd-button" disabled={!!selected} onClick={()=>choose(available[0])}>Ouvrir un booster →</button>}{mode==='demo'&&<button className="kd-secondary" disabled={busy||!!selected} onClick={extra}>Ajouter un booster fictif</button>}</div>
 {selected&&<div className="kd-opening"><button className="kd-secondary" onClick={close}>Retour à ma collection</button><iframe key={selected.session} ref={frame} title="Ouverture Kohidex" src={'/herbarium/booster.html?collection='+encodeURIComponent(selected.session)} /></div>}
 <div className="kd-album-head"><h2>Mon album<span>.</span></h2><div><label>Afficher <select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">Toutes</option><option value="owned">Possédées</option><option value="missing">Manquantes</option><option value="duplicates">Doublons</option></select></label><input aria-label="Rechercher une carte" placeholder="Nom, numéro, espèce…" value={search} onChange={e=>setSearch(e.target.value)}/></div></div>
 <div className="kd-album">{visible.map(r=>{const n=owned.get(r.id)||0;return <article className={'kd-slot '+(n?'is-owned':'')} key={r.id}><div className="kd-card">{n?<><img src={r.collectible.art.file} alt="" loading="lazy" style={{objectPosition:r.collectible.art.position||'50% 50%'}}/><span>{r.collectible.name||r.name}</span></>:<span>À découvrir</span>}</div><div className="kd-card-meta"><span>#{r.collectible.number} · {r.collectible.name||r.name}</span><b>{n?'×'+n:'–'}</b></div></article>})}</div>{!visible.length&&<p>Aucune carte ne correspond à ce filtre.</p>}
 <details className="kd-history"><summary>Historique des ouvertures ({history.length})</summary>{history.map(p=><div key={p.id}><span>{new Date(p.opened_at).toLocaleString('fr-FR')} · Saison {p.season}</span><button className="kd-secondary" disabled={!!selected} onClick={()=>choose(p)}>Revoir le tirage</button></div>)}</details></>}
 {!state&&!error&&!(mode==='member'&&!user)&&<p>Chargement de la collection…</p>}</section>
}
