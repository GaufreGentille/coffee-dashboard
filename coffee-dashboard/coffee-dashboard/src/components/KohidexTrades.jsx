import {useEffect,useMemo,useRef,useState} from 'react'
import {kohidexRpc} from '../lib/kohidexTestClient'
import {demoTier,tiers} from '../lib/kohidexLoot.mjs'
import {filterTradeOffers,TRADE_PAGE_SIZE} from '../lib/kohidexTrades.mjs'
import KohidexCardRenderer from './KohidexCardRenderer'

function TradeCard({card,id,label,quantity}){
 // Full catalogue card art, no implied ownership of another member's card.
 const data=useMemo(()=>card?{rows:[card],entries:{[id]:{quantity:1,rarity:tiers[demoTier(card)]}}}:null,[card,id]);
 return <div className="kd-trade-card"><span className="kd-trade-caption">{label}</span>
 {data?<KohidexCardRenderer rows={data.rows} entries={data.entries} variant="trade"/>:<div className="kd-trade-placeholder">Carte indisponible</div>}
 <strong>{card?.collectible?.name||card?.name||id}</strong>
 {card&&<small>#{card.collectible.number} · {tiers[demoTier(card)]}</small>}
 {quantity!=null&&<small>{quantity===0?'Manquante dans ton album':quantity===1?'1 exemplaire dans ton album':quantity+' exemplaires dans ton album'}</small>}
 </div>
}
export default function KohidexTrades({rows,state,refresh,disabled}){
 const [offers,setOffers]=useState([]),[offered,setOffered]=useState(''),[wanted,setWanted]=useState(''),[filter,setFilter]=useState('all'),[query,setQuery]=useState(''),[page,setPage]=useState(1),[busy,setBusy]=useState(false),[loading,setLoading]=useState(true),[error,setError]=useState(''),[message,setMessage]=useState('');
 const request=useRef(0),working=useRef(false),mounted=useRef(false);
 const owned=useMemo(()=>new Map((state.cards||[]).map(c=>[c.id,c.quantity])),[state.cards]),byId=useMemo(()=>new Map(rows.map(r=>[r.id,r])),[rows]);
 const name=id=>{const r=byId.get(id);return r?(r.collectible.name||r.name)+' · '+tiers[demoTier(r)]:id};
 const doubles=rows.filter(r=>(owned.get(r.id)||0)>1);
 async function load(){const version=++request.current;setLoading(true);try{const data=await kohidexRpc('ks_kohidex_trades');if(mounted.current&&version===request.current)setOffers(data)}catch(e){if(mounted.current&&version===request.current)setError(e.message||'Offres indisponibles')}finally{if(mounted.current&&version===request.current)setLoading(false)}}
 useEffect(()=>{mounted.current=true;load();return()=>{mounted.current=false;request.current++}},[]);
 useEffect(()=>{if(mounted.current)load()},[state.cards]);
 useEffect(()=>setPage(1),[filter,query]);
 async function act(fn,ok){if(working.current||disabled)return;working.current=true;setBusy(true);setError('');setMessage('');try{await fn();if(mounted.current)setMessage(ok);await refresh();if(mounted.current)await load()}catch(e){if(mounted.current)setError(e.message)}finally{working.current=false;if(mounted.current)setBusy(false)}}
 const visible=useMemo(()=>filterTradeOffers(offers,filter,query,owned,byId),[offers,filter,query,owned,byId]);
 const pages=Math.max(1,Math.ceil(visible.length/TRADE_PAGE_SIZE)),current=Math.min(page,pages),shown=visible.slice((current-1)*TRADE_PAGE_SIZE,current*TRADE_PAGE_SIZE);
 return <section className="kd-admin kd-trades" id="kd-trades"><header className="kd-trades-heading"><div><p className="kd-eyebrow">KOHIDEX / ÉCHANGES</p><h2>Comptoir d’échanges<span>.</span></h2><p>Un double contre un double. Tu conserves toujours un exemplaire de chaque carte. Les offres expirent après sept jours.</p></div></header>
 {error&&<p role="alert" className="kd-error">{error}</p>}{message&&<p role="status" className="kd-reward-notice">{message}</p>}
 <form className="kd-trade-compose" onSubmit={e=>{e.preventDefault();act(async()=>{await kohidexRpc('ks_kohidex_offer_trade',{p_offer:offered,p_want:wanted});if(mounted.current){setOffered('');setWanted('');setFilter('mine');setQuery('')}},'Offre publiée.')}}>
 <h3>Proposer un échange</h3>
 {!doubles.length&&<p>Tu n’as pas encore de double à proposer.</p>}
 <div className="kd-admin-fields"><label>Je propose<select required disabled={!doubles.length||busy||disabled} value={offered} onChange={e=>{setOffered(e.target.value);if(e.target.value===wanted)setWanted('')}}><option value="">Choisir un double</option>{doubles.map(r=><option key={r.id} value={r.id}>#{r.collectible.number} · {name(r.id)} (×{owned.get(r.id)})</option>)}</select></label><label>Je recherche<select required disabled={busy||disabled} value={wanted} onChange={e=>setWanted(e.target.value)}><option value="">Choisir une carte</option>{rows.filter(r=>r.id!==offered).map(r=><option key={r.id} value={r.id}>#{r.collectible.number} · {name(r.id)}{!owned.has(r.id)?' · Manquante':''}</option>)}</select></label></div>
 {(offered||wanted)&&<div className="kd-trade-pair kd-trade-draft"><TradeCard card={byId.get(offered)} id={offered||'À choisir'} label="Je propose" quantity={offered?owned.get(offered)||0:null}/><span className="kd-trade-arrow" aria-hidden="true">⇄</span><TradeCard card={byId.get(wanted)} id={wanted||'À choisir'} label="Je recherche" quantity={wanted?owned.get(wanted)||0:null}/></div>}
 <button className="kd-button" disabled={busy||disabled||!offered||!wanted||offered===wanted||(owned.get(offered)||0)<2}>Publier l’offre</button></form>
 <div className="kd-trade-toolbar"><div className="kd-filter-tabs" aria-label="Filtrer les offres">{[['all','Toutes'],['mine','Mes échanges'],['missing','Cartes manquantes'],['possible','Échanges possibles']].map(([v,l])=><button type="button" key={v} aria-pressed={filter===v} onClick={()=>setFilter(v)}>{l}</button>)}</div><div className="kd-trade-search"><label>Rechercher une carte<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Nom, numéro, espèce…"/></label><button type="button" className="kd-secondary" disabled={busy||loading} onClick={()=>{setError('');load()}}>Actualiser</button></div></div>
 <p className="kd-trade-count" role="status">{loading?'Actualisation des offres…':visible.length+' offre'+(visible.length>1?'s':'')}</p>
 {!loading&&!visible.length&&<div className="kd-empty-results"><p>{query?'Aucune offre ne correspond à ta recherche.':filter==='possible'?'Aucune offre compatible avec tes doubles.':filter==='missing'?'Aucune carte manquante proposée pour le moment.':filter==='mine'?'Tu n’as pas encore publié ou réalisé d’échange.':'Aucune offre disponible pour le moment.'}</p>{(query||filter!=='all')&&<button className="kd-secondary" onClick={()=>{setQuery('');setFilter('all')}}>Afficher toutes les offres</button>}</div>}
 <div className="kd-trade-gallery">{shown.map(o=>{const canAccept=!o.mine&&o.available&&(owned.get(o.wanted)||0)>1;return <article key={o.id} className="kd-trade-offer"><div className="kd-trade-offer-status"><span>{o.mine?'Mon offre':o.received?'Mon échange':'Offre d’un membre'}</span><small>{o.status==='accepted'?'Échange réalisé':o.status==='cancelled'?'Annulé':!o.available?'Expiré ou double indisponible':'Expire le '+new Date(o.expires_at).toLocaleDateString('fr-FR')}</small></div>
 <div className="kd-trade-pair"><TradeCard card={byId.get(o.offered)} id={o.offered} label={o.mine?'Tu proposes':o.received?'Tu as reçu':'Carte proposée'} quantity={owned.get(o.offered)||0}/><span className="kd-trade-arrow" aria-hidden="true">⇄</span><TradeCard card={byId.get(o.wanted)} id={o.wanted} label={o.mine?'Tu recherches':o.received?'Tu as donné':'Carte recherchée'} quantity={owned.get(o.wanted)||0}/></div>
 <div className="kd-trade-offer-action">{o.mine&&o.status==='open'?<button className="kd-secondary" disabled={busy||disabled} onClick={()=>act(()=>kohidexRpc('ks_kohidex_cancel_trade',{p_id:o.id}),'Offre annulée.')}>Annuler l’offre</button>:!o.mine&&o.available?<><button className="kd-button" disabled={busy||disabled||!canAccept} onClick={()=>{if(window.confirm('Échanger un exemplaire de '+name(o.wanted)+' contre '+name(o.offered)+' ?'))act(()=>kohidexRpc('ks_kohidex_accept_trade',{p_id:o.id}),'Échange réalisé.')}}>Échanger</button>{!canAccept&&<small>Il te faut un double de la carte recherchée.</small>}</>:null}</div></article>})}</div>
 {pages>1&&<nav className="kd-pagination" aria-label="Pages des offres"><button type="button" className="kd-secondary" disabled={current===1} onClick={()=>setPage(current-1)}>← Précédente</button><span>Page {current} / {pages}</span><button type="button" className="kd-secondary" disabled={current===pages} onClick={()=>setPage(current+1)}>Suivante →</button></nav>}
 <p className="kd-trade-community">Pour discuter des cartes et des échanges, retrouve la communauté sur le <a href="https://discord.com/invite/nWgpYF5FSH" target="_blank" rel="noopener noreferrer">Discord de GaufreGentille</a>.</p>
 </section>
}
