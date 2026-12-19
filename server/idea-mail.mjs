const recipient = 'contato@neurostack.com.br';
const safeHeader = (s) => s.replace(/[\r\n\u2028\u2029]+/gu,' ').replace(/\s+/gu,' ').trim();
const escapeHtml = (value) => value.replace(/[&<>"']/gu,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);

export function mailSettings(env = process.env) {
  const key = env.BREVO_IDEAS_API_KEY?.trim();
  const email = env.BREVO_IDEAS_SENDER?.trim();
  return key && email && /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/u.test(email) ? {key,email} : null;
}

export async function sendIdeaMail(record,{env=process.env,transport=fetch}={}) {
  const config = mailSettings(env);
  if (!config) throw Error('Idea email is not configured');
  const body = [
    'Nova proposta de jogo enviada pelo site da Neuro Games.',
    '',
    'Título: '+record.title,
    'Enviado por: '+(record.submissionBy==='guardian'?'responsável legal':'próprio autor'),
    'Nome de contato: '+record.name,
    'E-mail de contato: '+record.email,
    'Apelido do autor: '+record.alias,
    '',
    'Ideia:',
    record.body,
    '',
    'Referência: '+record.id,
    'Recebida em: '+record.receivedAt,
    'Aviso de privacidade: '+record.noticeVersion,
    'A autorização no formulário é apenas para avaliação e contato. Confirme o uso, a publicação e os créditos separadamente.',
  ].join('\n');
  const attachment = record.attachments.map((file,i)=>({name:'ideia-'+(i+1)+'.'+file.extension,content:file.bytes}));
  const payload = {
    sender:{email:config.email,name:'Neuro Games'},
    to:[{email:recipient}],
    subject:'Ideia de jogo do '+safeHeader(record.submissionBy==='guardian'?record.alias:record.name),
    textContent:body,
    htmlContent:'<pre style="white-space:pre-wrap">'+escapeHtml(body)+'</pre>',
    ...(attachment.length?{attachment}:{}),
  };
  const response = await transport('https://api.brevo.com/v3/smtp/email',{
    method:'POST',headers:{'api-key':config.key,'Content-Type':'application/json',Accept:'application/json'},
    body:JSON.stringify(payload),signal:AbortSignal.timeout(8000),
  });
  if (!response.ok || !((await response.json())?.messageId)) throw Error('Idea email was not accepted');
}
