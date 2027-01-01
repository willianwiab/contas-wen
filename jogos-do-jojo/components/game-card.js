/* ============================================================
   Componente: GameCard
   Gera o HTML do cartão de um jogo. Usado na página inicial
   (destaques) e na página de jogos (lista completa).
   ============================================================ */

/**
 * Cria o HTML de um cartão de jogo.
 * @param {object} jogo - um item do array "jogos" do games.json
 * @returns {string} HTML do cartão
 */
function criarCartaoJogo(jogo) {
  const paginaJogo = `${ROOT}pages/jogo.html?id=${encodeURIComponent(jogo.slug)}`;
  const jogar = linkParaJogar(jogo.url);

  return `
    <article class="game-card reveal">
      <a class="thumb" href="${paginaJogo}" ${jogo.teaser ? `data-teaser="${ROOT}assets/teasers/${esc(jogo.teaser)}.mp4"` : ''} aria-label="Ver detalhes de ${esc(jogo.nome)}">
        <img src="${jogo.teaser ? `${ROOT}assets/teasers/${esc(jogo.teaser)}.jpg` : imagemOuPlaceholder(jogo.imagem)}" alt="Capa do jogo ${esc(jogo.nome)}" loading="lazy" />
        <span class="status-badge ${classeStatus(jogo.status)}">${esc(jogo.status)}</span>
      </a>
      <div class="card-body">
        <h3>${esc(jogo.nome)}</h3>
        <div class="card-meta">
          <span class="tag">${esc(jogo.categoria)}</span>
          <span class="tag ciano">${esc(jogo.plataforma)}</span>
          <span class="tag rosa">${esc(String(jogo.ano))}</span>
        </div>
        <p class="card-desc">${esc(jogo.descricao)}</p>
        <div class="card-stats">
          <span>🎯 Dificuldade: <b>${esc(jogo.dificuldade)}</b></span>
          <span>🗺️ Fases: <b>${jogo.fases ? esc(String(jogo.fases)) : '—'}</b></span>
          <span>🏆 Recorde: <b>${esc(jogo.recorde || '—')}</b></span>
          <span class="full">⭐ Pontuação: <b>${esc(jogo.pontuacao || '—')}</b></span>
        </div>
        <div class="card-actions">
          <a class="btn btn-primary btn-sm" href="${jogar ? jogar.href : paginaJogo}"
             ${jogar && jogar.externo ? 'target="_blank" rel="noopener"' : ''}>▶ Jogar</a>
          <a class="btn btn-ghost btn-sm" href="${paginaJogo}">Detalhes</a>
        </div>
      </div>
    </article>
  `;
}

/* ============================================================
   Capa animada (teaser de 10 segundos, sem som)
   - Computador: toca ao passar o mouse no cartão.
   - Celular (sem mouse): toca quando a capa está inteira na tela.
   O vídeo só é baixado na hora de tocar, então a página continua leve.
   ============================================================ */
(function capaAnimada() {
  const semMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let atual = null; // capa que está tocando agora

  function tocar(capa) {
    if (!capa || capa === atual) return;
    parar();
    atual = capa;
    const video = document.createElement('video');
    video.className = 'teaser';
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.setAttribute('aria-hidden', 'true');
    video.addEventListener('playing', () => video.classList.add('tocando'), { once: true });
    video.src = capa.dataset.teaser;
    capa.querySelector('img').after(video);
    video.play().catch(() => {});
  }

  function parar() {
    if (!atual) return;
    const video = atual.querySelector('video.teaser');
    if (video) {
      video.pause();
      video.removeAttribute('src');
      video.load();
      video.remove();
    }
    atual = null;
  }

  const capaDe = (alvo) => {
    const cartao = alvo.closest && alvo.closest('.game-card');
    return cartao && cartao.querySelector('.thumb[data-teaser]');
  };

  if (matchMedia('(hover: hover)').matches) {
    document.addEventListener('mouseover', (e) => {
      const capa = capaDe(e.target);
      if (capa) tocar(capa);
      else parar();
    });
    document.documentElement.addEventListener('mouseleave', parar);
    return;
  }

  if (semMovimento || !('IntersectionObserver' in window)) return;
  const olho = new IntersectionObserver(
    (entradas) => entradas.forEach((e) => {
      if (e.isIntersecting) tocar(e.target);
      else if (e.target === atual) parar();
    }),
    { threshold: 0.95 }
  );
  // Os cartões são redesenhados pela busca e pelos filtros: observa os novos.
  const observar = () => document.querySelectorAll('.thumb[data-teaser]:not([data-olho])').forEach((c) => {
    c.dataset.olho = '1';
    olho.observe(c);
  });
  new MutationObserver(observar).observe(document.documentElement, { childList: true, subtree: true });
  observar();
})();
