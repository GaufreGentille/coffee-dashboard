import {useEffect,useMemo,useState} from 'react'
import {weeklyMissions,achievements,weekInfo,DEMO_CODE} from '../lib/kohidexRewards.mjs'
import {demoSubmitMission,demoClaimAchievement,demoRedeemCode} from '../lib/kohidexDemo.mjs'
import {kohidexRpc} from '../lib/kohidexTestClient'
import KohidexEventAdmin from './KohidexEventAdmin'
import KohidexMissionAdmin from './KohidexMissionAdmin'

function Quiz({mission,claimed,submit,busy}){
 const [answers,setAnswers]=useState([]),[result,setResult]=useState(null)
 return <article className="kd-mission"><div className="kd-mission-top"><span className="kd-eyebrow">MISSION HEBDOMADAIRE</span><strong>+1 booster</strong></div><h3>{mission.title}</h3><p>{mission.description}</p>{!claimed&&mission.attemptsRemaining!=null&&<small>{mission.attemptsRemaining} tentatives restantes</small>}
 {claimed?<p className="kd-claimed">Récompense obtenue cette semaine.</p>:<>
 {mission.href&&<a href={mission.href} target="_blank" rel="noopener noreferrer">Lire la fiche dans l’atlas ↗</a>}
 <details><summary>Commencer la mission</summary><form onSubmit={async e=>{e.preventDefault();const r=await submit(mission,answers);if(r)setResult(r)}}>
 {mission.questions.map((q,i)=><fieldset key={i}><legend>{i+1}. {q.prompt}</legend>{q.choices.map((choice,j)=><label key={j} className={answers[i]===j?'is-selected':''}><input type="radio" name={mission.key+'-'+i} checked={answers[i]===j} onChange={()=>{setResult(null);setAnswers(old=>{const a=[...old];a[i]=j;return a})}}/>{choice}</label>)}</fieldset>)}
 <button className="kd-button" disabled={busy||!mission.questions.every((_,i)=>Number.isInteger(answers[i]))}>Valider mes réponses</button>
 {result?.reason==='incorrect'&&<div className="kd-quiz-feedback" role="status"><strong>{result.score}/{mission.questions.length} · Tu peux réessayer.</strong><p>Relis les questions et les fiches de l’atlas pour trouver les bonnes réponses.</p></div>}
 </form></details></>}
 </article>
}
export default function KohidexRewards({mode,state,rows,refresh,disabled}){
 const [server,setServer]=useState(null),[serverError,setServerError]=useState('');
 const [now,setNow]=useState(()=>new Date()),[busy,setBusy]=useState(false),[notice,setNotice]=useState(''),[error,setError]=useState(''),[code,setCode]=useState('');
 useEffect(()=>{const timer=setInterval(()=>setNow(new Date()),30000);return()=>clearInterval(timer)},[])
 const localWeek=weekInfo(now).key;
 useEffect(()=>{if(mode!=='member')return;let live=true;kohidexRpc('ks_kohidex_rewards').then(data=>{if(live){setServer(data);setServerError('')}}).catch(e=>{if(live)setServerError(e.message)});return()=>{live=false}},[mode,state,localWeek]);
 const week=mode==='demo'?localWeek:server?.week||localWeek,localMissions=useMemo(()=>weeklyMissions(now,state?.admin),[localWeek,state?.admin]),missions=mode==='demo'?localMissions:server?.missions||[],claimed=new Set((state?.packs||[]).map(p=>p.reward)),success=mode==='demo'?achievements(rows,state?.cards||[]):server?.achievements||[],unlocked=success.filter(a=>a.ready).length;
 async function act(fn){
  if(busy||disabled)return null;setBusy(true);setError('');setNotice('');
  try{const result=await fn();if(result.granted){setNotice('Un booster a rejoint ton inventaire !');await refresh()}else if(result.reason==='already'){setNotice('Cette récompense a déjà été obtenue.');await refresh()}else if(result.reason==='invalid')setError('Code inconnu, expiré ou épuisé.');else if(result.reason==='limit')setError('Limite de tentatives atteinte.');if(mode==='member')setServer(await kohidexRpc('ks_kohidex_rewards'));return result}catch(e){setError(e.message||'Récompense indisponible');return null}finally{setBusy(false)}
 }
 if(mode==='member'&&!server)return <section className="kd-rewards" id="kd-rewards"><h2>Missions & succès<span>.</span></h2><p role="status">{serverError||'Chargement des missions…'}</p><button className="kd-secondary" onClick={refresh}>Réessayer</button></section>
 return <section className="kd-rewards" id="kd-rewards">
 <div className="kd-rewards-head"><div><p className="kd-eyebrow">LE KISSATEN / RÉCOMPENSES</p><h2>Missions & succès<span>.</span></h2></div><span className="kd-demo-label">{mode==='demo'?'DÉMONSTRATION LOCALE':'KOHIDEX-DEV'}</span></div>
 {notice&&<p className="kd-reward-notice" role="status">{notice} <a href="#kd-packs">Voir mes boosters ↑</a></p>}{error&&<p className="kd-error" role="alert">{error}</p>}
 <div className="kd-reward-section-title"><h3>Les missions de la semaine</h3><small>Semaine du {new Date(week+'T12:00:00Z').toLocaleDateString('fr-FR',{timeZone:'Europe/Paris'})} · renouvellement lundi</small></div>
 <div className="kd-mission-grid">{missions.map(m=><Quiz key={m.key+JSON.stringify(m.questions)} mission={m} claimed={claimed.has(m.key)} busy={busy||disabled||m.attemptsRemaining===0} submit={(mission,answers)=>act(()=>mode==='demo'?demoSubmitMission(mission.id,mission.key,answers):kohidexRpc('ks_kohidex_submit_mission',{p_kind:mission.id,p_key:mission.key,p_answers:answers}))}/>)}</div>
 <div className="kd-event"><div><p className="kd-eyebrow">ÉVÉNEMENTS / TWITCH</p><h3>Un code à échanger</h3>{mode==='demo'&&<p>Code de test : <code>{DEMO_CODE}</code>.</p>}</div><form onSubmit={async e=>{e.preventDefault();const r=await act(()=>mode==='demo'?demoRedeemCode(code):kohidexRpc('ks_kohidex_redeem_code',{p_code:code}));if(r)setCode('')}}><label htmlFor="kd-code">Code événementiel</label><div><input id="kd-code" value={code} onChange={e=>setCode(e.target.value)} maxLength={64} autoComplete="off" placeholder="Ton code"/><button className="kd-button" disabled={busy||disabled||!code.trim()}>Échanger</button></div></form></div>
 <div className="kd-reward-section-title"><h3>Les succès de collection</h3><small>{unlocked}/{success.length} débloqués</small></div>
 <div className="kd-success-grid">{success.map((a,i)=><article key={a.id} className={'kd-success '+(a.ready?'is-unlocked':'')}><div className="kd-success-index">{String(i+1).padStart(2,'0')}</div><div className="kd-success-content"><h4>{a.title}</h4><p>{a.description}</p><progress value={a.value} max={Math.max(1,a.target)} aria-label={a.title}/><small>{a.value}/{a.target} · 1 booster</small></div><button className="kd-secondary" disabled={busy||disabled||!a.ready||claimed.has(a.key)} onClick={()=>act(()=>mode==='demo'?demoClaimAchievement(rows,a.id):kohidexRpc('ks_kohidex_claim_achievement',{p_id:a.id}))}>{claimed.has(a.key)?'Obtenu':a.ready?'Récupérer':'À débloquer'}</button></article>)}</div>
 {mode==='member'&&server?.isAdmin&&<><KohidexMissionAdmin rows={rows} disabled={disabled}/><KohidexEventAdmin disabled={disabled}/></>}
 </section>
}
