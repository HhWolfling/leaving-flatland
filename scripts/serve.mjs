import http from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';

const root=path.resolve(fileURLToPath(new URL('../',import.meta.url)));
const portArg=process.argv.indexOf('--port');
const port=portArg>=0?Number(process.argv[portArg+1]):5173;
if(!Number.isInteger(port)||port<1||port>65535)throw new Error('Choose a port from 1 to 65535.');
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.md':'text/plain; charset=utf-8','.png':'image/png','.svg':'image/svg+xml','.txt':'text/plain; charset=utf-8'};
const server=http.createServer(async(req,res)=>{
  try{
    if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end('Method not allowed');return;}
    const url=new URL(req.url,'http://localhost'),name=decodeURIComponent(url.pathname);
    if(name.split('/').some(part=>part.startsWith('.')||part==='node_modules')){res.writeHead(403);res.end('Not served');return;}
    let file=path.resolve(root,'.'+name);
    if(file!==root&&!file.startsWith(root+path.sep)){res.writeHead(403);res.end('Not served');return;}
    if((await stat(file)).isDirectory())file=path.join(file,'index.html');
    const type=types[path.extname(file)];if(!type){res.writeHead(403);res.end('Not served');return;}
    const bytes=await readFile(file);
    res.writeHead(200,{'Content-Type':type,'Content-Length':bytes.length,'X-Content-Type-Options':'nosniff','Cache-Control':'no-store'});
    res.end(req.method==='HEAD'?undefined:bytes);
  }catch{res.writeHead(404,{'Content-Type':'text/plain'});res.end('Not found');}
});
server.listen(port,'127.0.0.1',()=>console.log(`Leaving Flatland: http://127.0.0.1:${port}`));
