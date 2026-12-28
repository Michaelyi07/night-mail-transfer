// 将同一份数据及模块内联为可双击运行的单页。源码运行无需此步骤。
import {readFileSync,writeFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
let html=read('index.html').replace('<link rel="stylesheet" href="reference/night.css">','<style>'+read('reference/night.css')+'</style>');
const js=['engine','art','app'].map(n=>read('reference/'+n+'.mjs').replace(/^import .*;$/gm,'').replace(/^export /gm,'')).join('\n')
 .replace("await (await fetch('inputs/routes.json')).json()",read('inputs/routes.json').trim());
html=html.replace('<script type="module" src="reference/app.mjs"></script>',()=>'<script type="module">'+js+'</script>');
writeFileSync(process.argv[2]||'night-mail.html',html,{flag:'wx'});
