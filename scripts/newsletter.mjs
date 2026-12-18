export function subscriptionLink(value) {
  if (!value) return '';
  if (value !== value.trim()) throw Error('Remova espaços do link público de cadastro.');
  const u = new URL(value);
  if (u.protocol !== 'https:' || !u.hostname.endsWith('.sibforms.com') || u.port ||
      u.username || u.password || u.search || u.hash || !/^\/serve\/MUIFA[A-Za-z0-9_-]{8,}={0,2}$/.test(u.pathname))
    throw Error('Configure apenas o link público de compartilhamento do formulário Brevo.');
  return u.href;
}
export function buildSignupCallout(link) {
  if (!link) return '';
  return '<p class="kicker">CARTA DO ESTÚDIO</p><h2>Receba as novidades.</h2><p>Inscrição opcional. Você só entra na lista depois de confirmar o e-mail, e pode sair quando quiser.</p><a class="button secondary" href="'+link+'" rel="noreferrer">Abrir cadastro de novidades <svg class="cta-icon" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 13 13 3M5 3h8v8"/></svg></a><p class="micro">O formulário é operado pelo Brevo. <a href="/privacidade/">Saiba como seu e-mail será usado.</a></p>';
}
