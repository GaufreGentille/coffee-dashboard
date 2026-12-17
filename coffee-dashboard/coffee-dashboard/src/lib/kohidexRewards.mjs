// Demo-only mission definitions. Never use client answers as proof of a server reward.
import {demoTier} from './kohidexLoot.mjs';
import {quizBank,discoveryBank} from './kohidexQuestions.mjs';
export const DEMO_CODE='KOHIDEX-DEMO';
const quizzes=Array.from({length:quizBank.length/3},(_,i)=>quizBank.slice(i*3,i*3+3));
const discoveries=discoveryBank;
export function weekInfo(now=new Date()){
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now).filter(x=>x.type!=='literal').map(x=>[x.type,x.value]));
 const day=new Date(Date.UTC(+parts.year,+parts.month-1,+parts.day));
 day.setUTCDate(day.getUTCDate()-((day.getUTCDay()+6)%7));
 const serial=Math.floor((day.getTime()-Date.UTC(1970,0,5))/604800000);
 return {key:day.toISOString().slice(0,10),index:((serial%quizzes.length)+quizzes.length)%quizzes.length,discoveryIndex:((serial%discoveries.length)+discoveries.length)%discoveries.length};
}
export function weeklyMissions(now=new Date(),admin={}){
 const week=weekInfo(now),discovery=discoveries[week.discoveryIndex];
 const defaults= [{id:'quiz',key:'quiz:'+week.key,title:'Le quiz du Kissaten',description:'Trois questions sur le café. Trois bonnes réponses pour gagner un booster.',questions:quizzes[week.index]},
 {id:'discovery',key:'discovery:'+week.key,title:discovery.name,description:'Explore cette fiche de l’atlas, puis réponds à la question.',href:'/atlas-genetique/?cultivar='+encodeURIComponent(discovery.id)+'#detail',questions:[discovery.question]}];
 return defaults.map(m=>{const override=admin?.weeks?.[week.key]?.[m.id];return override?{...m,...override,id:m.id,key:m.key}:m;});
}
export function achievements(rows,cards){
 const owned=new Set(cards.filter(c=>c.quantity>0).map(c=>c.id)),all=rows.filter(r=>r.collectible?.art?.preview),unique=all.filter(r=>owned.has(r.id)).length,group=(fn)=>{const subset=all.filter(fn);return [subset.filter(r=>owned.has(r.id)).length,subset.length]};
 const cane=group(r=>r.species==='canephora'),obscure=group(r=>demoTier(r)===5);
 return [
 {id:'first',title:'La première pousse',description:'Obtenir une première carte.',value:Math.min(unique,1),target:1},
 {id:'25',title:'Botaniste amateur',description:'Posséder 25 cartes différentes.',value:Math.min(unique,25),target:25},
 {id:'canephora',title:'Canéphoriste',description:'Compléter les cartes Canephora.',value:cane[0],target:cane[1]},
 {id:'obscure',title:'L’Herbier interdit',description:'Posséder toutes les Obscure.',value:obscure[0],target:obscure[1]},
 {id:'season01',title:'Maître du Kohidex',description:'Compléter la saison 01.',value:unique,target:all.length}
 ].map(a=>({...a,key:'achievement:s01:'+a.id,ready:a.target>0&&a.value>=a.target}));
}
export function grade(mission,answers){
 if(!Array.isArray(answers)||answers.length!==mission.questions.length)return {passed:false,score:0};
 const score=mission.questions.reduce((n,q,i)=>n+Number(Number.isInteger(answers[i])&&answers[i]===q.answer),0);
 return {passed:score===mission.questions.length,score};
}
