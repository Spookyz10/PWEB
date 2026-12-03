# ObservaVoto — HTTP, sessões e frameworks

Programação Web · 3º ano — Técnico em Informática  
Professora: Liliane Mota · Data: 05/11/2026  
Estudante 1: Alvaro Mateus  
Estudante 2: Bruno Cesar

Relatório de planejamento de um portal didático fictício. O ObservaVoto não recebe votos, não coleta preferência política e não representa a Justiça Eleitoral. Todos os dados utilizados são de demonstração.

## Questão 1 — Anatomia HTTP e escolha dos métodos

### a) Caminho da URL até a resposta

Ao digitar uma URL, o navegador identifica o protocolo, o domínio, a porta e o caminho do recurso. Se necessário, consulta o DNS para descobrir o endereço IP do servidor. Em HTTPS, estabelece uma conexão protegida por TLS e verifica o certificado do domínio. Em seguida, envia uma requisição HTTP com método, caminho, cabeçalhos e, quando necessário, corpo.

O servidor recebe a requisição, executa os middlewares, encontra a rota e chama o controlador. O controlador aplica as regras de negócio e consulta os dados necessários. O servidor devolve uma resposta com código de status, cabeçalhos e corpo. O navegador interpreta o conteúdo: renderiza HTML ou disponibiliza o JSON para o código da página. Recursos adicionais, como CSS, podem gerar novas requisições.

### b) Métodos adequados

| Operação | Método | Justificativa |
| --- | --- | --- |
| I. Consultar dados públicos de um município | GET | Recupera a representação do recurso, sem alterar os dados da aplicação. |
| II. Criar um aviso administrativo | POST | Envia os dados para criar um recurso na coleção de avisos. |
| III. Substituir integralmente um aviso | PUT | Substitui a representação completa do aviso identificado na URL. |
| IV. Alterar apenas o status de um aviso | PATCH | Aplica uma alteração parcial ao recurso existente. |
| V. Remover um aviso de teste | DELETE | Solicita a exclusão do recurso identificado. |

PUT e DELETE são idempotentes: repetir a operação mantém o mesmo efeito pretendido sobre o estado, embora a resposta possa variar. POST e PATCH não têm essa garantia em geral. As alterações exigem validação e permissão no servidor, independentemente do método.

### c) Componentes do exemplo HTTP

Na requisição do enunciado, o método é GET e o caminho é /api/eleicoes/2026/municipios/2704302. O host é observavoto.exemplo.br. Considerando o uso de HTTPS proposto para o portal, a URL completa seria https://observavoto.exemplo.br/api/eleicoes/2026/municipios/2704302; o esquema não aparece na linha de requisição fornecida.

Host, Accept e Cookie são cabeçalhos. Accept: application/json informa o formato desejado. Cookie: session_id=abc123 envia o cookie chamado session_id, cujo valor ilustrativo é abc123. Esse valor curto não seria adequado para uma sessão real. A consulta pública não precisa exigir sessão.

Na resposta, HTTP/1.1 indica a versão e 200 OK indica sucesso. Content-Type: application/json identifica o formato do corpo; Cache-Control: no-store orienta os caches a não armazenarem a resposta. O body é o objeto JSON com municipio, situacao, secoes_totalizadas, total_secoes e atualizado_em. No exemplo, ele informa Município Demonstrativo, dados simulados, 12 de 20 seções e atualização em 2026-10-25T18:30:00-03:00. Cabeçalhos e corpo são separados por uma linha vazia.

### d) Uso de GET e códigos de status

GET deve consultar recursos. Alterar dados com GET permite mudanças acidentais por links, pré-carregamento ou robôs. Senhas não devem aparecer na URL, pois ela pode ficar no histórico, nos logs e em outros registros. Um formulário de autenticação deve usar POST sobre HTTPS; somente trocar o método não protege o conteúdo. Dados sensíveis também não devem ser registrados em logs.

| Status | Significado e aplicação |
| --- | --- |
| 200 | Sucesso, por exemplo ao consultar os dados públicos. |
| 201 | Recurso criado, por exemplo um comunicado; Location pode indicar sua URL. |
| 400 | Requisição inválida, por exemplo campos inesperados ou formato incorreto. |
| 401 | Credenciais ausentes ou inválidas; no painel, pode indicar sessão expirada. |
| 403 | Acesso recusado, por exemplo usuário autenticado sem permissão de publicação. |
| 404 | Recurso não encontrado. |
| 429 | Limite de requisições excedido; Retry-After pode orientar quando tentar novamente. |
| 500 | Erro interno inesperado; a resposta não deve expor detalhes técnicos sensíveis. |

