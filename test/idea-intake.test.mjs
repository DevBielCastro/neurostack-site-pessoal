import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Readable} from 'node:stream';
import {acceptIdea,ideaIntakeEnabled,allowedOrigin} from '../server/idea-intake.mjs';

function specimen(){
  const f=new FormData();
  for(const [k,v] of Object.entries({fullName:'Pessoa de Teste',submissionBy:'self',alias:'Jogador 17',email:'pessoa@example.test',title:'Pontes móveis',body:'Um jogo de plataformas com pontes móveis e puzzle.',consent:'true'}))f.set(k,v);
  return f;
}
async function request(form, overrides={}){
  const native=new Response(form);
  const bytes=Buffer.from(await native.arrayBuffer());
  return Object.assign(Readable.from([bytes]),{method:'POST',headers:{origin:allowedOrigin,'sec-fetch-site':'same-origin','content-type':native.headers.get('content-type'),'content-length':String(bytes.length),...overrides}});
}
test('configuração fechada por padrão; remetente, chave e ativação são obrigatórios',async()=>{
  assert.equal(ideaIntakeEnabled({NG_IDEAS_ENABLED:'true'}),false);
  assert.equal(ideaIntakeEnabled({BREVO_IDEAS_API_KEY:'mock'}),false);
  assert.equal(ideaIntakeEnabled({NG_IDEAS_ENABLED:'true',BREVO_IDEAS_API_KEY:'mock',BREVO_IDEAS_SENDER:'contato@neurostack.com.br'}),true);
  await assert.rejects(acceptIdea(await request(specimen()),{enabled:false}),{status:503});
});
test('proposta com PDF válido fica em um registro privado, sem retornar dados do autor',async()=>{
  const f=specimen();
  f.set('attachment',new Blob(['%PDF-1.4\nteste'],{type:'application/pdf'}),'arquivo-com-nome-pessoal.pdf');
  let item, path;
  const result=await acceptIdea(await request(f),{enabled:true,write:async(p,s)=>{path=p;item=JSON.parse(s);}});
  assert.deepEqual(Object.keys(result).sort(),['id','ok']);
  assert.equal(path,'ideas/pending/'+result.id+'.json');
  assert.equal(item.status,'pending');
  assert.equal(item.email,'pessoa@example.test');
  assert.equal(item.attachments[0].extension,'pdf');
  assert.ok(!JSON.stringify(item).includes('arquivo-com-nome-pessoal'));
});
test('não salva origem externa, tipo de envio inválido, campos repetidos, robô ou anexo inválido',async()=>{
  const throws=async()=>assert.fail('Não deve gravar');
  await assert.rejects(acceptIdea(await request(specimen(),{origin:'https://externo.test'}),{enabled:true,write:throws}),{status:403});
  for(const [key,value,status] of [['submissionBy','invalid',400],['consent','false',400],['title','duplicado',400],['website','bot',400],['attachment',new Blob(['invalido'],{type:'image/png'}),415]]){
    const f=specimen();
    if(key==='title')f.append(key,value);
    else f.set(key,value);
    await assert.rejects(acceptIdea(await request(f),{enabled:true,write:throws}),{status});
  }
});
test('falha do armazenamento não gera recibo de sucesso',async()=>{
  await assert.rejects(acceptIdea(await request(specimen()),{enabled:true,write:async()=>{throw Error('storage failed');}}),/storage failed/);
});
