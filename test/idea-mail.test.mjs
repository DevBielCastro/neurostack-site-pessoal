import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import handler from '../api/ideas.mjs';

test('POST real: texto, imagem e documentos seguem para caixa fixa; falha não confirma',async()=>{
  const env={NG_IDEAS_ENABLED:'true',BREVO_IDEAS_API_KEY:'synthetic',BREVO_IDEAS_SENDER:'sender@example.test'};
  const prev=Object.fromEntries(Object.keys(env).map(k=>[k,process.env[k]]));
  Object.assign(process.env,env);
  const realFetch=globalThis.fetch;
  const sent=[];
  let providerOk=true;
  globalThis.fetch=async(url,opts)=>{
    assert.equal(url,'https://api.brevo.com/v3/smtp/email');
    sent.push(JSON.parse(opts.body));
    return providerOk ? Response.json({messageId:'synthetic-test'},{status:201}) : Response.json({},{status:429});
  };
  const server=createServer(handler);
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const path='http://127.0.0.1:'+server.address().port+'/api/ideas';
  const form=()=>{
    const data=new FormData();
    for(const [k,v] of Object.entries({fullName:'Pessoa de Teste',email:'author@example.test',submissionBy:'self',alias:'Artista',title:'Cidade no céu',body:'Jogador constrói pontes <nos ares>.',consent:'true'})) data.set(k,v);
    return data;
  };
  const submit=(data)=>realFetch(path,{method:'POST',headers:{origin:'https://www.neurostack.com.br'},body:data});
  try {
    const files=form();
    files.append('attachment',new Blob([Buffer.from('89504e470d0a1a0a','hex')],{type:'image/png'}),'desenho.png');
    files.append('attachment',new Blob(['%PDF-1.4'],{type:'application/pdf'}),'proposta.pdf');
    files.append('attachment',new Blob(['Texto da proposta'],{type:'text/plain'}),'proposta.txt');
    const posted=await submit(files);
    assert.equal(posted.status,202);
    assert.deepEqual(Object.keys(await posted.json()).sort(),['id','ok']);
    const message=sent[0];
    assert.deepEqual(message.to,[{email:'contato@neurostack.com.br'}]);
    assert.equal(message.subject,'Ideia de jogo do Pessoa de Teste');
    assert.match(message.textContent,/nos ares/);
    assert.match(message.htmlContent,/&lt;nos ares&gt;/);
    assert.deepEqual(message.attachment.map(a=>a.name),['ideia-1.png','ideia-2.pdf','ideia-3.txt']);
    assert.equal(Buffer.from(message.attachment[2].content,'base64').toString(),'Texto da proposta');
    assert.equal((await submit(form())).status,202);
    assert.equal(sent[1].attachment,undefined);
    const invalid=form();
    for(let i=0;i<4;i++) invalid.append('attachment',new Blob(['ok'],{type:'text/plain'}),'item.txt');
    assert.equal((await submit(invalid)).status,413);
    assert.equal(sent.length,2);
    const guardian=form();
    guardian.set('submissionBy','guardian');
    guardian.set('fullName','Pessoa Responsavel Teste');
    guardian.set('alias','Artista Jovem');
    assert.equal((await submit(guardian)).status,202);
    assert.equal(sent[2].subject,'Ideia de jogo do Artista Jovem');
    assert.match(sent[2].textContent,/responsável legal/);
    assert.match(sent[2].textContent,/Pessoa Responsavel Teste/);
    assert.doesNotMatch(sent[2].textContent,/Idade:/);
    providerOk=false;
    assert.equal((await submit(form())).status,503);
  } finally {
    globalThis.fetch=realFetch;
    for(const [k,v] of Object.entries(prev)) if(v===undefined) delete process.env[k]; else process.env[k]=v;
    await new Promise(resolve=>server.close(resolve));
  }
});
