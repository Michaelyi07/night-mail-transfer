// 验收端只读取输入，另按绝对步展开可达集合，不调用参考实现的转移与去重算法。
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {step,shortest,start} from '../reference/engine.mjs';
const maps=JSON.parse(readFileSync(new URL('../inputs/routes.json',import.meta.url)));
function walk(m,[f,x,y,key],a,t){
 const d={L:[-1,0],R:[1,0],U:[0,-1],D:[0,1],W:[0,0],X:[0,0]}[a];
 if(a==='X'){
  if(m.floors[f][y][x]!=='L')return;
  f=1-f;
 }
 x+=d[0];y+=d[1];
 const v=m.floors[f]?.[y]?.[x];
 if(!v||v==='#'||(v==='D'&&!key))return;
 const g=m.gates[v];
 if(a!=='W'&&g&&!(g.at??g.open).includes(g.period?t%g.period:t))return;
 return [f,x,y,key||v==='K'];
}
function absolute(m,limit){
 let layer=[[0,m.id==='night'?1:0,m.id==='night'?1:0,false]];
 let transitions=0;
 for(let t=1;t<=limit;t++){
  const next=new Map();let reached=false;
  for(const pos of layer)for(const a of 'UDLRXW'){
   const q=walk(m,pos,a,t);
   const [f,x,y,key]=pos;
   const s=step(m,{f,x,y,key,t:t-1,won:false},a);
   ++transitions;
   if(!q){assert.equal(typeof s,'string');continue}
   const goal=m.floors[q[0]][q[2]][q[1]]==='P';
   assert.deepEqual(s,{f:q[0],x:q[1],y:q[2],key:q[3],won:goal,t});
   if(goal)reached=true;
   next.set(String(q),q);
  }
  if(reached){console.log(m.id,'first',t,'transitions',transitions);return t}
  layer=[...next.values()];
 }
 console.log(m.id,'unreached through',limit,'transitions',transitions);
 return null;
}
for(const [i,m] of maps.entries()){
 const actual=absolute(m,80),path=shortest(m,start(m));
 assert.equal(actual,[67,3,null][i]);
 assert.equal(path===null?null:path.length,actual);
}
const main=maps[0],initial=start(main);
assert.equal(typeof step(main,{...initial,x:9,y:5},'U'),'string');
assert.ok(step(main,{...initial,x:9,y:5,key:true},'U').key);
const noKey=structuredClone(main);
noKey.floors[1][1]=noKey.floors[1][1].replace('K','.');
assert.equal(shortest(noKey,start(noKey)),null);
for(const letter of 'ABC'){
 const cut=structuredClone(main);
 cut.gates[letter].open=[];
 assert.equal(shortest(cut,start(cut)),null);
}
for(let t=0;t<8;t++){
 const line=maps[1],p=shortest(line,{...start(line),t});
 assert.equal(p,['WRR','RR'][t]??null);
}
console.log('PASS independent layers, missing key, gates A/B/C cut, absolute entry window');
// 反证：放宽全部剩余时闸，按位置与持钥状态做静态连通性检查。
// 放宽后仍然无解，即使等待任意长时间也不可能通过原关卡。
function relaxed(block){
 const floors=main.floors.map(rows=>rows.map(row=>row.replace(block,block==='K'?'.':'#')));
 const q=[[0,1,1,false]],seen=new Set(q.map(String));
 for(const [f,x,y,k] of q){
   const v=floors[f][y][x];
   if(v==='P')return true;
   const neighbors=[[f,x+1,y],[f,x-1,y],[f,x,y+1],[f,x,y-1]];
   if(v==='L')neighbors.push([1-f,x,y]);
   for(const [z,a,b] of neighbors){
     const c=floors[z]?.[b]?.[a];
     if(!c||c==='#'||(c==='D'&&!k))continue;
     const next=[z,a,b,k||c==='K'];
     if(!seen.has(String(next))){seen.add(String(next));q.push(next)}
   }
 }
 console.log('relaxed cut',block,'states',seen.size,'no path');
 return false;
}
assert.equal(relaxed('!'),true);
for(const c of 'ABCK')assert.equal(relaxed(c),false);
