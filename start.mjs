import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { execFile } from 'node:child_process';
import { realpath, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { handleApi } from './server/api.mjs';

const root = await realpath(fileURLToPath(new URL('./public/', import.meta.url)));
const mimes = {
  '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8',
  '.mjs':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8',
  '.json':'application/json; charset=utf-8', '.webp':'image/webp', '.png':'image/png',
  '.svg':'image/svg+xml', '.ico':'image/x-icon', '.jpg':'image/jpeg', '.txt':'text/plain; charset=utf-8',
  '.exe':'application/octet-stream', '.apk':'application/vnd.android.package-archive', '.zip':'application/zip', '.woff2':'font/woff2', '.xml':'application/xml; charset=utf-8', '.amdl':'application/octet-stream'
};
const within = (base, candidate) => candidate.startsWith(base + path.sep);
const pageHeaders = {
  'X-Content-Type-Options':'nosniff',
  'Referrer-Policy':'strict-origin-when-cross-origin',
  'X-Frame-Options':'DENY',
  'Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; form-action 'self'; base-uri 'self'; frame-ancestors 'none'"
};
// A versão jogável carrega o motor 3D e as fontes de fora; só ela tem esta política.
const gamePath='/prototipos/asfalto-procurado/jogar/';
const gamePolicy="default-src 'self'; script-src 'self' https://cdnjs.cloudflare.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'";
const marePath='/prototipos/mare-brava/jogar/';
const marePolicy="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: blob:; media-src 'self' blob: data:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'";
const plain = (res, code, text) => {
  res.writeHead(code,{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'});
  return res.end(text);
};
export const server = createServer(async (req,res) => {
  for(const [k,v] of Object.entries(pageHeaders)) res.setHeader(k,v);
  try {
    const pathname = decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    if(pathname.startsWith(gamePath)) res.setHeader('Content-Security-Policy',gamePolicy);
    if(pathname.startsWith(marePath)) res.setHeader('Content-Security-Policy',marePolicy);
    if(pathname.startsWith('/api/')) {
      res.setHeader('Cache-Control','no-store');
      if(await handleApi(req,res)) return;
      return plain(res,404,'Rota não encontrada.');
    }
    if(req.method !== 'GET' && req.method !== 'HEAD') {
      res.setHeader('Allow','GET, HEAD');
      return plain(res,405,'Método não permitido.');
    }
    if(pathname.startsWith('/download/')) return plain(res,404,'Nenhum arquivo publicado neste endereço.');
    if(pathname.includes('\\') || pathname.split('/').some(p=>p.startsWith('.'))) return plain(res,404,'Página não encontrada.');
    let file = path.resolve(root,'.'+pathname);
    if(file!==root && !within(root,file)) return plain(res,404,'Página não encontrada.');
    let info = await stat(file).catch(()=>null);
    if(info?.isDirectory()){
      if(!pathname.endsWith('/')) {
        res.writeHead(308,{Location:pathname.split('/').map(encodeURIComponent).join('/')+'/'});
        return res.end();
      }
      file=path.join(file,'index.html');
      info=await stat(file).catch(()=>null);
    }
    const type=mimes[path.extname(file)];
    if(!info?.isFile() || !type) return plain(res,404,'Página não encontrada.');
    const resolved=await realpath(file);
    if(!within(root,resolved)) return plain(res,404,'Página não encontrada.');
    if(/^\/downloads\/(ruptura\/Ruptura|asfalto-procurado\/Asfalto-Procurado|mare-brava\/Mare-Brava|doomsday\/Doomsday)-(Windows|Android)-[\d.]+\.(exe|apk|zip)$/.test(pathname)) res.setHeader('Content-Disposition','attachment; filename='+path.basename(file));
    res.writeHead(200,{'Content-Type':type,'Content-Length':info.size,'Cache-Control':'no-cache'});
    if(req.method==='HEAD') return res.end();
    createReadStream(resolved).on('error',()=>res.destroy()).pipe(res);
  } catch(err) {
    if(!res.headersSent) plain(res,err instanceof URIError?400:500,'Não foi possível atender à solicitação.');
    else res.destroy();
  }
});
server.requestTimeout=20000;
server.headersTimeout=10000;
if (process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const port=Number(process.env.PORT||4173);
  const host=process.env.HOST||'127.0.0.1';
  server.listen(port,host,()=>{
    const localUrl='http://'+host+':'+port+'/';
    console.log('Neuro Games disponível em '+localUrl);
    if (process.platform==='win32' && process.argv.includes('--open') && host==='127.0.0.1')
      execFile('cmd.exe',['/d','/c','start','',localUrl],{windowsHide:true},()=>{});
  });
}
