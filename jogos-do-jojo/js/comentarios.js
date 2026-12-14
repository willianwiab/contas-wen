/* ============================================================
   JOGOS DO JOJO — comentarios.js
   Comentários e curtidas de verdade na página de cada jogo.
   Usa o mesmo banco Firebase (Realtime Database) dos outros
   sites do Jojo, pela API REST: sem biblioteca, sem login.
   Caminho: /salas/jogosdojojo-comunidade/...
   ============================================================ */

const COMUNIDADE = 'https://conversa-com-a-familia-default-rtdb.firebaseio.com/salas/jogosdojojo-comunidade';

const AVATARES = ['😎', '🐱', '🦊', '🐸', '🐼', '🦄', '🐲', '👾', '🤖', '🐵', '🦁', '🐧'];

/* Palavras que não passam (comparadas sem acento e em minúsculas). */
const PROIBIDAS = [
  'porra', 'caralho', 'merda', 'bosta', 'puta', 'fdp', 'foda', 'fuder', 'foder',
  'buceta', 'cu ', 'viado', 'arrombado', 'desgraca', 'vagabund', 'otario', 'cacete',
  'piroca', 'pinto ', 'retardado', 'idiota', 'imbecil', 'vsf', 'vtnc', 'pqp', 'krl',
  'fuck', 'shit', 'bitch',
];

const lerLocal = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
const gravarLocal = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

