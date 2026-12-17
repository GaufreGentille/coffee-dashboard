// Local demonstration only. Never send these records to Supabase.
import {drawPack,demoTier} from './kohidexLoot.mjs';
import {weeklyMissions,achievements,grade,DEMO_CODE} from './kohidexRewards.mjs';
const KEY='ks-kohidex-demo-v1';
function newPack(reward){return {id:crypto.randomUUID(),season:1,reward,opened_at:null,pulls:null};}
function read(){const raw=localStorage.getItem(KEY);return raw?JSON.parse(raw):{packs:[],cards:[]};}
function write(s){localStorage.setItem(KEY,JSON.stringify(s));return s;}
function locked(fn){return navigator.locks?.request?navigator.locks.request(KEY,fn):Promise.resolve().then(fn);}
export function demoState(rows){return locked(()=>{const s=read();if(!s.packs.some(p=>p.reward==='welcome:s01')){s.packs.push(newPack('welcome:s01'));write(s);}return {...s,catalogue:rows.map(r=>r.id)};});}
export function demoGrant(){return locked(()=>{const s=read();s.packs.push(newPack('demo:'+crypto.randomUUID()));write(s);});}
export function demoOpen(rows,id){return locked(()=>{const s=read(),p=s.packs.find(p=>p.id===id);if(!p)throw Error('Booster introuvable');if(p.pulls)return p.pulls.map(x=>({id:x.id,tier:demoTier(rows.find(r=>r.id===x.id))}));const pulls=drawPack(rows).map(({row,tier})=>({id:row.id,tier}));for(const x of pulls){const card=s.cards.find(c=>c.id===x.id);if(card)card.quantity++;else s.cards.push({id:x.id,quantity:1});}p.pulls=pulls;p.opened_at=new Date().toISOString();write(s);return pulls;});}

// Claims are unique by reward key; this is only a local test ledger.
function claim(s,key){
 if(s.packs.some(p=>p.reward===key))return {granted:false,reason:'already'};
 s.packs.push(newPack(key));write(s);return {granted:true};
}
export function demoSubmitMission(id,expectedKey,answers,now=new Date()){return locked(()=>{
 const s=read(),mission=weeklyMissions(now,s.admin).find(m=>m.id===id);
 if(!mission||mission.key!==expectedKey)throw Error('La mission a changé. Recharge les missions.');
 if(s.packs.some(p=>p.reward===mission.key))return {granted:false,reason:'already'};
 const result=grade(mission,answers);if(!result.passed)return {...result,granted:false,reason:'incorrect'};
 return {...result,...claim(s,mission.key)};
});}
export function demoClaimAchievement(rows,id){return locked(()=>{
 const s=read(),a=achievements(rows,s.cards).find(a=>a.id===id);
 if(!a?.ready)throw Error('Succès non débloqué.');
 return claim(s,a.key);
});}
export function demoRedeemCode(raw){return locked(()=>{
 const s=read(),code=String(raw||'').trim().toUpperCase();if(code===DEMO_CODE)return claim(s,'event:demo-launch');
 const event=(s.admin?.events||[]).find(e=>e.code===code&&e.active&&Date.parse(e.expires)>Date.now());if(!event)throw Error('Code inconnu, désactivé ou expiré.');return claim(s,'event:local:'+event.id);
});}

// Local admin sandbox only. No account or real privileges.
export function demoSaveMission(week,id,draft){return locked(()=>{
 if(!/^\d{4}-\d{2}-\d{2}$/.test(week)||!['quiz','discovery'].includes(id))throw Error('Mission invalide.');
 const s=read();s.admin??={weeks:{},events:[]};s.admin.weeks??={};
 if(s.packs.some(p=>p.reward===id+':'+week))throw Error('Mission déjà réclamée.');
 if(draft===null){if(s.admin.weeks[week])delete s.admin.weeks[week][id];write(s);return;}
 const questions=draft.questions;if(!draft.title?.trim()||!Array.isArray(questions)||questions.length!==(id==='quiz'?3:1)||questions.some(q=>!q.prompt?.trim()||q.choices?.length!==3||q.choices.some(c=>!c.trim())||new Set(q.choices.map(c=>c.trim().toLowerCase())).size!==3||!Number.isInteger(q.answer)||q.answer<0||q.answer>2))throw Error('Complète les questions et les trois réponses distinctes.');
 const other=weeklyMissions(new Date(week+'T12:00:00Z'),s.admin).find(m=>m.id!==id),normal=x=>x.trim().toLowerCase();
 if(new Set(questions.map(q=>normal(q.prompt))).size!==questions.length||questions.some(q=>other.questions.some(x=>normal(x.prompt)===normal(q.prompt))))throw Error('Questions identiques.');
 if(id==='discovery'&&!/^\/atlas-genetique\/\?cultivar=[a-z0-9-]+#detail$/.test(draft.href||''))throw Error('Sélectionne une variété.');
 s.admin.weeks[week]??={};s.admin.weeks[week][id]={title:draft.title.trim(),description:draft.description?.trim()||'',questions,...(id==='discovery'?{href:draft.href}:{})};write(s);
});}
export function demoCreateEvent(title,expires){return locked(()=>{
 if(!title?.trim()||!Number.isFinite(Date.parse(expires))||Date.parse(expires)<=Date.now())throw Error('Titre et date de fin future requis.');
 const s=read();s.admin??={weeks:{},events:[]};s.admin.events??=[];
 const event={id:crypto.randomUUID(),title:title.trim().slice(0,100),code:'KS-'+crypto.randomUUID().replace(/-/g,'').slice(0,16).toUpperCase(),expires:new Date(expires).toISOString(),active:true};s.admin.events.push(event);write(s);return event;
});}
export function demoDisableEvent(id){return locked(()=>{const s=read(),event=s.admin?.events?.find(e=>e.id===id);if(!event)throw Error('Événement introuvable.');event.active=false;write(s);});}
