import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {demoTier} from '../src/lib/kohidexLoot.mjs';
const data=JSON.parse(readFileSync(new URL('../public/atlas-genetique/data.json',import.meta.url)));
const cards=data.rows.filter(r=>r.collectible);
test('150 cartes uniques avec une illustration présente',()=>{
 assert.equal(cards.length,150);assert.equal(new Set(cards.map(r=>r.collectible.number)).size,150);
 for(const r of cards)assert.ok(existsSync(new URL('../public'+r.collectible.art.file,import.meta.url)),r.id);
});
test('finition vintage réservée à Vitória',()=>{
 assert.deepEqual(cards.filter(r=>r.collectible.finish==='vintage').map(r=>r.id),['vitoria-incaper-8142']);
});
test('niveaux de tirage identiques à ceux du serveur',()=>{
 const sql=readFileSync(new URL('../supabase/004_kohidex_test.sql',import.meta.url),'utf8');
 const server=new Map([...sql.matchAll(/^\('([^']+)',1,'\d+',(\d),true\)/gm)].map(m=>[m[1],Number(m[2])]));
 assert.equal(server.size,150);for(const r of cards)assert.equal(demoTier(r),server.get(r.id),r.id);
});
