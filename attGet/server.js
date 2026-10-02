const http = require("node:http");

const server = http.createServer((req, res) => {
  res.setHeader("Content-Type", "text/plain; charset=utf-8");

  switch (req.url) {
    case "/":
      res.writeHead(200);
      res.end("Bem-vindo ao Portal do Aluno do IFAL Campus Arapiraca!");
      break;
    case "/curso":
      res.writeHead(200);
      res.end("Curso Técnico em Informática - PWEB");
      break;
    case "/professora":
      res.writeHead(200);
      res.end("Professora responsável: Liliane Mota");
      break;
    default:
      res.writeHead(404);
      res.end("Erro 404: Módulo não encontrado.");
  }
});

server.listen(3000, () => {
  console.log("Servidor rodando em http://localhost:3000");
});
