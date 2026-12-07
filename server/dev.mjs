import { createServer } from 'node:http';
import { randomBytes } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync,createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { resolve,extname,sep } from 'node:path';
import { createServer as viteServer } from 'vite';
import { community,initial } from './community.mjs';

const port=Number(process.env.PORT??3000);
const dataDir=resolve(process.env.LOCAL_DATA_DIR??'.data');
mkdirSync(dataDir,{recursive:true});
const db=new DatabaseSync(resolve(dataDir,'cendii.sqlite'));
db.exec('PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS state (id INTEGER PRIMARY KEY, value TEXT NOT NULL); CREATE TABLE IF NOT EXISTS local_secret (id INTEGER PRIMARY KEY, value TEXT NOT NULL)');
db.prepare('INSERT OR IGNORE INTO state VALUES (1, ?)').run(JSON.stringify(initial()));
db.prepare('INSERT OR IGNORE INTO local_secret VALUES (1, ?)').run(randomBytes(32).toString('hex'));
const read=()=>JSON.parse(db.prepare('SELECT value FROM state WHERE id=1').get().value);
const store={read,change(fn){
  db.exec('BEGIN IMMEDIATE');
  try{
    const state=read();
    const result=fn(state);
    db.prepare('UPDATE state SET value=? WHERE id=1').run(JSON.stringify(state));
    db.exec('COMMIT');
    return result;
  } catch(error){db.exec('ROLLBACK');throw error;}
}};
const api=community(store,{secret:db.prepare('SELECT value FROM local_secret WHERE id=1').get().value,adminPassword:process.env.ADMIN_PASSWORD,demo:true,secure:false});
const serveDist=process.env.SERVE_DIST==='1';
const vite=serveDist?null:await viteServer({server:{middlewareMode:true,hmr:{port:port+1000},allowedHosts:['.preview.chatgpt.site']},appType:'spa'});
const dist=resolve('dist');
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2','.mp3':'audio/mpeg','.wav':'audio/wav','.txt':'text/plain; charset=utf-8'};
async function staticFile(path,req,res){
  let fullPath;
  try{fullPath=resolve(dist,'.'+decodeURIComponent(path));}catch{res.writeHead(400).end();return;}
  if(fullPath!==dist&&!fullPath.startsWith(dist+sep)){res.writeHead(404).end();return;}
  if(fullPath===dist||!extname(fullPath))fullPath=resolve(dist,'index.html');
  const file=await stat(fullPath).catch(()=>null);
  if(!file?.isFile()){res.writeHead(404).end();return;}
  res.writeHead(200,{'Content-Type':types[extname(fullPath)]??'application/octet-stream','Content-Length':file.size,'X-Content-Type-Options':'nosniff'});
  if(req.method==='HEAD')res.end();else createReadStream(fullPath).pipe(res);
}
createServer(async(req,res)=>{
  const path=req.url?.split('?')[0];
  if(process.env.DELIVERY_ARCHIVE&&req.method==='GET'){
    if(path==='/entrega'){
      res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});
      res.end('<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Entrega CENDIIWISH 2026</title><style>body{margin:4rem auto;padding:0 1rem;max-width:38rem;background:#fff9ef;font-family:system-ui;color:#10264b}a{color:#215f93}li{line-height:1.7}</style><h1>CENDIIWISH 2026</h1><p>El paquete incluye el código fuente, los recursos disponibles, las pruebas y la guía de configuración de Netlify y PostgreSQL.</p><ul><li><a href="/entrega/descargar">Descargar proyecto ZIP</a></li><li><a href="/">Volver al pueblo</a></li></ul></html>');
      return;
    }
    if(path==='/entrega/descargar'){
      const stream=createReadStream(process.env.DELIVERY_ARCHIVE);
      stream.once('error',()=>res.writeHead(404).end());
      stream.once('open',()=>{res.writeHead(200,{'Content-Type':'application/zip','Content-Disposition':'attachment; filename="cendiiwish-2026.zip"'});stream.pipe(res);});
      return;
    }
  }
  if(path!=='/api/community') return serveDist?staticFile(path,req,res):vite.middlewares(req,res);
  const chunks=[];
  let length=0;
  for await(const chunk of req){
    length+=chunk.length;
    if(length>1350000){res.writeHead(413,{'Content-Type':'application/json'}).end(JSON.stringify({error:'La solicitud supera el límite.'}));return;}
    chunks.push(chunk);
  }
  const response=await api(new Request('http://localhost'+req.url,{method:req.method,headers:req.headers,...(req.method==='POST'?{body:Buffer.concat(chunks)}:{})}));
  res.writeHead(response.status,Object.fromEntries(response.headers));
  res.end(Buffer.from(await response.arrayBuffer()));
}).listen(port,'0.0.0.0',()=>console.log('CENDIIWISH escuchando en '+port));
