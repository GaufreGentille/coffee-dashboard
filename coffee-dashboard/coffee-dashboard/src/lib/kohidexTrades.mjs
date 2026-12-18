// Search is local to the offers returned by the authorized trade RPC.
// Never interpret filters as authorization or inventory availability.
export const TRADE_PAGE_SIZE=6;
export const normalizeTradeText=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
export function filterTradeOffers(offers,filter,query,owned,byId){
 const words=normalizeTradeText(query).split(/\s+/).filter(Boolean);
 const cardText=id=>{const r=byId.get(id);return [id,r?.name,r?.collectible?.name,r?.collectible?.number,r?.species].filter(Boolean).join(' ')};
 return offers.filter(o=>{
  const allowed=filter==='mine'?o.mine||o.received:filter==='missing'?o.available&&!o.mine&&!owned.has(o.offered):filter==='possible'?o.available&&!o.mine&&(owned.get(o.wanted)||0)>1:o.available||o.mine||o.received;
  return allowed&&words.every(w=>normalizeTradeText(cardText(o.offered)+' '+cardText(o.wanted)).includes(w));
 });
}
