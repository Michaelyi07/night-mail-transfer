import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {step,start,shortest,admits} from './reference/engine.mjs';
const [n,l,c]=JSON.parse(readFileSync(new URL('./inputs/routes.json',import.meta.url)));
const run=(m,path,s=start(m))=>Array.from(path).reduce((p,a)=>{
  let q=step(m,p,a);assert.equal(typeof q,'object',a+' '+JSON.stringify(p)+' '+q);return q;
},s);
for(const m of [n,l,c])for(const rows of m.floors)for(const row of rows)assert.equal(row.length,rows[0].length);
const path=shortest(l,start(l));
console.log('line',path,path.length);
assert.equal(path.length,Number(process.argv[2]??3));
assert.equal(path,'WRR');
for(const a of 'UDLRX?')assert.equal(typeof step(l,start(l),a),'string');
assert.equal(shortest(l,run(l,'WW')),null);
assert.equal(run(l,'WRWR').won,true);
assert.equal(typeof step(l,run(l,path),'L'),'string');
assert.equal(shortest(c,start(c)),null);
console.log('expired=null closed=null');
const p=shortest(n,start(n));console.log('night',p,p?.length);
assert.ok(run(n,p).won&&run(n,p).key);
assert.equal(p.split('X').length-1,2);
for(let i=0;i<=p.length;i++){
  const s=run(n,p.slice(0,i));assert.equal(shortest(n,s)?.length,p.length-i);
  if(n.floors[s.f][s.y][s.x]==='D')assert.ok(s.key);
}
for(const [label,g] of Object.entries(n.gates))for(let t=1;t<=60;t++)
 assert.equal(admits(g,t),g.open.includes(t%g.period),label);
console.log('PASS movement, phase, replay, boundaries');
