import {step,shortest,start,admits} from './engine.mjs';
import {brand,city,legend,draw} from './art.mjs';
const el=id=>document.getElementById(id);
const ctx=id=>el(id).getContext('2d');
brand(ctx('mark'));city(ctx('city'));legend(el('legend'));
el('reset').innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 5v6h6M3 11a9 9 0 1 1 2 7"/></svg>';
const maps=await (await fetch('inputs/routes.json')).json();
let m,s,view,history,plan,actions,timer,mode,notice;
const arrows={U:'↑',R:'→',L:'←',D:'↓',W:'○',X:'⇅'};
function stop(){clearInterval(timer);timer=null}
function clear(){stop();plan='';mode=''}
function init(){
 clear();m=maps[el('route').selectedIndex+(el('seal').checked?1:0)];
 s=start(m);view=s.f;history=[s];actions='';if(m.id==='closed')mode='无解';
 notice=m.id==='night'?'前往左下角的换乘梯，去 B2 取钥匙。':m.id==='line'?'观察时闸，找准进入中格的时机。':'中格永久封闭，无解。';
 paint();
}
// 试验线一旦错过绝对时窗，后续等待无法恢复可达性。
function stranded(){
 return m.id!=='night'&&s.x===0&&!m.gates.A.at.some(t=>t>s.t);
}
function paint(){
 if(stranded()){
   mode='无解';
   notice=m.id==='closed'?'中格永久封闭，无解。':'已错过第 2 步，无解，请重开。';
 }
 const trial=m.id!=='night';
 el('b1').classList.toggle('on',view===0);el('b2').classList.toggle('on',view===1);
 el('b2').hidden=trial;el('b1').textContent=trial?'试验站':'B1　站厅层';
 el('count').textContent=String(s.t).padStart(3,'0');
 el('job').textContent=s.won?'信件已送达！':trial?'穿过中间时闸':'送达 B1 东站信箱';
 el('tasks').innerHTML=(trial?'':s.key?'<b>✓　已取得 B2 钥匙</b><br>':'<i>◇</i>　前往 B2 取得钥匙<br>')+(s.won?'<b>✓　完成投递 · '+s.t+' 步</b>':trial?'◇　抵达右侧信箱':'<i>◇</i>　穿过锁门，送出信件');
 let times='<div class="num"><b>闸</b>'+Array.from({length:6},(_,i)=>'<b>'+(s.t+i+1)+'</b>').join('')+'</div>';
 for(let [name,g] of Object.entries(m.gates)){
 times+='<div><b>'+name+'</b>'+Array.from({length:6},(_,i)=>admits(g,s.t+i+1)?'<span class="open">开</span>':'<span>关</span>').join('')+'</div>'}
 el('times').innerHTML=times;el('toggle').hidden=!trial;
 el('result').textContent=s.won?'已完成':plan?mode+' · '+plan.length+' 步':mode;
 el('directions').textContent=[...plan].map(a=>arrows[a]).join('');el('directions').scrollLeft=0;
 if(!plan)el('directions').textContent=s.won?'信件已送达，重开可再次挑战。':mode==='无解'?'没有可通行的路线。':'从当前位置出发，自动计算等待和换层。';
 el('directions').classList.toggle('hint',!plan);
 el('play').disabled=!plan;el('once').disabled=!plan||!!timer;
 el('solve').disabled=s.won;el('play').textContent=timer?'暂停':'播放';
 el('replay').disabled=!actions||!!timer||m.id==='closed';
 el('msg').textContent=view!==s.f?'正在查看 B'+(view+1)+'，邮差在 B'+(s.f+1)+'。':notice;
 const board=el('board');
 board.dataset.state=JSON.stringify({...s,view,plan,actions,trail:history.length,playing:!!timer});
 draw(ctx('board'),m,s,view,history,plan);
}
function act(a,auto=false){
 if(s.won)return;
 if(!auto)stop();
 const next=step(m,s,a);view=s.f;
 if(typeof next==='string'){notice=next;paint();return}
 if(!auto)clear();else plan=plan.slice(1);
 const got=next.key&&!s.key;
 s=next;view=s.f;actions+=a;history.push(s);
 const cell=m.floors[s.f][s.y][s.x];
 notice=s.won?'投递成功！共 '+s.t+' 步。':got?'钥匙已入袋，从右侧换乘梯返回。':cell==='L'?'已到换乘梯，按 X 换层。':a==='W'?'已等待一步，注意下一步闸况。':'邮差在 B'+(s.f+1)+' · 第 '+s.t+' 步';
 if(!plan||s.won)clear();
 paint();
}
function play(){
 if(timer)stop();
 else if(plan){view=s.f;timer=setInterval(()=>{if(plan)act(plan[0],true)},245)}
 paint();
}
el('solve').onclick=()=>{
 clear();view=s.f;const p=shortest(m,s);
 if(p===null){mode='无解';notice='无解，当前时刻已无法送达。'}
 else{plan=p;mode='最短';notice='虚线为规划路线，○ 等待，⇅ 换层。'}
 paint()
};
el('once').onclick=()=>{if(plan&&!timer)act(plan[0],true)};
el('play').onclick=play;
el('replay').onclick=()=>{
 const record=actions;init();plan=record;mode='回放';notice='从头重放本局操作。';play();
};
el('b1').onclick=()=>{stop();view=0;paint()};el('b2').onclick=()=>{stop();view=1;paint()};
el('route').onchange=()=>{el('seal').checked=false;init()};
el('seal').onchange=init;el('reset').onclick=init;
el('help').onclick=()=>{stop();paint();el('rules').showModal()};
for(const button of document.querySelectorAll('[data-a]'))button.onclick=()=>act(button.dataset.a);
document.addEventListener('keydown',e=>{
 if(el('rules').open||e.ctrlKey||e.altKey||e.metaKey||e.target.matches('select,input'))return;
 const a={ArrowLeft:'L',ArrowUp:'U',ArrowRight:'R',ArrowDown:'D',KeyW:'U',KeyA:'L',KeyS:'D',KeyD:'R',Space:'W',KeyX:'X'}[e.code];
 if(a){e.preventDefault();if(!e.repeat)act(a)}
});
for(const id of ['route','seal'])el(id).addEventListener('change',()=>el(id).blur());
el('board').onclick=e=>{
 const r=e.currentTarget.getBoundingClientRect(),rows=m.floors[view];
 const dx=Math.floor(((e.clientX-r.left)*720/r.width-360)/48+rows[0].length/2)-s.x;
 const dy=Math.floor(((e.clientY-r.top)*432/r.height-216)/48+rows.length/2)-s.y;
 if(view!==s.f){view=s.f;paint();return}
 if(Math.abs(dx)+Math.abs(dy)===1)act(dx?dx<0?'L':'R':dy<0?'U':'D');
};
init();
