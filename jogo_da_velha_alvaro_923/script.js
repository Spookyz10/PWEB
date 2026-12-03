const COMBINACOES = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6],
];

const celulas = document.querySelectorAll('.celula');
const statusTexto = document.getElementById('status');
const botaoReiniciar = document.getElementById('reiniciar');
const placar = {
    X: document.getElementById('placar-x'),
    O: document.getElementById('placar-o'),
    empates: document.getElementById('placar-empates'),
};

let tabuleiro = Array(9).fill('');
let jogadorAtual = 'X';
let jogoAtivo = true;
const pontos = { X: 0, O: 0, empates: 0 };

function jogar(indice) {
    if (!jogoAtivo || tabuleiro[indice] !== '') return;

    tabuleiro[indice] = jogadorAtual;
    const celula = celulas[indice];
    celula.textContent = jogadorAtual;
    celula.classList.add(jogadorAtual.toLowerCase());
    celula.disabled = true;

    const combinacao = buscarVencedor();

    if (combinacao) {
        finalizar(`Jogador ${jogadorAtual} venceu! 🎉`);
        combinacao.forEach((posicao) => celulas[posicao].classList.add('vencedora'));
        pontos[jogadorAtual]++;
    } else if (!tabuleiro.includes('')) {
        finalizar('Deu velha! Empate.');
        pontos.empates++;
    } else {
        jogadorAtual = jogadorAtual === 'X' ? 'O' : 'X';
        statusTexto.textContent = `Vez do jogador ${jogadorAtual}`;
    }

    atualizarPlacar();
}

function buscarVencedor() {
    for (let i = 0; i < COMBINACOES.length; i++) {
        const combinacao = COMBINACOES[i];
        const [a, b, c] = combinacao;

        if (tabuleiro[a] !== '' && tabuleiro[a] === tabuleiro[b] && tabuleiro[a] === tabuleiro[c]) {
            return combinacao;
        }
    }

    return null;
}

function finalizar(mensagem) {
    jogoAtivo = false;
    statusTexto.textContent = mensagem;
    celulas.forEach((celula) => {
        celula.disabled = true;
    });
}

function atualizarPlacar() {
    placar.X.textContent = pontos.X;
    placar.O.textContent = pontos.O;
    placar.empates.textContent = pontos.empates;
}

function iniciarPartida() {
    tabuleiro = Array(9).fill('');
    jogadorAtual = 'X';
    jogoAtivo = true;

    celulas.forEach((celula) => {
        celula.textContent = '';
        celula.classList.remove('x', 'o', 'vencedora');
        celula.disabled = false;
    });

    statusTexto.textContent = 'Vez do jogador X';
}

celulas.forEach((celula) => {
    celula.addEventListener('click', () => jogar(Number(celula.dataset.indice)));
});

botaoReiniciar.addEventListener('click', iniciarPartida);
