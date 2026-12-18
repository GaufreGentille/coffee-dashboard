// Demonstration-only draw engine. Never use this client module for real ownership.
export const weights=[74,10,7,5,3,1];
export const tiers=['Commune','Argentique','Holographique','Emboss','Full Art','Obscure'];
export function demoTier(row){const c=row.collectible;if(Number.isInteger(c.drawTier))return c.drawTier;return c.edition==='Obscure'||c.art?.layout==='obscure'?5:c.art?.layout==='full-art'?4:c.finish==='emboss'?3:['holo','reverse','prism'].includes(c.finish)?2:c.finish==='vintage'?1:0;}
export function drawPack(rows,{rng=Math.random}={}){
 const pool=rows.map(row=>({row,tier:demoTier(row)})),out=[];
 if(pool.length<5)throw Error('Catalogue insuffisant');
 for(let i=0;i<5;i++){
  const allowed=[0,1,2,3,4,5];
  const eligible=allowed.filter(t=>pool.some(x=>x.tier===t));
  if(!eligible.length)throw Error('Aucun niveau éligible');
  let needle=rng()*eligible.reduce((sum,t)=>sum+weights[t],0),tier=eligible.at(-1);
  for(const t of eligible){needle-=weights[t];if(needle<0){tier=t;break;}}
  const candidates=pool.filter(x=>x.tier===tier),selected=candidates[Math.floor(rng()*candidates.length)];
  out.push(selected);pool.splice(pool.indexOf(selected),1);
 }
 return out;
}