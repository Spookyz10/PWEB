const http = require('http');

const porta = 8080;

const servidor = http.createServer((requisicao, resposta) => {
  const rota = new URL(requisicao.url, 'http://localhost:8080').pathname;

  resposta.setHeader('Content-Type', 'text/plain; charset=utf-8');
  resposta.statusCode = 200;

  if (rota === '/') {
    resposta.end('Central de Serviços Web');
  } else if (rota === '/alunos') {
    resposta.end('Serviço de consulta de alunos disponível.');
  } else if (rota === '/professores') {
    resposta.end('Serviço de consulta de professores disponível.');
  } else if (rota === '/horarios') {
    resposta.end('Serviço de consulta de horários disponível.');
  } else if (rota === '/contato') {
    resposta.end('Entre em contato com a secretaria.');
  } else if (rota === '/biblioteca') {
    resposta.end('Bem-vindo à biblioteca! Consulte os livros e descubra sua próxima leitura.');
  } else {
    resposta.statusCode = 404;
    resposta.end('Serviço não encontrado.');
  }
});

servidor.listen(porta, () => {
  console.log('Servidor funcionando em http://localhost:8080');
});