Referências: MDN, Métodos de requisição HTTP e Códigos de status HTTP, listadas ao final.

## Questão 2 — Cookies, sessões e proteção de acesso

### a) Cookie e sessão

Cookie é um pequeno dado armazenado pelo navegador e enviado automaticamente nas requisições compatíveis com seu escopo. Sessão é o estado mantido pelo servidor para reconhecer um usuário entre requisições, já que HTTP não mantém esse estado sozinho.

Após autenticar, o servidor gera um identificador aleatório imprevisível e o associa à sessão armazenada no servidor. O navegador recebe apenas esse identificador em um cookie. A cada acesso, o servidor consulta a sessão e verifica sua validade. A senha nunca precisa estar no cookie; se houver credenciais locais, elas devem ser armazenadas no servidor como hash apropriado, com salt, e nunca como texto puro.

### b) Medidas de proteção

1. Usar HTTPS em todo o portal para proteger o tráfego, inclusive o identificador de sessão.
2. Configurar Secure no cookie para restringir seu envio a conexões HTTPS.
3. Configurar HttpOnly para impedir que scripts da página leiam o cookie pela API do navegador. Isso reduz uma via de roubo, mas não substitui a prevenção de XSS.
4. Usar SameSite=Strict no painel, que não precisa de autenticação entre sites. Esse atributo restringe o envio do cookie em contextos entre sites e complementa a proteção contra CSRF.
5. Expirar a sessão no servidor após, por exemplo, 15 minutos de inatividade e 8 horas de duração absoluta. O logout deve invalidar a sessão no servidor e apagar o cookie. Fechar a aba não garante encerramento.
6. Nas operações de alteração, validar um token CSRF vinculado à sessão, enviado em campo ou cabeçalho próprio. Conferir a origem da requisição como camada adicional. Rejeitar tokens ausentes ou inválidos antes da alteração.
7. Renovar o identificador após login e mudança de privilégio, invalidando o anterior. Não aceitar identificadores enviados pela URL.
8. Aplicar limite de tentativas de login e autenticação adicional para administradores. No computador compartilhado, orientar o logout e usar Cache-Control: no-store nas respostas administrativas.

Exemplo de configuração proposta, sem fornecer uma credencial real:

```http
Set-Cookie: session_id=<identificadorAleatorio>; Path=/; Secure; HttpOnly; SameSite=Strict
```

O cookie não inclui Domain, restringindo seu envio ao host que o definiu. A ausência de Max-Age não substitui os prazos de expiração controlados pelo servidor.

### c) Fixação de sessão e roubo de cookie

Na fixação de sessão, um invasor tenta fazer a vítima autenticar usando um identificador que ele já conhece. A prevenção é gerar um novo identificador após o login e invalidar o antigo, além de rejeitar identificadores arbitrários não emitidos pelo servidor.

No roubo de cookie, alguém obtém um identificador válido e tenta se passar pelo usuário. HTTPS e Secure protegem contra captura no transporte; HttpOnly dificulta a leitura por scripts. Também é necessário prevenir XSS com codificação de saída, expirar sessões e permitir sua revogação. Um cookie já roubado deve ter a sessão invalidada; HttpOnly sozinho não impede sua reutilização.

### d) Voto e preferência política

Não devem ser guardados em cookies nem coletados pelo portal. O ObservaVoto não recebe votos e não precisa de preferências políticas para divulgar dados públicos fictícios. A coleta criaria riscos de rastreamento e associação indevida entre uma pessoa e suas escolhas. Minimizar os dados preserva a privacidade e evita exposição desnecessária.

Referências: OWASP, Session Management e Cross-Site Request Forgery Prevention, listadas ao final.

## Questão 3 — Frameworks, rotas e middleware

### a) Função e organização

Um framework web fornece uma estrutura para receber requisições, mapear rotas, produzir respostas e integrar recursos como sessões, validação e tratamento de erros. Neste planejamento, Express é um exemplo de organização; o trecho abaixo é pseudocódigo, sem dependência de uma versão específica.

Separar rotas, controladores e middlewares traz duas vantagens: facilita a manutenção, pois cada parte tem uma responsabilidade, e permite reutilizar controles de acesso e validação em várias rotas, reduzindo falhas por esquecimento. A rota define a entrada; o controlador coordena a operação; o middleware aplica verificações comuns.

### b) Tabela de rotas HTTP

