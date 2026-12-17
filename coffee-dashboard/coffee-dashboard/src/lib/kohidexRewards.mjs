// Demo-only mission definitions. Never use client answers as proof of a server reward.
import {demoTier} from './kohidexLoot.mjs';
export const DEMO_CODE='KOHIDEX-DEMO';
const q=(prompt,choices,answer,explanation)=>({prompt,choices,answer,explanation});
const quizzes=[
 [q('De quelle variété Caturra est-elle issue ?',['Typica','Bourbon','Geisha'],1,'Caturra est une mutation spontanée de Bourbon.'),q('Quelle espèce est principalement associée au nom Robusta ?',['Coffea canephora','Coffea arabica','Coffea eugenioides'],0,'Robusta désigne des cafés de Coffea canephora.'),q('Quel procédé conserve le fruit autour du grain pendant le séchage ?',['Lavé','Nature','Décaféination'],1,'Dans le procédé nature, la cerise entière sèche avant le décorticage.')],
 [q('Quel croisement caractérise les hybrides de Timor historiques ?',['Arabica × Canephora','Bourbon × Typica uniquement','Canephora × Liberica'],0,'Ils sont issus de croisements naturels entre Arabica et Canephora.'),q('Dans quelle méthode utilise-t-on un piston et un filtre métallique ?',['V60','Presse française','Moka'],1,'La presse française utilise une immersion et un piston filtrant.'),q('Le degré de torréfaction peut-il modifier la perception aromatique ?',['Oui','Non','Uniquement avec le Robusta'],0,'La torréfaction transforme de nombreux composés aromatiques et leurs précurseurs.')],
 [q('Par quelle région Bourbon a-t-il notamment été diffusé ?',['La Réunion','L’Islande','Le Japon'],0,'Bourbon a notamment été diffusé par La Réunion.'),q('Que mesure un réfractomètre dans une boisson café ?',['La taille des particules','Une estimation des solides dissous','La couleur des grains'],1,'La réfraction permet d’estimer la concentration en solides dissous (TDS).'),q('Le procédé lavé retire-t-il généralement la pulpe avant le séchage ?',['Non','Uniquement pour les décaféinés','Oui'],2,'Le dépulpage intervient avant le séchage du café lavé.')],
 [q('La mention Geisha garantit-elle à elle seule une identité génétique panaméenne ?',['Oui','Non','Seulement pour le café nature'],1,'Le nom seul ne suffit pas à garantir l’identité du matériel panaméen.'),q('Quel appareil utilise un filtre conique en papier ?',['V60','Presse française classique','Cafetière turque'],0,'Le V60 est une méthode de filtration conique.'),q('Le café vert a-t-il déjà été torréfié ?',['Oui','Non','Toujours partiellement'],1,'Le café vert désigne les grains non torréfiés.')]
];
const discoveries=[
 {id:'caturra',name:'Sur les traces de Caturra',question:q('De quelle variété provient Caturra ?',['Bourbon','SL28','Robusta'],0,'Caturra est une sélection d’un mutant spontané de Bourbon.')},
 {id:'hybride-de-timor',name:'Le secret de Timor',question:q('Quelles espèces se retrouvent dans les hybrides de Timor ?',['Arabica et Liberica','Arabica et Canephora','Canephora et Eugenioides'],1,'Ces hybrides historiques proviennent de croisements naturels Arabica × Canephora.')},
 {id:'bourbon',name:'Le voyage du Bourbon',question:q('Quelle île a participé à la diffusion de Bourbon ?',['Madagascar','Jamaïque','La Réunion'],2,'La Réunion a joué un rôle dans la diffusion de cette lignée.')},
 {id:'geisha-panama',name:'Une question d’identité',question:q('Le nom Geisha suffit-il à garantir le matériel panaméen ?',['Non','Oui','Seulement en altitude'],0,'La dénomination seule ne garantit pas l’identité du matériel panaméen.')}
];
export function weekInfo(now=new Date()){
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now).filter(x=>x.type!=='literal').map(x=>[x.type,x.value]));
 const day=new Date(Date.UTC(+parts.year,+parts.month-1,+parts.day));
 day.setUTCDate(day.getUTCDate()-((day.getUTCDay()+6)%7));
 const serial=Math.floor((day.getTime()-Date.UTC(1970,0,5))/604800000);
 return {key:day.toISOString().slice(0,10),index:((serial%quizzes.length)+quizzes.length)%quizzes.length};
}
export function weeklyMissions(now=new Date()){
 const week=weekInfo(now),discovery=discoveries[week.index];
 return [{id:'quiz',key:'quiz:'+week.key,title:'Le quiz du Kissaten',description:'Trois questions sur le café. Trois bonnes réponses pour gagner un booster.',questions:quizzes[week.index]},
 {id:'discovery',key:'discovery:'+week.key,title:discovery.name,description:'Explore cette fiche de l’atlas, puis réponds à la question.',href:'/atlas-genetique/?cultivar='+encodeURIComponent(discovery.id)+'#detail',questions:[discovery.question]}];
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
