import {cp,readFile,readdir,rm,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {ideaIntakeEnabled} from '../server/idea-intake.mjs';
import {subscriptionLink,buildSignupCallout} from './newsletter.mjs';
const published=JSON.parse(await readFile(new URL('../newsletter-config.json',import.meta.url),'utf8'));
const signup=subscriptionLink(process.env.NG_NEWSLETTER_FORM_URL??published.formUrl);
const intake=ideaIntakeEnabled();
const dir='dist';
await rm(dir,{recursive:true,force:true});
await cp('public',dir,{recursive:true});
const ideas=join(dir,'ideias','index.html');
const prototypes=join(dir,'prototipos','index.html');
const priv=join(dir,'privacidade','index.html');

async function change(file,fn){await writeFile(file,fn(await readFile(file,'utf8')));}
if(!intake) await change(ideas,s=>s.replace(/<form id="idea-form"[\s\S]*?<\/form>/,'<p class="micro" role="status">Os envios ainda não estão abertos. Acompanhe as notícias do estúdio para saber quando o mural começar a receber propostas.</p>').replace(/Ideias de todas as idades são bem-vindas\.[^<]+/,'Quando as contribuições forem abertas, as ideias passarão por revisão antes de aparecer no mural.').replace('<div id="idea-list" aria-live="polite"></div>','<div id="idea-list"><p>Ainda não há ideias publicadas.</p></div>'));
await change(prototypes,s=>s.replace(/<form id="newsletter"[\s\S]*?<\/form>/,'<p class="micro">Cadastro de novidades por e-mail ainda não disponível.</p>').replace('Não é preciso se inscrever ou informar seu e-mail para baixar.','Não é preciso se inscrever para baixar.'));
if(signup){
 const panel='<section class="wrap block"><div class="chapter community">'+buildSignupCallout(signup)+'</div></section>';
 for(const page of ['index.html','noticias/index.html','prototipos/index.html']){
   await change(join(dir,page),s=>s.replace('</main>',panel+'</main>')
       .replace('<p class="micro">Cadastro de novidades por e-mail ainda não disponível.</p>', '<p><a href="'+signup+'" rel="noreferrer">Receber novidades por e-mail ↗</a> (opcional)</p>'));
 }
}

await change(priv,s=>s.replace(/<article class="wrap block prose">[\s\S]*?<\/article>/, `<article class="wrap block prose"><h2>Ideias e créditos</h2><p>${intake ? 'Para avaliar propostas, o estúdio recebe nome e e-mail de quem envia, apelido do autor, título, texto e eventuais anexos. Se o autor for menor de idade, envie com a ajuda de seu responsável legal e use apenas o nome e e-mail do responsável e um apelido para o autor. Não inclua telefone, escola, documentos, imagens pessoais ou outros dados do menor na proposta. O Brevo processa o envio para a caixa corporativa da Neuro Games, com acesso restrito à equipe responsável. Não inscrevemos autores na lista de novidades. Só apelido, título e texto podem aparecer no mural, após aprovação e autorização específica. O aceite do formulário permite avaliação e contato; eventual uso e créditos são combinados separadamente. Para consultar ou pedir a exclusão dos dados, escreva para <a href="mailto:contato@neurostack.com.br">contato@neurostack.com.br</a>. A submissão não transfere direitos nem garante uso ou menção. Compartilhe só o que tem direito de enviar.' : 'O envio de ideias e anexos ainda não está disponível.'}</p><h2>Novidades por e-mail</h2><p>${signup ? 'O cadastro é opcional e hospedado pelo Brevo. O e-mail é usado para confirmar sua inscrição e enviar novidades da Neuro Games. Use o link de descadastro das mensagens para cancelar. Veja a <a href="https://www.brevo.com/legal/privacypolicy/">política do Brevo</a>.' : 'O cadastro de novidades por e-mail ainda está fechado.'}</p><h2>Site e links externos</h2><p>Não instalamos ferramentas de análise de audiência nem incorporamos vídeos externos. A hospedagem pode registrar dados técnicos para operar e proteger o site. Links do YouTube levam a um serviço sujeito à própria política de privacidade.</p></article>`));
const routes=['/','/sobre/','/jogos/','/prototipos/','/prototipos/ruptura/','/prototipos/asfalto-procurado/','/prototipos/mare-brava/','/prototipos/doomsday/','/noticias/','/noticias/ruptura-estreia/','/noticias/asfalto-procurado-estreia/','/noticias/mare-brava-porto-caju/','/noticias/doomsday-ultimo-reino/','/ideias/','/privacidade/'];
const canonical='https://www.neurostack.com.br';
for(const route of routes){
 const file=join(dir,route,'index.html');
 await change(file,s=>s.replace('</head>','<link rel="canonical" href="'+canonical+route+'"></head>'));
}
await writeFile(join(dir,'robots.txt'),'User-agent: *\nAllow: /\nSitemap: '+canonical+'/sitemap.xml\n');
await writeFile(join(dir,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+routes.map(r=>'<url><loc>'+canonical+r+'</loc></url>').join('')+'</urlset>');
const disallowed=/stackboy|rise of the core|cidade das máquinas|servotron|corrupticon|aegis/i;
async function audit(path){for(const f of await readdir(path,{withFileTypes:true})){const name=join(path,f.name);if(disallowed.test(name))throw Error('Projeto não anunciado no nome de arquivo');if(f.isDirectory())await audit(name);else if(/\.(html|json|css|js|xml|svg|txt)$/.test(name)){const v=(await readFile(name,'utf8')).replace(/[A-Za-z0-9+/=]{400,}/g,'');if(disallowed.test(v)||/prévia privada|revisar-refinada/i.test(v))throw Error('Conteúdo não publicável em '+name);for(const m of v.matchAll(/(?:href|src|srcset)="(\/(?!\/)[^"#]+)"/g)){const local=join(dir,m[1],m[1].endsWith('/')?'index.html':'');await readFile(local);}}}}
await audit(dir);
const approved=JSON.parse(await readFile(join(dir,'ideias','publicadas.json'),'utf8'));
if(!Array.isArray(approved.ideas)||approved.ideas.some(i=>i===null||Object.keys(i).sort().join(',')!=='alias,body,title'||Object.values(i).some(v=>typeof v!=='string'||v.length<1||v.length>3000)))throw Error('O mural só pode publicar alias, título e texto aprovados.');
if((await readFile(ideas,'utf8')).includes('<form')!==intake||(await readFile(prototypes,'utf8')).includes('id="newsletter"'))throw Error('A compilação pública não pode coletar dados.');
console.log('Site institucional pronto: '+routes.length+' páginas, sem projetos não anunciados; ideias: '+(intake?'abertas':'fechadas')+'.');
