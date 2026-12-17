// Demonstration-only draw engine. Never use this client module for real ownership.
export const weights=[55,26,13,5,1];
export const tiers=['Commune','Peu commune','Rare','Très rare','Exceptionnelle'];
export function demoTier(id){let hash=2166136261;for(const c of id){hash=Math.imul(hash^c.charCodeAt(0),16777619);}const x=(hash>>>0)%100;return x<55?0:x<81?1:x<94?2:x<99?3:4;}
export function drawPack(rows,{guarantee=true,rng=Math.random}={}){
 const pool=rows.map(row=>({row,tier:demoTier(row.id)})),out=[];
 if(pool.length<5)throw Error('Catalogue insuffisant');
 for(let i=0;i<5;i++){
  const allowed=i===4&&guarantee?[2,3,4]:[0,1,2,3,4];
  const eligible=allowed.filter(t=>pool.some(x=>x.tier===t));
  if(!eligible.length)throw Error('Aucun niveau éligible');
  let needle=rng()*eligible.reduce((sum,t)=>sum+weights[t],0),tier=eligible.at(-1);
  for(const t of eligible){needle-=weights[t];if(needle<0){tier=t;break;}}
  const candidates=pool.filter(x=>x.tier===tier),selected=candidates[Math.floor(rng()*candidates.length)];
  out.push(selected);pool.splice(pool.indexOf(selected),1);
 }
 return out;
}