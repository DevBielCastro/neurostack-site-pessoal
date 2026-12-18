# API de prévia
Integre `handleApi(req,res)` do `api.mjs` no servidor HTTP Node (22+). Use `requestTimeout`, limites do proxy, HTTPS, volume persistente exclusivo, protegido e nunca dentro da raiz estática. `NG_DATA_DIR` (caminho absoluto) é obrigatório; `NG_ORIGIN` (origem exata pública) é obrigatório em produção para aceitar envios; `NG_MOD_TOKEN` (segredo aleatório longo) habilita moderação administrativa, via Authorization Bearer. Não coloque segredo no frontend, repositório ou URL.

A lista pública só exibe apelido, título e texto aprovados por moderador. Antes de aprovar, revise referências pessoais incluídas voluntariamente nesses campos e trate os três como texto simples no frontend (não HTML). Nome civil, e-mail, idade e anexos nunca são retornados publicamente. Anexos são armazenados offline sem rota de download; acesso somente no volume, por operador autorizado. Assinaturas e checks de formato são uma triagem, não antivírus: não abra os arquivos sem análise e isolamento. Primeiro lançamento limitado a maiores de 18 anos por autodeclaração; não há verificação de identidade. Sem listas paginadas administrativas: esta prévia foi feita para uma instância de volume baixo e não é adequada para reutilizar com armazenamento efêmero, várias réplicas ou volume público.

Newsletter registra opt-in e deduplica os endereços, mas não confirma nem dispara e-mail. Antes de ativar publicamente, integrar provedor com confirmação e descadastro, implementar retenção e solicitações dos titulares e revisar privacidade e regras de crédito. Defina limites adicionais de abuso no proxy: o limite interno conta por endereço de conexão e pode agrupar os usuários atrás de um proxy; não confia em cabeçalhos encaminhados. Nenhuma conta Google ou inscrição no YouTube é consultada ou obrigatória.

`node --test server/api.test.mjs` usa somente dados e arquivos fictícios.

## Recebimento de ideias na Vercel

A compilação só exibe o formulário quando `NG_IDEAS_ENABLED=true` e existe
`BLOB_READ_WRITE_TOKEN` de um armazenamento **privado** conectado ao projeto.
Nunca use um bucket público. Primeiro confira a franquia/plano e configure proteção
contra excesso de envios para `POST /api/ideas` no firewall da hospedagem.
A mesma trava é validada na API; sem ela, o site não coleta dados.

Antes de abrir ao público: confirme um canal oficial para pedidos de exclusão e
o prazo de retenção com o responsável, então inclua ambos no aviso de privacidade.
Valide envio sintético com e sem anexo no domínio oficial, abra a proposta como
operador na Vercel, verifique que ela não aparece no mural nem abre sem autenticação
e apague o teste. Um envio guarda um único registro privado em `ideas/pending/`.
Anexos ficam no registro, não são disponibilizados como páginas ou URLs públicas;
trate-os como arquivos não confiáveis na revisão.

O mural é editado separadamente: escolha manualmente a proposta, retire dados
pessoais do texto e publique somente `alias`, `title` e `body` em
`public/ideias/publicadas.json`. Nunca copie um registro privado completo ao Git.
Se uma ideia for usada, combine o crédito com o autor primeiro.
