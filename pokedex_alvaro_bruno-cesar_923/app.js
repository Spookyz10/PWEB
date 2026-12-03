const API = "https://pokeapi.co/api/v2";
const app = document.getElementById("app");
const cache = {};

async function buscarListaPokemons() {
  if (cache.lista) return cache.lista;

  const resposta = await fetch(`${API}/pokemon?limit=151`);
  if (!resposta.ok) throw new Error("Não foi possível carregar a lista.");
  const dados = await resposta.json();

  cache.lista = dados.results.map((p) => {
    const id = Number(p.url.split("/").filter(Boolean).pop());
    return { id, nome: p.name, imagem: urlImagem(id) };
  });
  return cache.lista;
}

async function buscarPokemon(nome) {
  const chave = String(nome).toLowerCase();
  if (cache[chave]) return cache[chave];

  const resposta = await fetch(`${API}/pokemon/${encodeURIComponent(chave)}`);
  if (resposta.status === 404) return null;
  if (!resposta.ok) throw new Error("Não foi possível carregar o pokémon.");
  const d = await resposta.json();

  const pokemon = {
    id: d.id,
    nome: d.name,
    imagem: urlImagem(d.id),
    altura: d.height / 10, // metros
    peso: d.weight / 10, // kg
    tipos: d.types.map((t) => t.type.name),
    stats: d.stats.map((s) => ({ nome: s.stat.name, valor: s.base_stat })),
  };

  cache[chave] = pokemon;
  return pokemon;
}

function urlImagem(id) {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
}

function htmlCarregando() {
  return `<p class="aviso">Carregando...</p>`;
}

function htmlAviso(mensagem) {
  return `<p class="aviso">${mensagem}</p>`;
}

function htmlErro(mensagem) {
  return `<p class="aviso erro">${mensagem}</p>`;
}

function criarCard(pokemon, link) {
  return `
    <li>
      <a class="card" href="${link}">
        <img src="${pokemon.imagem}" alt="" loading="lazy">
        <span class="numero">#${String(pokemon.id).padStart(3, "0")}</span>
        <span class="nome">${pokemon.nome}</span>
      </a>
    </li>`;
}

function htmlDetalhe(pokemon, linkVoltar) {
  const tipos = pokemon.tipos
    .map((t) => `<li class="tipo tipo-${t}">${t}</li>`)
    .join("");

  const stats = pokemon.stats
    .map(
      (s) => `
      <span class="rotulo">${s.nome}</span>
      <div class="barra"><span style="width:${Math.min((s.valor / 255) * 100, 100)}%"></span></div>
      <span>${s.valor}</span>`,
    )
    .join("");

  return `
    <a class="voltar" href="${linkVoltar}">Voltar para a lista</a>
    <article class="detalhe">
      <img src="${pokemon.imagem}" alt="${pokemon.nome}">
      <div>
        <span class="numero">#${String(pokemon.id).padStart(3, "0")}</span>
        <h1>${pokemon.nome}</h1>
        <ul class="tipos">${tipos}</ul>
        <dl class="medidas">
          <div><dt>Altura</dt><dd>${pokemon.altura} m</dd></div>
          <div><dt>Peso</dt><dd>${pokemon.peso} kg</dd></div>
        </dl>
        <div class="stats">${stats}</div>
      </div>
    </article>`;
}

function obterRota() {
  let lugar = location.hash.replace("#/", "").split("/").filter(Boolean);
  return { segmentos: lugar };
}

async function roteador() {
  const { segmentos } = obterRota();

  if (segmentos.length == 0) {
    location.hash = "#/lista";
    return;
  }

  const [pagina, parametro] = segmentos;
  atualizarMenu(pagina);
  switch (pagina) {
    case "lista":
      await renderizarLista();
      break;
    case "pokemon":
      await renderizarDetalhe(parametro);
      break;
    default:
      renderizarNaoEncontrado();
  }
}

window.addEventListener("hashchange", roteador);
window.addEventListener("load", roteador);

async function renderizarLista() {
  app.innerHTML = htmlCarregando();

  document.title = "Lista";

  try {
    const pokemons = await buscarListaPokemons();

    const cards = pokemons
      .map((pokemon) => {
        return criarCard(pokemon, "#/pokemon/" + pokemon.nome);
      })
      .join("");

    app.innerHTML = `<h1>Pokemons<h1>
    <ul class="grade">${cards}</ul>
    `;
  } catch (error) {
    app.innerHTML = htmlErro(error.mensagem);
  }
}

async function renderizarDetalhe(slug) {
  try {
    if (!slug) {
      app.innerHTML = renderizarNaoEncontrado();
      return;
    }

    app.innerHTML = htmlCarregando();
    const pokemon = await buscarPokemon(slug);

    if (!pokemon) {
      app.innerHTML = renderizarNaoEncontrado();
      document.title = "Ixi Sem Data";
    } else {
      app.innerHTML = htmlDetalhe(pokemon, "#/lista");
      document.title = "Pokedex - " + pokemon.nome;
    }
  } catch (erro) {
    app.innerHTML = htmlErro();
  }
}

function renderizarNaoEncontrado() {
  document.title = "Nao existe";
  app.innerHTML =
    "<h1>Página não encontrada</h1> <p>A rota <code>...</code> não existe <a href='#/lista'> voltar</a></p>";
}

function atualizarMenu(pagina) {
  const links = document.querySelectorAll(".menu a");

  for (const link of links) {
    let taNaPagina = link.dataset.pagina == pagina;
    link.classList.toggle("ativo", taNaPagina);
  }
}
