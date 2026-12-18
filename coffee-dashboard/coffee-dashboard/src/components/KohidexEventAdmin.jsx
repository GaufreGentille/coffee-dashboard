import {useEffect,useState} from 'react'
import {kohidexRpc} from '../lib/kohidexTestClient'
export default function KohidexEventAdmin({disabled}){
 const [events,setEvents]=useState([]),[title,setTitle]=useState(''),[expires,setExpires]=useState(''),[max,setMax]=useState(100),[code,setCode]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false)
 const load=async()=>setEvents(await kohidexRpc('ks_kohidex_list_events'))
 useEffect(()=>{load().catch(e=>setError(e.message))},[])
 async function run(fn){if(busy||disabled)return;setBusy(true);setError('');try{await fn();await load()}catch(e){setError(e.message)}finally{setBusy(false)}}
 return <section className="kd-admin"><h3>Administration · Codes événementiels</h3><form onSubmit={e=>{e.preventDefault();run(async()=>{const r=await kohidexRpc('ks_kohidex_create_event',{p_title:title,p_expires:new Date(expires).toISOString(),p_max:Number(max)});setCode(r.code);setTitle('')})}}><div className="kd-admin-fields"><label>Événement<input required value={title} maxLength={100} onChange={e=>setTitle(e.target.value)}/></label><label>Expiration<input required type="datetime-local" value={expires} onChange={e=>setExpires(e.target.value)}/></label><label>Nombre maximum de membres<input type="number" min="1" max="10000" required value={max} onChange={e=>setMax(e.target.value)}/></label><button className="kd-button" disabled={busy||disabled}>Créer un code</button></div></form>
 {code&&<div className="kd-reward-notice"><p>Copie ce code maintenant : il ne sera plus affiché ensuite.</p><code>{code}</code> <button className="kd-secondary" onClick={()=>navigator.clipboard.writeText(code).catch(()=>setError('Copie indisponible : sélectionne le code.'))}>Copier</button></div>}
 {error&&<p role="alert" className="kd-error">{error}</p>}
 {events.map(e=><div className="kd-admin-event" key={e.id}><div><strong>{e.title}</strong><small>{e.uses}/{e.max_uses} · {new Date(e.expires_at).toLocaleString('fr-FR')} · {!e.active?'Désactivé':Date.parse(e.expires_at)<=Date.now()?'Expiré':'Actif'}</small></div><button className="kd-secondary" disabled={!e.active||busy||disabled} onClick={()=>run(()=>kohidexRpc('ks_kohidex_disable_event',{p_id:e.id}))}>Désactiver</button></div>)}</section>
}
