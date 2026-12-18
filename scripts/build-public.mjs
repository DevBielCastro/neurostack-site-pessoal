import {cp,mkdir,readFile,readdir,rm,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {subscriptionLink,buildSignupCallout} from './newsletter.mjs';
const published=JSON.parse(await readFile(new URL('../newsletter-config.json',import.meta.url),'utf8'));
const signup=subscriptionLink(process.env.NG_NEWSLETTER_FORM_URL??published.formUrl);
const dir='dist';
await rm(dir,{recursive:true,force:true});
await cp('public',dir,{recursive:true});
const ideas=join(dir,'ideias','index.html');
const prototypes=join(dir,'prototipos','index.html');
const priv=join(dir,'privacidade','index.html');
const sitejs=join(dir,'site.js');
async function change(file,fn){await writeFile(file,fn(await readFile(file,'utf8')));}
await change(ideas,s=>s.replace(/<form id="idea-form"[\s\S]*?<\/form>/,'<p class="micro" role="status">Os envios ainda não estão abertos. Acompanhe as notícias do estúdio para saber quando o mural começar a receber propostas.</p>').replace(/Primeira versão para maiores de 18 anos\.[^<]+/,'Quando as contribuições forem abertas, as ideias passarão por revisão antes de aparecer no mural.').replace('<div id="idea-list" aria-live="polite"></div>','<div id="idea-list"><p>Ainda não há ideias publicadas.</p></div>'));
await change(prototypes,s=>s.replace(/<form id="newsletter"[\s\S]*?<\/form>/,'<p class="micro">Cadastro de novidades por e-mail ainda não disponível.</p>').replace('Não é preciso se inscrever ou informar seu e-mail para baixar.','Não é preciso se inscrever para baixar.'));
if(signup){
 const panel='<section class="wrap block"><div class="chapter community">'+buildSignupCallout(signup)+'</div></section>';
 for(const page of ['index.html','noticias/index.html','prototipos/index.html']){
   await change(join(dir,page),s=>s.replace('</main>',panel+'</main>')
       .replace('<p class="micro">Cadastro de novidades por e-mail ainda não disponível.</p>', '<p><a href="'+signup+'" rel="noreferrer">Receber novidades por e-mail ↗</a> (opcional)</p>'));
 }
}
await change(sitejs,s=>s.replace('approved();',''));
await change(priv,()=>`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Privacidade | Neuro Games</title><link rel="stylesheet" href="/style.css"></head><body><main class="wrap block prose"><p class="kicker">NEURO GAMES</p><h1>Privacidade.</h1><p>${signup ? 'O cadastro opcional de novidades é hospedado pelo Brevo. Seu e-mail é usado para confirmar a inscrição e enviar novidades da Neuro Games. Você pode cancelar a qualquer momento pelo link de descadastro das mensagens. Veja também a <a href="https://www.brevo.com/legal/privacypolicy/">política do Brevo</a>. O envio de ideias e anexos ainda não está disponível.' : 'Este site não disponibiliza cadastro de novidades nem envio de ideias ou anexos.'} Não instalamos ferramentas de análise de audiência nem incorporamos vídeos externos. A infraestrutura de hospedagem pode registrar dados técnicos para operar e proteger o site.</p><p>Os links do YouTube levam a um serviço externo, sujeito à política de privacidade dele.</p><a class="button" href="/">Voltar à página inicial</a></main></body></html>`);
const routes=['/','/sobre/','/jogos/','/prototipos/','/noticias/','/noticias/bem-vindos/','/ideias/','/privacidade/'];
const canonical='https://www.neurostack.com.br';
for(const route of routes){
 const file=join(dir,route,'index.html');
 await change(file,s=>s.replace('</head>','<link rel="canonical" href="'+canonical+route+'"></head>'));
}
await writeFile(join(dir,'robots.txt'),'User-agent: *\nAllow: /\nSitemap: '+canonical+'/sitemap.xml\n');
await writeFile(join(dir,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+routes.map(r=>'<url><loc>'+canonical+r+'</loc></url>').join('')+'</urlset>');
const disallowed=/stackboy|rise of the core|cidade das máquinas|servotron|corrupticon|aegis/i;
async function audit(path){for(const f of await readdir(path,{withFileTypes:true})){const name=join(path,f.name);if(disallowed.test(name))throw Error('Projeto não anunciado no nome de arquivo');if(f.isDirectory())await audit(name);else if(/\.(html|json|css|js|xml|svg|txt)$/.test(name)){const v=await readFile(name,'utf8');if(disallowed.test(v)||/prévia privada|revisar-refinada/i.test(v))throw Error('Conteúdo não publicável em '+name);for(const m of v.matchAll(/(?:href|src|srcset)="(\/(?!\/)[^"#]+)"/g)){const local=join(dir,m[1],m[1].endsWith('/')?'index.html':'');await readFile(local);}}}}
await audit(dir);
if((await readFile(ideas,'utf8')).includes('<form')||(await readFile(prototypes,'utf8')).includes('id="newsletter"'))throw Error('A compilação pública não pode coletar dados.');
console.log('Site institucional pronto: 8 páginas, sem formulários próprios nem projetos não anunciados.');
