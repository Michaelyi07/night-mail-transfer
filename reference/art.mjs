import {admits,step} from './engine.mjs';
const gold='#ffcc55',cream='#fff3b3',ink='#100f25',mint='#53ffda',violet='#b8a4ff';
function brush(c){return (x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}}
function glow(c,x,y,r,color){
 const g=c.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');
 brush(c)(x-r,y-r,r*2,r*2,g);
}
function mail(c,x,y){
 const b=brush(c);
 b(x,y,26,18,ink);b(x+1,y+1,24,16,gold);b(x+1,y+1,24,2,cream);
 for(let i=0;i<6;i++)for(let j of [-1,1]){
 b(x+12+j*(11-i*2),y+3+i,3,2,'#ab562b');b(x+12+j*(11-i*2),y+1+i,3,2,cream)}
 b(x+11,y+8,5,5,'#db5935');b(x+12,y+8,3,2,'#ff9373');
}
export function brand(c){
 let b=brush(c);for(let j=0;j<3;j++)b(1+4*j,9+j*5,16-j*4,3,j===0?cream:gold);
 mail(c,18,8);b(36,2,2,5,cream);b(34,4,6,1,cream);
}
export function city(c){
 let b=brush(c),i=51;const r=n=>Math.floor((i=i*16807%2147483647)/2147483647*n);
 for(let j=0;j<22;j++)b(0,j*5,320,5,'hsl('+(247+j*3)+' 50% '+(23+j*2)+'%)');
 glow(c,245,35,63,'#ffb989ab');
 for(let j=0;j<68;j++){let x=r(320),y=r(55);b(x,y,1,1,cream);if(!(j%11)){b(x-1,y,4,1,cream);b(x,y-1,1,4,cream)}}
 for(let j=-20;j<=20;j++){let d=Math.round(Math.sqrt(400-j*j));b(246-d,33+j,2*d,1,j<6?cream:'#ffd58b')}
 for(let j=0;j<18;j++)b(r(300),29+r(30),15+r(47),1+r(3),'#f6a4da61');
 for(let k=0;k<2;k++)for(let x=0;x<320;){
 const w=8+r(15),h=11+r(34),y=75-h+k*9,col=k?'#25204c':'#563a84';
 b(x,y,w,h,col);b(x+3,y-3,w-7,5,col);
 if(r(3)===1){b(x+4,y-12,1,13,col);b(x+4,y-13,1,2,'#ff8a8d')}
 for(let l=x+2;l<x+w-2;l+=4)for(let q=y+3;q<76;q+=6)if(r(3))b(l,q,2,3,k?(r(2)?'#aa82ef':'#ffbd79'):'#9465ac');x+=w+1}
 for(let x of [20,173,302]){b(x,18,3,66,ink);b(x-8,24,19,2,ink);b(x-6,28,12,1,ink);
 for(let j=0;j<153;j++)b(x+j,24+Math.round(9*Math.sin(j/153*Math.PI)),1,1,ink)}
 b(0,79,320,27,ink);b(0,81,320,2,'#75519b');
 for(let j=0;j<3;j++){
 const x=5+j*63;b(x,58,61,19,'#c5bdea');b(x+2,56,56,2,'#efddb8');b(x,71,61,3,'#ef775a');b(x,75,61,3,'#696197');
 for(let z=3;z<59;z+=9){b(x+z,61,7,8,'#423569');b(x+z,62,6,5,z%2?gold:cream)}
 for(let z of [11,39]){b(x+z,60,10,16,'#686094');b(x+z+2,62,6,7,cream);b(x+z+5,61,1,15,ink)}
 }
 b(188,60,6,16,'#c8bfed');b(189,61,5,8,ink);b(190,72,5,3,cream);glow(c,194,73,18,'#ffb94de0');
 for(let x=0;x<320;x+=8)b(x,86,4,2,'#594575');
 for(let x=0;x<320;x+=40){b(x,91,28,15,'#2a2046');b(x+3,94,23,12,'#433165')}
 b(0,101,320,5,'#171a2d');
}
function icon(c,v){
 const b=brush(c);b(8,37,32,5,'#0a091990');
 switch(v){
 case 'S':
 glow(c,24,21,34,'#ffc63a60');
 b(13,15,22,23,ink);b(12,33,9,7,ink);b(27,33,9,7,ink);b(14,35,6,3,'#9574cb');b(29,35,6,3,'#9574cb');
 b(12,24,24,10,ink);b(14,25,20,7,gold);b(16,29,16,4,'#e47732');b(12,26,6,5,cream);
 b(11,11,26,13,ink);b(16,6,17,18,ink);b(14,9,21,10,'#d87730');b(17,7,14,8,cream);b(14,11,21,5,gold);b(13,14,27,3,cream);b(14,17,21,8,ink);b(17,18,16,5,'#37264b');b(21,18,3,4,cream);b(29,18,3,4,cream);
 b(7,23,12,13,ink);b(8,24,10,10,'#d9753d');b(8,24,10,5,'#ffb550');b(12,28,3,3,cream);b(24,9,5,4,'#f76b50');break;
 case 'P':
 glow(c,25,23,32,'#ff527350');b(19,27,10,12,ink);b(21,26,5,12,'#e95963');b(13,37,23,3,'#9b4866');
 b(9,11,30,20,ink);b(12,7,24,25,ink);b(11,12,26,17,'#c43559');b(13,9,22,17,'#ff596c');b(14,9,19,3,'#ffada5');b(15,14,18,5,ink);b(18,21,12,6,cream);b(21,22,6,2,'#e3876d');break;
 case 'K':
 glow(c,22,22,32,'#ffd04474');b(6,13,20,20,ink);b(8,15,16,16,gold);b(12,19,8,8,ink);b(23,21,18,6,gold);b(36,26,5,6,gold);b(28,26,4,5,gold);b(9,15,14,3,cream);b(23,21,17,2,cream);break;
 case 'L':
 glow(c,24,24,30,'#49fff871');b(6,6,36,36,mint);b(8,8,32,32,'#154355');b(10,10,28,28,'#132239');
 for(let j=0;j<3;j++){b(17+j*2,20-j*2,14-j*4,3,mint);b(17+j*2,26+j*2,14-j*4,3,mint)}break;
 case 'D':
 glow(c,24,24,27,'#ffa5414a');b(5,4,38,40,'#784734');b(8,6,32,36,'#382038');
 for(let x of [10,34])b(x,7,4,34,'#c67d3f');
 b(17,11,14,13,cream);b(20,14,8,9,ink);b(14,20,20,14,gold);b(22,24,4,7,ink);break;
 case 'G':gate(c,'A',false);break;
 case 'O':gate(c,'B',true);break;
 }}
