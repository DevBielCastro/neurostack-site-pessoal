import {sendIdeaMail} from '../server/idea-mail.mjs';
import {acceptIdea,ideaIntakeEnabled} from '../server/idea-intake.mjs';

export default async function handler(req,res) {
  res.setHeader('Content-Type','application/json; charset=utf-8');
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  let data;
  try {
    data = await acceptIdea(req,{enabled:ideaIntakeEnabled(),write:(_name,body)=>sendIdeaMail(JSON.parse(body))});
    res.statusCode=202;
  } catch(e) {
    // Never send or log the request body, contact details or provider credentials.
    res.statusCode=Number.isInteger(e.status)?e.status:503;
    if(res.statusCode===405) res.setHeader('Allow','POST');
    data={error:Number.isInteger(e.status)?e.message:'Não foi possível enviar sua ideia. Tente novamente mais tarde.'};
  }
  res.end(JSON.stringify(data));
}