function semAcento(t) {
  return t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

/** Devolve um motivo se o texto não pode ser publicado, ou '' se está ok. */
function problemaNoTexto(texto) {
  const t = ' ' + semAcento(texto) + ' ';
  if (PROIBIDAS.some((p) => t.includes(p))) return 'Opa! Sem palavrão aqui, tá? 🙊';
  if (/(https?:\/\/|www\.|\.com\b|\.br\b)/i.test(texto)) return 'Não pode colocar link. 🔗';
  if (/\S+@\S+\.\S+/.test(texto)) return 'Não coloque e-mail aqui, é perigoso! 🔒';
  if ((texto.match(/\d/g) || []).length >= 8) return 'Parece um telefone. Não coloque números pessoais! 🔒';
  return '';
}

function tempoAtras(ms) {
  const s = Math.max(0, (Date.now() - ms) / 1000);
  if (s < 60) return 'agora mesmo';
  if (s < 3600) return `há ${Math.floor(s / 60)} min`;
  if (s < 86400) return `há ${Math.floor(s / 3600)} h`;
  const d = Math.floor(s / 86400);
  return d === 1 ? 'ontem' : `há ${d} dias`;
}

/** HTML da seção (o game.js coloca na página). */
function htmlComentarios() {
  const nome = lerLocal('jj-nome', '');
  const avatar = lerLocal('jj-avatar', AVATARES[0]);
  return `
    <div class="coment">
      <div class="curtir-linha">
        <button type="button" class="btn-curtir" id="btn-curtir" aria-pressed="false">
          <span class="coracao">🤍</span> <span id="curtir-texto">Curtir</span>
        </button>
        <span class="curtir-total" id="curtir-total"></span>
      </div>

      <form class="coment-form" id="coment-form" autocomplete="off">
        <div class="coment-quem">
          <button type="button" class="coment-avatar" id="coment-avatar" title="Trocar carinha">${avatar}</button>
          <input id="coment-nome" maxlength="20" placeholder="Seu apelido" value="${esc(nome)}" required />
        </div>
        <textarea id="coment-texto" maxlength="280" rows="3" placeholder="O que você achou do jogo? 🎮" required></textarea>
        <div class="coment-rodape">
          <span class="coment-dica">🔒 Use só apelido. Nada de endereço, telefone ou escola!</span>
          <span class="coment-conta" id="coment-conta">0/280</span>
          <button class="btn btn-primary" type="submit" id="coment-enviar">Enviar 🚀</button>
        </div>
        <p class="coment-aviso" id="coment-aviso" role="status"></p>
      </form>

      <div class="coment-lista" id="coment-lista">
        <p class="coment-vazio">Carregando comentários… ⏳</p>
      </div>
    </div>`;
}

/** Liga os botões e carrega dados. Chamar depois que o HTML estiver na página. */
function ativarComentarios(slug) {
  const caminho = `${COMUNIDADE}/comentarios/${slug}`;
  const lista = document.getElementById('coment-lista');
  const form = document.getElementById('coment-form');
  const campoNome = document.getElementById('coment-nome');
  const campoTexto = document.getElementById('coment-texto');
  const conta = document.getElementById('coment-conta');
  const aviso = document.getElementById('coment-aviso');
  const btnAvatar = document.getElementById('coment-avatar');
  const btnEnviar = document.getElementById('coment-enviar');
  if (!lista) return;

  const avisar = (msg, tipo = '') => {
    aviso.textContent = msg;
    aviso.className = 'coment-aviso ' + tipo;
  };

  /* ----- carinha ----- */
  btnAvatar.addEventListener('click', () => {
    const atual = AVATARES.indexOf(btnAvatar.textContent);
    btnAvatar.textContent = AVATARES[(atual + 1) % AVATARES.length];
    gravarLocal('jj-avatar', btnAvatar.textContent);
  });

  campoTexto.addEventListener('input', () => {
    conta.textContent = `${campoTexto.value.length}/280`;
  });

  /* ----- lista ----- */
  async function carregar() {
    try {
      const r = await fetch(`${caminho}.json?orderBy="$key"&limitToLast=60`, { cache: 'no-store' });
      if (!r.ok) throw new Error(r.status);
      const dados = (await r.json()) || {};
      desenhar(Object.values(dados).filter((c) => c && c.texto));
    } catch (e) {
      if (!lista.dataset.ok) {
        lista.innerHTML = '<p class="coment-vazio">😵 Não consegui carregar os comentários agora. Tenta de novo daqui a pouco.</p>';
      }
    }
  }

  function desenhar(itens) {
    lista.dataset.ok = '1';
    if (itens.length === 0) {
      lista.innerHTML = '<p class="coment-vazio">Ninguém comentou ainda. Seja o primeiro! 🥇</p>';
      return;
    }
    itens.sort((a, b) => (b.quando || 0) - (a.quando || 0));
    lista.innerHTML = `
      <p class="coment-total">💬 ${itens.length} comentário${itens.length > 1 ? 's' : ''}</p>
      ${itens
        .map(
          (c) => `
        <article class="coment-item${c.jojo ? ' do-jojo' : ''}">
          <span class="coment-carinha">${esc(AVATARES.includes(c.avatar) ? c.avatar : '😎')}</span>
          <div>
            <p class="coment-cabeca"><strong>${esc(c.nome || 'Anônimo')}</strong>
              <span>${c.quando ? tempoAtras(c.quando) : ''}</span></p>
            <p class="coment-corpo">${esc(c.texto)}</p>
          </div>
        </article>`
        )
        .join('')}`;
  }

  /* ----- enviar ----- */
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const nome = campoNome.value.trim().slice(0, 20);
    const texto = campoTexto.value.trim().slice(0, 280);
    if (nome.length < 2) return avisar('Escreve um apelido com pelo menos 2 letras. ✏️', 'erro');
    if (texto.length < 2) return avisar('Escreve alguma coisa no comentário. ✏️', 'erro');
    const problema = problemaNoTexto(nome + ' ' + texto);
    if (problema) return avisar(problema, 'erro');

    const ultimo = lerLocal('jj-ultimo-coment', 0);
    const espera = Math.ceil((ultimo + 30000 - Date.now()) / 1000);
    if (espera > 0) return avisar(`Calma! Espera ${espera} segundos para comentar de novo. ⏱️`, 'erro');

    gravarLocal('jj-nome', nome);
    btnEnviar.disabled = true;
    avisar('Enviando… 🚀');
    try {
      const r = await fetch(`${caminho}.json`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome, texto, avatar: btnAvatar.textContent, quando: { '.sv': 'timestamp' } }),
      });
      if (!r.ok) throw new Error(r.status);
      gravarLocal('jj-ultimo-coment', Date.now());
      campoTexto.value = '';
      conta.textContent = '0/280';
      avisar('Comentário enviado! Valeu! 🎉', 'ok');
      carregar();
    } catch (e) {
      avisar('😵 Não deu para enviar. Confere a internet e tenta de novo.', 'erro');
    } finally {
      btnEnviar.disabled = false;
    }
  });

  /* ----- curtidas ----- */
  const btnCurtir = document.getElementById('btn-curtir');
  const totalCurtir = document.getElementById('curtir-total');
  const curtidos = lerLocal('jj-curtidos', {});
  const caminhoCurtidas = `${COMUNIDADE}/curtidas/${slug}`;

  function pintarCurtir() {
    const sim = !!curtidos[slug];
    btnCurtir.classList.toggle('curtido', sim);
    btnCurtir.setAttribute('aria-pressed', sim);
    btnCurtir.querySelector('.coracao').textContent = sim ? '❤️' : '🤍';
    document.getElementById('curtir-texto').textContent = sim ? 'Curtido!' : 'Curtir';
  }

  async function contarCurtidas() {
    try {
      const r = await fetch(`${caminhoCurtidas}.json?shallow=true`, { cache: 'no-store' });
      const dados = (await r.json()) || {};
      const n = Object.keys(dados).length;
      totalCurtir.textContent = n ? `${n} pessoa${n > 1 ? 's' : ''} curti${n > 1 ? 'ram' : 'u'}` : 'Seja o primeiro a curtir!';
    } catch (e) {}
  }

  btnCurtir.addEventListener('click', async () => {
    const meu = curtidos[slug];
    btnCurtir.disabled = true;
    try {
      if (meu) {
        await fetch(`${caminhoCurtidas}/${meu}.json`, { method: 'DELETE' });
        delete curtidos[slug];
      } else {
        const r = await fetch(`${caminhoCurtidas}.json`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ '.sv': 'timestamp' }),
        });
        const { name } = await r.json();
        curtidos[slug] = name;
        btnCurtir.classList.add('pulo');
        setTimeout(() => btnCurtir.classList.remove('pulo'), 500);
      }
      gravarLocal('jj-curtidos', curtidos);
      pintarCurtir();
      contarCurtidas();
    } catch (e) {
    } finally {
      btnCurtir.disabled = false;
    }
  });

  pintarCurtir();
  contarCurtidas();
  carregar();
  setInterval(() => {
    if (!document.hidden) carregar();
  }, 20000);
}
