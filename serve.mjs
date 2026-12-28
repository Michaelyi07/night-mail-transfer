import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const port=Number(process.argv[2]??4173);
const files=['index.html','inputs/routes.json','reference/night.css','reference/engine.mjs','reference/app.mjs','reference/art.mjs'];
const mime={html:'text/html',json:'application/json',css:'text/css',mjs:'text/javascript'};
const server=createServer(async(req,res)=>{
 const path=req.url.split('?')[0],name=path==='/'?'index.html':path.slice(1);
 if(!['GET','HEAD'].includes(req.method)||!files.includes(name)){res.writeHead(404);res.end();return}
 try{
 const body=await readFile(new URL(name,import.meta.url),{signal:AbortSignal.timeout(3000)});
 res.writeHead(200,{'Content-Type':mime[name.split('.').pop()]+'; charset=utf-8','Cache-Control':'no-store'});
 res.end(req.method==='GET'?body:undefined);
 }catch{res.writeHead(500);res.end('Read error')}
});
server.requestTimeout=5000;
server.headersTimeout=5000;
server.listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+server.address().port+'/'));
