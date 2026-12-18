import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync,readdirSync} from 'node:fs';
const root=new URL('../',import.meta.url),read=p=>readFileSync(new URL(p,root),'utf8');
const walk=d=>readdirSync(new URL(d,root),{withFileTypes:true}).flatMap(f=>f.isDirectory()?walk(d+f.name+'/'):/\.(html|jsx?|mjs|css|json|xml)$/.test(f.name)?[d+f.name]:[]);
test('aucun lien interne vers l’ancienne adresse',()=>{
 assert.ok(!existsSync(new URL('public/herbarium',root)));
 for(const f of [...walk('src/'),...walk('public/')])assert.ok(!read(f).includes('/herbarium/'),f);
});
test('redirection 301 placée avant la règle générale',()=>{
 const t=read('netlify.toml'),rule=t.indexOf('from = "/herbarium/*"');
 assert.ok(rule>0&&rule<t.indexOf('from = "/*"'));
 assert.match(t.slice(rule),/^from = "\/herbarium\/\*"\s+to = "\/kohidex\/:splat"\s+status = 301/);
});
test('adresse canonique, indexation et sitemap cohérents',()=>{
 const h=read('public/kohidex/index.html');
 assert.match(h,/<link rel="canonical" href="https:\/\/kissasoko\.gg\/kohidex\/">/);assert.doesNotMatch(h,/noindex/);
 assert.match(read('public/kohidex/booster.html'),/noindex/);
 assert.match(read('public/sitemap.xml'),/<loc>https:\/\/kissasoko\.gg\/kohidex\/<\/loc>/);
});
