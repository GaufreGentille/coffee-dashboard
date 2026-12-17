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
 const s=read(),mission=weeklyMissions(now).find(m=>m.id===id);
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
 if(String(raw||'').trim().toUpperCase()!==DEMO_CODE)throw Error('Code inconnu. Utilise le code de démonstration.');
 return claim(read(),'event:demo-launch');
});}