| Finalidade | Método | Caminho | Acesso |
| --- | --- | --- | --- |
| Consultar dados da eleição demonstrativa | GET | /api/eleicoes/2026 | Público |
| Consultar resultados demonstrativos do município | GET | /api/eleicoes/2026/municipios/2704302 | Público |
| Listar comunicados publicados | GET | /api/comunicados | Público |
| Criar comunicado | POST | /api/admin/comunicados | Protegido: permissão de publicação |
| Substituir integralmente comunicado | PUT | /api/admin/comunicados/:id | Protegido: permissão de edição |
| Alterar parcialmente comunicado | PATCH | /api/admin/comunicados/:id | Protegido: permissão de edição |
| Excluir comunicado | DELETE | /api/admin/comunicados/:id | Protegido: permissão de exclusão |
| Acessar painel administrativo | GET | /admin | Protegido: acesso administrativo |

O parâmetro :id identifica um comunicado existente. As rotas públicas retornam apenas versões publicadas e dados liberados. Ter acesso ao painel não concede automaticamente todas as permissões. A API verifica a autorização novamente em cada operação; esconder botões não protege o servidor.

### c) Sequência de middlewares e fluxo

Fluxo de uma publicação administrativa:

```text
Requisição HTTPS
  → registro de acesso com identificador da requisição
  → limite de requisições e tamanho do corpo
  → leitura segura do corpo e carregamento da sessão
  → autenticação e conferência da expiração
  → autorização para publicar
  → conferência da origem e do token CSRF
  → validação dos campos permitidos
  → controlador → gravação e auditoria → resposta 201

Falha de verificação → resposta de erro, sem publicar
Exceção inesperada → tratamento central de erros → resposta 500
```

O registro inicial permite rastrear inclusive tentativas recusadas, sem gravar senha, cookie ou token. O limite atua cedo para reduzir sobrecarga; o corpo tem tamanho limitado antes de ser processado. A sessão é carregada antes da autenticação. A autenticação identifica o usuário e a autorização verifica sua permissão antes da execução. A proteção CSRF verifica se a operação foi enviada por um contexto legítimo. A validação aceita somente os campos previstos e rejeita tipos ou valores incorretos.

O controlador executa a regra de negócio apenas depois dessas verificações. O tratamento central captura exceções, registra detalhes de forma restrita e devolve mensagem genérica ao cliente. Erros de sintaxe no JSON também devem gerar resposta controlada, sem chegar à publicação.

### d) Rota protegida em pseudocódigo

As funções auxiliares abaixo representam serviços do servidor. A sessão e as permissões vêm de registros confiáveis, nunca do corpo enviado pelo cliente. A gravação do comunicado e do evento de auditoria ocorre na mesma transação.

```text
rotaPost("/api/admin/comunicados", funcao(requisicao, resposta) {
    sessao = buscarSessaoValida(requisicao.cookies.session_id)
    se (sessao == nulo) {
        retornar resposta.json(401, { erro: "Autenticação necessária" })
    }

    usuario = buscarUsuarioAtivo(sessao.usuarioId)
    se (usuario == nulo ou nao temPermissao(usuario, "publicarComunicado")) {
        retornar resposta.json(403, { erro: "Acesso negado" })
    }

    se (nao validarOrigemETokenCsrf(requisicao, sessao)) {
        retornar resposta.json(403, { erro: "Requisição não autorizada" })
    }

    dados = validarCamposExatos(requisicao.body, ["titulo", "texto"])
    se (dados.invalido) {
        retornar resposta.json(400, { erro: "Dados inválidos" })
    }

    comunicado = criarComAuditoriaEmTransacao({
        titulo: dados.titulo,
        texto: dados.texto,
        autorId: usuario.id,
        status: "publicado",
        publicadoEm: agoraComFuso(),
        requisicaoId: requisicao.id
    })

    resposta.cabecalho("Location", "/api/comunicados/" + comunicado.id)
    retornar resposta.json(201, comunicado)
})
```

A validação exige título e texto não vazios, tipos corretos e limites de tamanho. Campos extras, como perfil ou autorId, são rejeitados. O status é definido pelo servidor. Assim, um POST com perfil administrativo no corpo não promove o usuário. Para publicar números de apuração, é necessária uma etapa adicional de conferência, descrita na questão 4. O texto dos comunicados deve ser escapado ao ser exibido para evitar execução de HTML ou scripts.

## Questão 4 — Segurança, integridade e confiança

### a) Quatro problemas e correções

| Problema | Correção proposta |
| --- | --- |
| Um arquivo de teste foi confundido com resultado oficial. | Separar o ambiente de teste e identificar de modo visível a origem simulada em páginas, arquivos e respostas da API. |
| O percentual de 100% foi interpretado como garantia de resultado definitivo. | Explicar que completar as seções do teste não comprova oficialidade; mostrar separadamente totalização e estado de validação. |
| O dado foi divulgado antes da conferência. | Bloquear a publicação de versões pendentes e exigir aprovação de um conferente autorizado. |
| A página omitiu origem e horário de atualização. | Exibir a identificação da fonte, versão, data e hora com fuso, além do estado de conferência. |

