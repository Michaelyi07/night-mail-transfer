export const moves={U:[0,-1],R:[1,0],D:[0,1],L:[-1,0],W:[0,0],X:[0,0]};
export function start(m){
  for(const [f,level] of m.floors.entries())for(const [y,row] of level.entries()){
    const x=row.indexOf('S');
    if(x>=0)return {x,y,f,t:0,key:false,won:false};
  }
  throw Error('缺少起点');
}
export function admits(g,t){return g.at ? g.at.includes(t) : g.open.includes(t%g.period)}
export function step(m,s,a){
  if(s.won)return '已投递，请重新开始';
  if(!Object.hasOwn(moves,a))return '无效操作';
  const [dx,dy]=moves[a], x=s.x+dx,y=s.y+dy,f=a==='X'?1-s.f:s.f,t=s.t+1;
  const c=m.floors[f]?.[y]?.[x];
  if(a==='X'&&(c!=='L'||m.floors[s.f][s.y][s.x]!=='L'))return '请在换乘梯上切换楼层';
  if(!c||c==='#')return '前方不通，换个方向';
  if(c===m.key?.lock&&!s.key)return '需要先去 B2 取钥匙';
  if(a!=='W'&&m.gates[c]&&!admits(m.gates[c],t))return '闸门 '+c+' 关闭，可原地等候';
  return {x,y,f,t,key:s.key||c===m.key?.item,won:c==='P'};
}
// 有限放行表过期前保留绝对时间，之后周期余数向量决定所有未来转移。
export function shortest(m,initial){
  const gates=Object.values(m.gates);
  const last=Math.max(0,...gates.flatMap(g=>g.at||[]));
  const periods=gates.filter(g=>g.period);
  const id=s=>[s.f,s.x,s.y,+s.key,Math.min(last,s.t),...periods.map(g=>s.t%g.period)].join('/');
  const seen=new Set([id(initial)]),queue=[{s:initial,prev:-1}];
  for(let i=0;i<queue.length;i++){
    const {s}=queue[i];
    if(s.won){
      let path='';
      for(let k=i;k>0;k=queue[k].prev)path=queue[k].a+path;
      // 同一条最短路径上把等待推迟到真正受阻的位置。交换前验证较早抵达合法。
      const seq=[...path];
      let at=initial;
      for(let j=0;j<seq.length;j++){
        if(seq[j]==='W'){
          let k=j+1;
          while(seq[k]==='W')k++;
          if(k<seq.length&&typeof step(m,at,seq[k])==='object'){
            seq[j]=seq[k];seq[k]='W';
          }
        }
        at=step(m,at,seq[j]);
      }
      return seq.join('');
    }
    for(const a of "WURDLX"){
      const next=step(m,s,a);
      if(typeof next==='string'||seen.has(id(next)))continue;
      seen.add(id(next));queue.push({s:next,prev:i,a});
    }
  }
  return null;
}
