import http from 'node:http';
import {readFile} from 'node:fs/promises';
const root=new URL('./dist/',import.meta.url);
http.createServer(async(req,res)=>{const path=new URL(req.url,'http://localhost').pathname;const name=path==='/'?'index.html':path.slice(1);if(!['index.html','MyPad-workshop.html','MyPad-workshop-blue.html','MyPad-workshop-green.html'].includes(name)){res.writeHead(404);res.end('Not found');return;}try{const body=await readFile(new URL(name,root));res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});res.end(body);}catch{res.writeHead(500);res.end('Preview unavailable');}}).listen(4318,'127.0.0.1',()=>console.log('Local: http://127.0.0.1:4318'));
