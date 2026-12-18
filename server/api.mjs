import {mkdir, writeFile, readFile, readdir, rename, lstat, unlink} from 'node:fs/promises';
import {isAbsolute,join} from 'node:path';
import {randomUUID,createHash,timingSafeEqual} from 'node:crypto';

const fail=(status,message)=>Object.assign(new Error(message),{status});
const json=(res,status,value)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(value));};
const parseEmail=value=>{
  if(typeof value!=='string'||value.length>254||!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(value.trim())) throw fail(400,'Informe um e-mail válido.');
  return value.trim().toLowerCase();
};
const field=(value,min,max,label)=>{
  if(typeof value!=='string'||value.trim().length<min||value.trim().length>max||/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(value)) throw fail(400,label+' inválido.');
  return value.trim();
};
const maxFile=4*1024*1024;
async function readBody(req,max){
  if(Number(req.headers['content-length'])>max) throw fail(413,'Envio maior que o permitido.');
  const chunks=[];let size=0;
  for await(const chunk of req.iterator({destroyOnReturn:false})){
    size+=chunk.length;if(size>max)throw fail(413,'Envio maior que o permitido.');chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}
async function storage(){
  const dir=process.env.NG_DATA_DIR;
  if(!dir||!isAbsolute(dir)) throw fail(503,'Serviço temporariamente indisponível.');
  await mkdir(dir,{recursive:true,mode:0o700});
  if(!(await lstat(dir)).isDirectory())throw fail(503,'Armazenamento indisponível.');
  for(const sub of ['ideas','newsletter','attachments']){
    const loc=join(dir,sub);await mkdir(loc,{mode:0o700,recursive:true});
    if(!(await lstat(loc)).isDirectory())throw fail(503,'Armazenamento indisponível.');
  }
  return dir;
}
const attempts=new Map();
function writeGuard(req,path){
  // Trust the deployment's configured origin rather than forwarded headers.
  const allowed=process.env.NG_ORIGIN || ((process.env.NODE_ENV!=='production' && req.headers.host) ? 'http://'+req.headers.host : '');
  if((process.env.NODE_ENV==='production'&&!allowed)||(req.headers.origin&&req.headers.origin!==allowed)) throw fail(403,'Origem não autorizada.');
  const now=Date.now(), key=path+'|'+req.socket.remoteAddress;
  for(const [k,v] of attempts)if(v.until<=now)attempts.delete(k);
  const recent=attempts.get(key)||{until:now+60000,n:0};
  if(recent.n>=8||attempts.size>=10000)throw fail(429,'Aguarde antes de enviar novamente.');
  recent.n++; attempts.set(key,recent);
}
function admin(req){
  const key=process.env.NG_MOD_TOKEN;
  if(!key||key.length<32)throw fail(503,'Moderação indisponível.');
  const auth=req.headers.authorization||'';
  const digest=v=>createHash('sha256').update(v).digest();
  if(!timingSafeEqual(digest(auth),digest('Bearer '+key)))throw fail(401,'Acesso restrito.');
}
const knownId=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const consent=v=>v===true||v==='true'||v==='on';
const panel=r=>({id:r.id,title:r.title,body:r.body,alias:r.alias,publishedAt:r.publishedAt});
async function allIdeas(dir){
  const files=(await readdir(join(dir,'ideas'))).filter(f=>knownId.test(f.slice(0,-5))&&f.endsWith('.json'));
  return Promise.all(files.map(async f=>JSON.parse(await readFile(join(dir,'ideas',f),'utf8'))));
}
async function insertIdea(req,dir){
  const type=req.headers['content-type']||'';
  if(!/^multipart\/form-data;\s*boundary=/i.test(type))throw fail(415,'Envie o formulário de ideias.');
  const raw=await readBody(req,maxFile+65536);
  let form;
  try{form=await new Response(raw,{headers:{'Content-Type':type}}).formData();}
  catch{throw fail(400,'Formulário inválido.');}
  const names=new Set(), accepted=new Set(['title','body','alias','fullName','email','age','consent','attachment']);
  for(const k of form.keys()){
    if(!accepted.has(k)||names.has(k))throw fail(400,'Campos inválidos ou repetidos.');
    names.add(k);
  }
  const id=randomUUID(), age=Number(form.get('age'));
  if(!Number.isInteger(age)||age<18||age>120)throw fail(400,'O envio é restrito a maiores de 18 anos nesta fase.');
  if(!consent(form.get('consent')))throw fail(400,'Confirme as condições de envio.');
  const item={id,title:field(form.get('title'),3,100,'Título'),body:field(form.get('body'),10,3000,'Ideia'),
    alias:field(form.get('alias'),2,50,'Apelido'),fullName:field(form.get('fullName'),3,120,'Nome completo'),
    email:parseEmail(form.get('email')),age,consentAt:new Date().toISOString(),status:'pending'};
  const file=form.get('attachment');let bytes=null;
  if(file!==null&&typeof file==='string')throw fail(400,'Anexo inválido.');
  if(file?.size){
    if(file.size>maxFile)throw fail(413,'O anexo deve ter até 4 MB.');
    bytes=Buffer.from(await file.arrayBuffer());
    const format=bytes.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex'))?'image/png':
      bytes.subarray(0,3).equals(Buffer.from('ffd8ff','hex'))?'image/jpeg':
      bytes.subarray(0,5).toString()==='%PDF-'?'application/pdf':null;
    if(!format||file.type!==format)throw fail(415,'Anexe apenas PNG, JPEG ou PDF.');
    item.attachment={format,size:bytes.length};
  }
  const attachment=join(dir,'attachments',id);
  if(bytes)await writeFile(attachment,bytes,{flag:'wx',mode:0o600});
  try{await writeFile(join(dir,'ideas',id+'.json'),JSON.stringify(item),{flag:'wx',mode:0o600});}
  catch(err){if(bytes)await unlink(attachment).catch(()=>{});throw err;}
  return id;
}
export async function handleApi(req,res){
  const path=new URL(req.url,'http://localhost').pathname;
  if(!path.startsWith('/api/'))return false;
  try{
    const method=req.method;
    if(path==='/api/ideas'&&method==='GET'){
      const approved=(await allIdeas(await storage())).filter(x=>x.status==='approved')
        .sort((a,b)=>b.publishedAt.localeCompare(a.publishedAt)).slice(0,100);
      json(res,200,{ideas:approved.map(panel)});
    }else if(path==='/api/ideas'&&method==='POST'){
      writeGuard(req,path);json(res,202,{ok:true,id:await insertIdea(req,await storage())});
    }else if(path==='/api/newsletter'&&method==='POST'){
      writeGuard(req,path);
      if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))throw fail(415,'Formato não aceito.');
      let data; const raw=await readBody(req,2048);
      try{data=JSON.parse(raw);}catch{throw fail(400,'Dados inválidos.');}
      if(data?.consent!==true)throw fail(400,'Autorize o envio de novidades.');
      const email=parseEmail(data.email),dir=await storage(), key=createHash('sha256').update(email).digest('hex');
      try{await writeFile(join(dir,'newsletter',key+'.json'),JSON.stringify({email,consentAt:new Date().toISOString(),source:'site'}),{flag:'wx',mode:0o600});}
      catch(e){if(e.code!=='EEXIST')throw e;}
      json(res,202,{ok:true});
    }else if(path==='/api/admin/ideas'&&method==='GET'){
      admin(req);json(res,200,{ideas:await allIdeas(await storage())});
    }else if(path.startsWith('/api/admin/ideas/')&&method==='POST'){
      admin(req);
      const [, , , ,id, action]=path.split('/');
      if(!knownId.test(id)||!['approve','reject'].includes(action)||path!=='/api/admin/ideas/'+id+'/'+action)throw fail(404,'Não encontrado.');
      const file=join(await storage(),'ideas',id+'.json');
      const item=JSON.parse(await readFile(file,'utf8').catch(e=>{if(e.code==='ENOENT')throw fail(404,'Não encontrado.');throw e;}));
      item.status=action==='approve'?'approved':'rejected';item.publishedAt=action==='approve'?new Date().toISOString():null;
      const tmp=file+'.'+randomUUID();await writeFile(tmp,JSON.stringify(item),{flag:'wx',mode:0o600});await rename(tmp,file);
      json(res,200,{ok:true});
    }else json(res,404,{error:'Não encontrado.'});
  }catch(err){json(res,err.status||500,{error:err.status?err.message:'Não foi possível concluir. Tente novamente.'});}
  return true;
}
