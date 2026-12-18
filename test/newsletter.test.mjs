import {test} from 'node:test';
import assert from 'node:assert/strict';
import {subscriptionLink,buildSignupCallout} from '../scripts/newsletter.mjs';
const fixture='https://example.sibforms.com/serve/MUIFA9abcde0123456=';
test('cadastro fechado por padrão; link válido aponta para formulário externo sem dados na URL',()=>{
  assert.equal(subscriptionLink(), '');
  assert.equal(buildSignupCallout(''), '');
  assert.equal(subscriptionLink(fixture),fixture);
  const html=buildSignupCallout(fixture);
  assert.match(html,/confirmar o e-mail/);
  assert.ok(html.includes(fixture));
  assert.doesNotMatch(html,/<form|<input|<iframe/);
});
test('cadastro rejeita destino não aprovado, URL com dados e redirecionamento',()=>{
  for (const value of ['http://example.sibforms.com/serve/MUIFA9abcde0123456=','https://evil.sibforms.com.example.net/serve/MUIFA9abcde0123456=','https://sibforms.com@evil.example/serve/MUIFA9abcde0123456=','https://example.sibforms.com:8443/serve/MUIFA9abcde0123456=','https://example.sibforms.com/serve/MUIFA9abcde0123456=?email=a%40example.com','https://example.sibforms.com/redirect','javascript:alert(1)']) assert.throws(()=>subscriptionLink(value));
});
