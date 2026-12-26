/* Só cara nada a ver: estrela da sorte, missão do dia e convite para criar perfil.
   Prêmios avisam com o evento "estourei" levando detail = quantos estouros valem. */
(() => {
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches, $ = i => document.getElementById(i);
const jogando = () => !document.hidden && !document.body.classList.contains('menu') && !document.body.classList.contains('pre') && !document.querySelector('.folha:not([hidden]),#fimde');
const css = document.createElement('style');
css.textContent = `#estrela{position:absolute;z-index:5;left:0;top:0;width:84px;height:84px;font-size:58px;line-height:84px;text-align:center;filter:drop-shadow(0 0 14px #ffe14d);animation:voa 7s linear forwards}@keyframes voa{0%{transform:translate(-90px,var(--y))}25%{transform:translate(25vw,calc(var(--y) - 60px)) rotate(20deg)}50%{transform:translate(50vw,var(--y)) rotate(-15deg)}75%{transform:translate(75vw,calc(var(--y) - 60px)) rotate(20deg)}100%{transform:translate(105vw,var(--y))}}
#ganhei{position:absolute;z-index:6;transform:translate(-50%,-50%);pointer-events:none;font:400 46px/1 "Lilita One",Impact,sans-serif;color:#ffc928;-webkit-text-stroke:9px #14284f;paint-order:stroke fill;white-space:nowrap}
#convite{position:absolute;z-index:5;left:50%;bottom:calc(max(12px,env(safe-area-inset-bottom,0px)) + 118px);transform:translateX(-50%);width:min(92vw,370px);display:grid;gap:9px;padding:14px;border-radius:24px;background:#fff;color:var(--tinta);box-shadow:0 5px 0 #b9c8de,var(--sombra);text-align:center;font:800 14px/1.3 Nunito,system-ui,sans-serif}#convite b{font:400 21px/1.1 "Lilita One",Impact,sans-serif}#convite div{display:flex;gap:8px}#convite button{flex:1;min-height:48px;border-radius:16px;background:var(--suave)}#convite .sim{background:#19b86b;color:#fff}
#missao{display:grid;gap:6px;background:#e4f0ff;border-radius:20px;padding:12px 14px;font:800 14px/1.3 Nunito,system-ui,sans-serif;color:#46597d}#missao b{font:400 18px/1.15 "Lilita One",Impact,sans-serif;color:var(--tinta)}
@media(max-height:560px){#convite{bottom:92px;padding:9px;gap:5px}}`;
document.head.append(css);
const faz = (tag, id, txt) => { const e = document.createElement(tag); if (id) e.id = id; if (txt !== undefined) e.textContent = txt; return e; };
const premio = n => dispatchEvent(new CustomEvent('estourei', { detail: n }));

/* ---------- estrela da sorte: passa voando de vez em quando e vale 10 estouros ---------- */
function estrela() {
  if ($('estrela')) return;
  const e = faz('button', 'estrela', '🌟'), y = 130 + Math.random() * Math.max(20, innerHeight * .4 - 60);
  e.setAttribute('aria-label', 'Estrela da sorte'); e.style.setProperty('--y', y + 'px');
  if (calmo) { e.style.left = 20 + Math.random() * (innerWidth - 124) + 'px'; e.style.top = y + 'px'; }
  const some = setTimeout(() => e.remove(), 7000);
  e.addEventListener('pointerdown', v => { v.preventDefault(); pega(v.clientX, v.clientY); });
  e.onclick = () => { const r = e.getBoundingClientRect(); pega(r.x + 42, r.y + 42); };
  function pega(x, yy) {
    if (!e.isConnected) return; clearTimeout(some); e.remove(); premio(10); window.carasConfete?.();
    const g = faz('div', 'ganhei', '+10!'); g.style.left = Math.max(60, Math.min(innerWidth - 60, x)) + 'px'; g.style.top = yy + 'px'; document.body.append(g); setTimeout(() => g.remove(), 1200);
  }
  document.body.append(e);
}
let falta = 25;
// não passa no desafio, para o recorde ser justo
setInterval(() => { if (jogando() && !document.body.classList.contains('desafio') && --falta <= 0) { falta = 40 + Math.random() * 35; estrela(); } }, 1000);

/* ---------- missão do dia: a mesma para todo mundo, muda à meia-noite ---------- */
const MISSOES = [['estouros', 80, 'Estoure 80 balões'], ['combo', 12, 'Faça um combo x12'], ['comidas', 8, 'Jogue 8 comidas'], ['desafio', 25, 'Faça 25 no desafio de 30 segundos'], ['fundos', 5, 'Troque de fundo 5 vezes'], ['estrelas', 2, 'Pegue 2 estrelas da sorte']];
const hoje = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
let m = { dia: 0, q: 0, ok: false }, seguidos = 0, ultimo = -1e9;
try { const v = JSON.parse(localStorage.getItem('caras-missao')); if (v && Number.isInteger(v.dia) && Number.isInteger(v.q)) m = { dia: v.dia, q: Math.max(0, v.q), ok: v.ok === true }; } catch (e) {}
const atual = () => { if (m.dia !== hoje()) m = { dia: hoje(), q: 0, ok: false }; return MISSOES[m.dia % MISSOES.length]; };
function conta(tipo, n, maximo) {
  const [t, alvo, txt] = atual(); if (t !== tipo || m.ok) return;
  m.q = maximo ? Math.max(m.q, n) : m.q + n; const fez = m.q >= alvo; if (fez) m.ok = true;
  try { localStorage.setItem('caras-missao', JSON.stringify(m)); } catch (e) {}
  if (fez) { window.carasNivel.avisa('📅', 'Missão do dia feita!', txt + ': +50 estouros'); window.carasConfete?.(); premio(50); }
}
addEventListener('estourei', e => {
  if (e.detail === 10) return conta('estrelas', 1);
  if (e.detail) return;
  const t = performance.now(); seguidos = t - ultimo < 1300 ? seguidos + 1 : 1; ultimo = t;
  conta('estouros', 1); conta('combo', seguidos, true);
});
addEventListener('desafio', e => conta('desafio', e.detail, true));
document.addEventListener('click', e => { if (e.target.closest('#menu [data-c]')) conta('comidas', 1); if (e.target.closest('#cenas [data-i]')) conta('fundos', 1); });
// perfis.js chama para mostrar a missão na janela
window.carasMissao = () => {
  const c = $('missao'); if (!c) return; const [, alvo, txt] = atual(), q = Math.min(alvo, m.q), b = faz('div'), i = faz('i'); c.textContent = '';
  b.className = 'barrap'; i.style.width = (m.ok ? 100 : q / alvo * 100) + '%'; b.append(i);
  c.append(faz('b', '', '📅 Missão do dia: ' + txt), b, faz('span', '', m.ok ? 'Feita! Amanhã tem outra.' : q + ' de ' + alvo + ' · vale +50 estouros'));
};

/* ---------- convite: depois de 10 estouros, uma vez por visita e no máximo 3 vezes ---------- */
let pums = 0;
function convite() {
  let vezes = 0; try { if (localStorage.getItem('caras-perfil')) return; vezes = +localStorage.getItem('caras-convite') | 0; if (vezes >= 3) return; localStorage.setItem('caras-convite', vezes + 1); } catch (e) { return; }
  const c = faz('section', 'convite'), l = faz('div'), nao = faz('button', '', 'Agora não'), sim = faz('button', '', 'Criar perfil'); c.setAttribute('aria-label', 'Convite para criar perfil'); sim.className = 'sim';
  nao.onclick = () => c.remove(); sim.onclick = () => { c.remove(); $('bpf').click(); };
  l.append(nao, sim); c.append(faz('b', '', '🏆 Entre no ranking!'), faz('span', '', 'Escolha um apelido e um bichinho. Não tem senha.'), l); document.body.append(c); setTimeout(() => c.remove(), 15000);
}
let querConvite = false;
addEventListener('estourei', () => { if (++pums === 10) querConvite = true; });
// espera a pessoa parar de estourar, para não aparecer embaixo do dedo
setInterval(() => { if (querConvite && jogando() && !document.body.classList.contains('desafio') && performance.now() - ultimo > 1500) { querConvite = false; convite(); } }, 500);
document.addEventListener('click', e => { if (e.target.closest('#bpf,#bde,#topo button,#fila button')) $('convite')?.remove(); }, true);
window.carasEstrela = estrela;
})();
