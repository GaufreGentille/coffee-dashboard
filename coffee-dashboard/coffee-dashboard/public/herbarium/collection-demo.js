// Local demonstration only. Never send these records to Supabase.
import {drawPack,demoTier} from '/herbarium/booster-loot.js?v=4';
const KEY='ks-kohidex-demo-v1';
function newPack(reward){return {id:crypto.randomUUID(),season:1,reward,opened_at:null,pulls:null};}
function read(){const raw=localStorage.getItem(KEY);return raw?JSON.parse(raw):{packs:[],cards:[]};}
function write(s){localStorage.setItem(KEY,JSON.stringify(s));return s;}
function locked(fn){return navigator.locks?.request?navigator.locks.request(KEY,fn):Promise.resolve().then(fn);}
export function demoState(rows){return locked(()=>{const s=read();if(!s.packs.some(p=>p.reward==='welcome:s01')){s.packs.push(newPack('welcome:s01'));write(s);}return {...s,catalogue:rows.map(r=>r.id)};});}
export function demoGrant(){return locked(()=>{const s=read();s.packs.push(newPack('demo:'+crypto.randomUUID()));write(s);});}
export function demoOpen(rows,id){return locked(()=>{const s=read(),p=s.packs.find(p=>p.id===id);if(!p)throw Error('Booster introuvable');if(p.pulls)return p.pulls.map(x=>({id:x.id,tier:demoTier(rows.find(r=>r.id===x.id))}));const pulls=drawPack(rows).map(({row,tier})=>({id:row.id,tier}));for(const x of pulls){const card=s.cards.find(c=>c.id===x.id);if(card)card.quantity++;else s.cards.push({id:x.id,quantity:1});}p.pulls=pulls;p.opened_at=new Date().toISOString();write(s);return pulls;});}