### b) Fluxo de publicação confiável

Origem: receber apenas o arquivo fictício autorizado pelo exercício, registrar sua identificação e uma impressão digital criptográfica para detectar alterações posteriores. Essa impressão digital não comprova, sozinha, que a fonte é legítima.

Validação: importar em área de preparação, verificar estrutura, tipos, duplicidades e coerência dos totais. No exemplo fornecido, 12 seções totalizadas de 20 representam 60%; o número totalizado não pode ser negativo nem superar o total. Registrar o resultado da verificação, sem inventar totais oficiais.

Conferência: manter os estados pendente, validado e publicado. Um conferente autorizado, diferente de quem importou, compara o conteúdo com a fonte e aprova a versão. Dados pendentes não entram na API pública. Ser validado internamente não transforma um dado simulado em oficial.

Publicação: liberar a versão aprovada em uma operação atômica e mostrar fonte, versão, responsável interno, estado de validação e horários de atualização e publicação com fuso. Neste portal, a natureza permanece sempre simulada. Em um sistema que divulgasse dados reais, a classificação oficial dependeria da origem na Justiça Eleitoral e da rastreabilidade, não de uma escolha arbitrária de um editor.

Atualização e auditoria: cada mudança gera uma nova versão e exige nova conferência. Manter o histórico de quem fez a operação, quando, qual a origem e quais valores mudaram; restringir a alteração dos registros de auditoria. Se houver erro, retirar ou substituir a versão com aviso de correção e preservar o histórico.

O usuário comum só acessa rotas de leitura. As rotas de importação, validação e publicação verificam permissões no servidor e usam contas de banco com privilégios mínimos. Nenhum campo de perfil enviado pelo navegador define a autorização. Alterar o HTML localmente não modifica o banco nem a resposta entregue aos demais visitantes.

### c) Mecanismos relacionados ao cenário

HTTPS protege a comunicação contra leitura e alteração durante o transporte e permite verificar o domínio do certificado. Uma página falsa também pode ter HTTPS; por isso, deve-se conferir o endereço exato e acessar os canais oficiais por links conhecidos. O ObservaVoto não solicita título de eleitor nem senha de serviços eleitorais. Essa comunicação ajuda a reduzir o risco descrito no enunciado.

Autenticação identifica o administrador; autorização e controle de acesso determinam suas ações permitidas, impedindo que um usuário comum publique ou altere seu próprio perfil. A validação de entrada rejeita campos inesperados no POST e aplica regras aos números importados. Consultas parametrizadas e codificação de saída complementam a proteção dos dados e das páginas.

Logs e auditoria permitem rastrear uma publicação indevida, relacionando usuário, versão e horário, sem expor credenciais. A limitação de requisições reduz o impacto das chamadas repetidas que deixaram o servidor lento, respondendo 429 quando necessário. Limites por origem e por conta, combinados com limites gerais, evitam depender apenas de um único endereço IP.

A expiração da sessão e o logout resolvem o risco do computador compartilhado. Já a conferência obrigatória e o versionamento impedem que um arquivo pendente apareça como resultado definitivo. Cada mecanismo trata uma parte diferente do problema e precisa ser aplicado no servidor.

### d) Aviso público

O número divulgado pelo ObservaVoto veio de um arquivo de teste e representa dados simulados.  
Essa versão foi exibida antes da conferência e permanece sem validação para publicação.  
O percentual de 100% no teste não representa um resultado eleitoral oficial ou definitivo.  
Para informações oficiais, consulte o Tribunal Superior Eleitoral em https://www.tse.jus.br e os canais dos Tribunais Regionais Eleitorais.

## Fontes consultadas

Consulta em 05/11/2026. As referências fundamentam os conceitos técnicos; o desenho do ObservaVoto e os limites de sessão são propostas para a atividade.

- MDN — Métodos de requisição HTTP: https://developer.mozilla.org/pt-BR/docs/Web/HTTP/Reference/Methods
- MDN — Códigos de status HTTP: https://developer.mozilla.org/pt-BR/docs/Web/HTTP/Reference/Status
- OWASP — Session Management Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html
- OWASP — Cross-Site Request Forgery Prevention Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html
- TSE — Informações técnicas sobre a divulgação de resultados 2026: https://www.tse.jus.br/eleicoes/informacoes-tecnicas-sobre-a-divulgacao-de-resultados
