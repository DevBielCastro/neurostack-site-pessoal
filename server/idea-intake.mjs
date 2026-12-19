import {randomUUID} from 'node:crypto';
import {mailSettings} from './idea-mail.mjs';

export const allowedOrigin = 'https://www.neurostack.com.br';
const limit = 2 * 1024 * 1024;
const total = limit + 64 * 1024;
const reject = (status,message) => Object.assign(new Error(message),{status});
const types = new Map([
  ['image/png', [Buffer.from('89504e470d0a1a0a','hex'), 'png']],
  ['image/jpeg', [Buffer.from('ffd8ff','hex'), 'jpg']],
  ['application/pdf', [Buffer.from('%PDF-'), 'pdf']],
]);
const fields = new Set(['fullName','email','submissionBy','alias','title','body','consent','attachment','website']);
const validation = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;
const textField = (form,key,min,max) => {
  const value = form.get(key);
  const result = typeof value === 'string' ? value.trim() : '';
  if (result.length < min || result.length > max || validation.test(result)) throw reject(400,'Revise os campos e os limites do formulário.');
  return result;
};
export function ideaIntakeEnabled(env = process.env) {
  return env.NG_IDEAS_ENABLED === 'true' && Boolean(mailSettings(env));
}
export async function acceptIdea(req,{enabled,write,origin=allowedOrigin}) {
  if (req.method !== 'POST') throw reject(405,'Método não permitido.');
  if (!enabled) throw reject(503,'Os envios ainda não estão abertos.');
  if (req.headers.origin !== origin || (req.headers['sec-fetch-site'] && req.headers['sec-fetch-site'] !== 'same-origin')) throw reject(403,'Abra o formulário no site da Neuro Games.');
  const type = req.headers['content-type'] ?? '';
  if (typeof type !== 'string' || !/^multipart\/form-data;\s*boundary=/i.test(type)) throw reject(415,'Formato de envio inválido.');
  const length = Number(req.headers['content-length']);
  if (!Number.isSafeInteger(length) || length < 1) throw reject(411,'Tamanho de envio não informado.');
  if (length > total) throw reject(413,'Os anexos devem somar até 2 MB.');
  const chunks = [];
  let count = 0;
  for await (const chunk of req.iterator({destroyOnReturn:false})) {
    count += chunk.length;
    if (count > total) throw reject(413,'Os anexos devem somar até 2 MB.');
    chunks.push(chunk);
  }
  let form;
  try {form = await new Response(Buffer.concat(chunks),{headers:{'Content-Type':type}}).formData();}
  catch {throw reject(400,'Não foi possível ler o formulário.');}
  const used = new Set();
  for (const key of form.keys()) {
    if (!fields.has(key) || (used.has(key) && key !== 'attachment')) throw reject(400,'Campos inválidos ou repetidos.');
    used.add(key);
  }
  if (form.get('website')) throw reject(400,'Não foi possível validar o envio.');
  const submissionBy = form.get('submissionBy');
  if (submissionBy !== 'self' && submissionBy !== 'guardian') throw reject(400,'Informe quem está enviando a ideia.');
  if (form.get('consent') !== 'true') throw reject(400,'Confirme a autorização para avaliação e contato.');
  const email = textField(form,'email',5,254);
  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/u.test(email)) throw reject(400,'Informe um e-mail válido.');
  const id = randomUUID();
  const record = {id,status:'pending',receivedAt:new Date().toISOString(),noticeVersion:'2026-12-19-v3',
    name:textField(form,'fullName',3,120), email, submissionBy, alias:textField(form,'alias',2,40),
    title:textField(form,'title',3,100),body:textField(form,'body',20,3000),consent:true};
  const files = form.getAll('attachment');
  if (files.length > 3) throw reject(413,'Envie até 3 arquivos, com no máximo 2 MB no total.');
  const attachments = [];
  let fileBytes = 0;
  for (const file of files) {
  if (typeof file === 'string') throw reject(415,'Anexo inválido.');
  if (file?.size) {
    fileBytes += file.size;
    if (fileBytes > limit) throw reject(413,'Os anexos devem somar até 2 MB.');
    const bytes = Buffer.from(await file.arrayBuffer());
    const signature = file.type === 'text/plain'
      ? (!bytes.includes(0) && !bytes.toString('utf8').includes('\uFFFD') ? [Buffer.alloc(0), 'txt'] : undefined)
      : types.get(file.type);
    if (!signature || !bytes.subarray(0,signature[0].length).equals(signature[0])) throw reject(415,'Anexe apenas PNG, JPG, PDF ou TXT.');
    // Private package: no executable content is served and the user filename is not retained.
    attachments.push({extension:signature[1],bytes:bytes.toString('base64')});
  }
  }
  record.attachments = attachments;
  await write('ideas/pending/'+id+'.json',JSON.stringify(record));
  return {ok:true,id};
}