function gate(c,label,open){
 const b=brush(c),col=open?mint:'#ff6d96';
 b(3,4,42,40,open?'#183539':'#4b223c');
 if(!open)for(let i=-30;i<42;i+=12)for(let j=0;j<36;j+=2){
 const x=i+34-j;if(x>=4&&x<40)b(x,j+6,5,2,'#973858')}
 for(let x of [3,41]){b(x,5,4,38,col);b(x+1,10,2,9,ink);b(x+1,27,2,9,ink)}
 b(13,12,22,24,ink);c.font='bold 19px monospace';c.textAlign='center';c.fillStyle=col;c.fillText(label,24,31);
}
export function legend(node){
 for(let [k,title] of [['S','邮差'],['L','换乘梯'],['K','钥匙'],['D','锁门'],['P','信箱'],['G','关闭'],['O','放行']]){
 const span=document.createElement('span'),can=document.createElement('canvas');can.width=can.height=48;
 span.append(can,title);node.append(span);icon(can.getContext('2d'),k)}
}
export function draw(c,m,s,f,history,plan){
 const b=brush(c),rows=m.floors[f],ox=(720-48*rows[0].length)/2,oy=(432-48*rows.length)/2;
 b(0,0,720,432,'#101325');
 if(oy){
 for(let i=0;i<720;i+=24)for(let j=0;j<432;j+=24)b(i,j,2,2,'#282a44');
 c.fillStyle=violet;c.textAlign='center';c.font='bold 23px sans-serif';c.fillText('三 格 试 验 线',360,90);
 c.font='20px sans-serif';c.fillStyle=cream;c.fillText(m.id==='line'?'仅第 2 步可进入中格':'中格已永久封闭',360,350)}
 const at=(x,y)=>rows[y]?.[x];
 function tile(x,y,v){
 const n=(x*53+7*y+11*x*y)%23;
 if(v==='#'){
 const top=f?'#27506a':'#433f70',edge=f?'#54819a':'#7668ac';
 b(0,0,48,48,top);
 b(0,0,48,2,edge);b(0,0,2,48,edge);b(46,0,2,48,'#25203e');b(0,46,48,2,'#25203e');
 b(4,4,40,37,f?'#29445d':'#3a3864');b(6,6,36,2,'#ffffff0f');
 if(n%3===1){for(let j=0;j<3;j++)b(10+j*7,15,4,12,'#17183070')}
 else{b(7,9,3,3,'#ffffff20');b(37,28,3,3,'#17162a77')}
 if(at(x,y+1)!=='#'){
 b(0,34,48,14,'#1c1d38');b(0,34,48,3,edge);b(1,37,45,6,f?'#23344f':'#302953');
 b(2,43,44,2,'#17152e');b(4,38,2,4,'#161327');b(42,38,2,4,'#161327')}
 if(n===3||n===16){
 b(6,6,36,23,'#1b1b35');for(let j=0;j<4;j++){b(9,9+j*5,30,2,edge);b(9,11+j*5,30,2,'#272441')}}
 if(y===0&&x%4===2||y===8&&x%4===0||x===0&&y===4||x===14&&y===4){
 const lamp=f?'#6ce9ff':'#bc9bff';b(5,12,38,14,ink);b(8,15,32,7,lamp);b(11,16,26,3,'#fff3ff');glow(c,24,19,47,lamp+'77')}
 }else{
 b(0,0,48,48,'#0e0f21');b(1,1,46,46,f?'#142637':'#1d2038');b(2,2,44,2,'#ffffff08');
 if(at(x,y-1)==='#')b(0,0,48,6,'#09091a80');
 if(at(x-1,y)==='#')b(0,0,4,48,'#09091a66');
 if(n%4===0){b(9,19,5,2,'#ffffff10');b(18,23,3,2,'#ffffff13')}
 if(m.gates[v])gate(c,v,admits(m.gates[v],s.t+1));
 if(v==='P'||v==='L'||(v===m.key?.item&&!s.key)||(v===m.key?.lock&&!s.key))icon(c,v);
 if(v==='D'&&s.key){b(4,4,4,40,gold);b(40,4,4,40,gold)}
 }}
 c.save();c.translate(ox,oy);
 rows.forEach((row,y)=>[...row].forEach((v,x)=>{c.save();c.translate(x*48,y*48);tile(x,y,v);c.restore()}));
 function line(points,color,dash){
 c.strokeStyle=color;c.lineWidth=4;c.setLineDash(dash);c.beginPath();
 points.forEach((p,j)=>{if(p.f!==f)return;const x=p.x*48+24,y=p.y*48+24;
 if(j&&points[j-1].f===f)c.lineTo(x,y);else c.moveTo(x,y);
 if(!dash.length)b(x-3,y-3,6,6,gold)});c.stroke();c.setLineDash([])}
 line(history,'#ffc75185',[]);
 let p=s,pts=[s];for(let a of plan){p=step(m,p,a);pts.push(p)}
 line(pts,'#bda6ff',[6,6]);
 if(s.f===f){
 c.translate(s.x*48,s.y*48);
 if(!s.won)icon(c,'S');else mail(c,10,14);
 }
 c.restore();
}
