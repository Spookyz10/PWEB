# Atividade prática: Back-End e Node.js

IFAL Campus Arapiraca — Turma 923 — 10/09/2026  
Professora: Liliane Mota  
Aluno(a): _________________________________________

## Parte 1 — Questões teóricas

### Questão 1 — A metáfora do restaurante

Na ordem da Coluna B: **4, 1, 3, 2**.

| Elemento do restaurante | Conceito técnico |
| --- | --- |
| 1. Cliente sentado à mesa | Navegador / Browser: faz a requisição. |
| 2. Garçom do restaurante | Protocolo HTTP: estabelece a comunicação dos pedidos e respostas. |
| 3. Cozinha do restaurante | Servidor Back-End: executa o código e a lógica. |
| 4. Despensa de mantimentos | Banco de Dados: armazena as informações. |

### Questão 2 — Códigos de status HTTP

a) **B — 404 Not Found:** a URL não corresponde a uma rota existente.  
b) **C — 500 Internal Server Error:** ocorreu uma falha inesperada no processamento do servidor.  
c) **A — 200 OK:** a requisição foi processada com sucesso.

### Questão 3 — Node.js e vantagens

**Alternativa C.** O Node.js permite utilizar JavaScript tanto no Front-End quanto no Back-End. Assim, é possível aproveitar o conhecimento da mesma linguagem para desenvolver a interface e a lógica do servidor, integrando o aprendizado.

### Questão 4 — O ciclo da requisição Web

1. **Requisição (Request):** o cliente, como um navegador, envia uma requisição HTTP ao servidor para solicitar um recurso. Ela informa o método, o caminho desejado e pode incluir cabeçalhos e dados.
2. **Processamento:** o servidor recebe a requisição, identifica a rota e executa a lógica correspondente. Quando necessário, valida dados e consulta um banco de dados para preparar o resultado.
3. **Resposta (Response):** o servidor devolve uma resposta HTTP com código de status, cabeçalhos e, quando aplicável, um corpo com o conteúdo solicitado ou uma mensagem de erro. O navegador recebe e apresenta o resultado.

## Parte 2 — API do Portal do Aluno

A implementação está em `server.js` e utiliza apenas o módulo nativo `node:http`, sem dependências externas.

### Como executar

Abra o terminal na pasta do projeto e execute:

```sh
node server.js
```

Também é possível usar `npm start`. O `package.json` já está criado; não é necessário instalar pacotes.

O console exibirá: `Servidor rodando em http://localhost:3000`.

| Endereço | Status | Resposta |
| --- | --- | --- |
| http://localhost:3000/ | 200 | Bem-vindo ao Portal do Aluno do IFAL Campus Arapiraca! |
| http://localhost:3000/curso | 200 | Curso Técnico em Informática - PWEB |
| http://localhost:3000/professora | 200 | Professora responsável: Liliane Mota |
| http://localhost:3000/teste | 404 | Erro 404: Módulo não encontrado. |

Todas as respostas usam `Content-Type: text/plain; charset=utf-8`. Qualquer rota diferente das três previstas retorna 404. Para encerrar o servidor, pressione `Ctrl+C` no terminal.
