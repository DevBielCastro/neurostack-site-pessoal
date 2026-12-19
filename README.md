# Neuro Games — site do estúdio

Publicação institucional sem cadastro, envio de dados pessoais, anexos ou builds. A capa é arte original para o site. Jogos não anunciados não devem entrar no repositório nem nos arquivos públicos.

`npm run build` cria `dist` e valida as páginas e os recursos. O Vercel publica apenas o resultado dessa compilação. `npm test` testa a entrada HTTP e o backend local experimental, que não é publicado. Não habilite o recebimento de dados até homologar armazenamento persistente, controle de acesso, moderação, retenção e um canal de privacidade.

## Lista de novidades
Não registre credenciais no repositório. Somente após validar uma lista privada da Neuro Games, configure `NG_NEWSLETTER_FORM_URL` com o link público de compartilhamento do formulário Brevo. Sem esse valor, o site não oferece cadastro. Não use o endereço de administração, chave de API ou endereço de integração no navegador.
Antes de abrir o cadastro, valide consentimento, origem e lista corretos, confirmação por e-mail, inscrição válida somente após o clique, descadastro, remetente verificado e contato de privacidade. O cadastro não condiciona downloads e não dispara campanhas. Esta integração não habilita envio de ideias ou anexos.

O arquivo `newsletter-config.json` contém apenas o endereço público de inscrição, sem chaves ou dados de assinantes. Para pausar, remova o endereço desse arquivo e reimplante o site; para pausar também o endereço externo, desative o formulário na conta Brevo.

## Envios de ideias (Vercel)
O envio usa exclusivamente o Brevo transacional e tem destino fixo na caixa
contato@neurostack.com.br. Não grava dados em Blob e não inscreve o autor
na newsletter. O mural continua sujeito a revisão; nunca publique dados
pessoais ou anexos. Configure no ambiente de produção Vercel a chave secreta
BREVO_IDEAS_API_KEY e o remetente confirmado BREVO_IDEAS_SENDER. Aplique
a proteção de taxa no POST /api/ideas na hospedagem antes de abrir o formulário.
Configure NG_IDEAS_ENABLED=true e faça novo deploy após validar a caixa de
destino, a política de acesso e retenção e os logs de entrega com dados fictícios.
Para pausar, desative NG_IDEAS_ENABLED e refaça o deploy.
