/* Só cara nada a ver: combo de estouros, níveis e conquistas. Tudo fica só neste aparelho
   (o nível sai do número de estouros, que perfis.js guarda e manda para o ranking). */
(() => {
const NIVEIS = [0, 10, 50, 150, 400, 1000, 2500, 6000, 15000, 40000];
const nivel = n => { let i = 0; while (i + 1 < NIVEIS.length && n >= NIVEIS[i + 1]) i++; return i + 1; };
const LISTA = [
  ['primeiro', '🎈', 'Primeiro PUM', 'Estoure 1 balão', d => d.n, 1],
  ['cem', '💥', 'Mão rápida', 'Estoure 100 balões', d => d.n, 100],
  ['mil', '🌋', 'Furacão', 'Estoure 1.000 balões', d => d.n, 1000],
  ['combo5', '⚡', 'Combo x5', 'Estoure 5 seguidos bem rápido', d => d.combo, 5],
  ['combo10', '🔥', 'Combo x10', 'Estoure 10 seguidos bem rápido', d => d.combo, 10],
  ['comidas', '🍕', 'Chef maluco', 'Jogue todas as comidas', d => d.comidas.length, 15],
  ['fundos', '🌈', 'Viajante', 'Visite todos os fundos', d => d.fundos.length, 9],
  ['desafio', '⏱️', 'Relâmpago', 'Estoure 20 no desafio de 30 segundos', d => d.desafio, 20],
  ['coisas', '🔨', 'Caixa de ferramentas', 'Use todas as coisas', d => d.coisas.length, 5]
];
const $ = i => document.getElementById(i);
const d = { n: 0, combo: 0, desafio: 0, comidas: [], fundos: [], coisas: [], tem: [] };
try {
  const v = JSON.parse(localStorage.getItem('caras-conquistas')) || {};
  d.combo = Math.max(0, v.combo | 0); d.desafio = Math.max(0, v.desafio | 0);
  for (const k of ['comidas', 'fundos', 'coisas', 'tem']) if (Array.isArray(v[k])) d[k] = [...new Set(v[k].filter(x => typeof x === 'string'))];
} catch (e) {}
const estouros = () => { try { return Math.max(0, +localStorage.getItem('caras-estouros') | 0); } catch (e) { return d.n; } };
d.n = estouros();

const css = document.createElement('style');
css.textContent = `#combo{position:absolute;z-index:5;left:50%;top:38%;pointer-events:none;font:400 clamp(38px,11vw,68px)/1 "Lilita One",Impact,sans-serif;color:#ffc928;-webkit-text-stroke:9px #14284f;paint-order:stroke fill;transform:translate(-50%,-50%) rotate(-5deg);white-space:nowrap}#combo.vai{animation:combo 1.1s cubic-bezier(.2,1.5,.4,1) forwards}@keyframes combo{0%{scale:.3;opacity:0}18%{scale:1.12;opacity:1}30%,75%{scale:1;opacity:1}100%{scale:1;opacity:0}}
#ganhou{position:absolute;z-index:11;left:50%;top:calc(max(12px,env(safe-area-inset-top,0px)) + 126px);transform:translateX(-50%);display:flex;align-items:center;gap:11px;width:max-content;max-width:90vw;padding:10px 18px 10px 13px;border-radius:21px;background:var(--sol);color:var(--tinta);box-shadow:0 5px 0 #cf9300,var(--sombra);font:800 14px/1.25 Nunito,system-ui,sans-serif;pointer-events:none;animation:sobe .35s cubic-bezier(.2,1.4,.5,1)}#ganhou i{font:normal 34px/1 system-ui}#ganhou b{display:block;font:400 20px/1.1 "Lilita One",Impact,sans-serif}
#nivelpf{width:100%;display:grid;gap:5px;font:400 17px/1.1 "Lilita One",Impact,sans-serif;text-align:center}#nivelpf small{font:800 13px Nunito,system-ui,sans-serif;color:#5a6d90}.barrap{height:14px;border-radius:8px;background:#0a1c4422;overflow:hidden}.barrap i{display:block;height:100%;border-radius:8px;background:#19b86b}
#medalhas{display:grid;grid-template-columns:repeat(auto-fill,minmax(145px,1fr));gap:7px}#medalhas div{display:grid;grid-template-columns:auto 1fr;gap:1px 9px;align-items:center;background:var(--suave);border-radius:18px;padding:9px 11px;font:800 12px/1.2 Nunito,system-ui,sans-serif;color:#5a6d90}#medalhas i{grid-row:1/3;font:normal 29px/1 system-ui;filter:grayscale(1);opacity:.4}#medalhas b{font:400 16px/1.1 "Lilita One",Impact,sans-serif;color:var(--tinta)}#medalhas .tem{background:#dcf7e8}#medalhas .tem i{filter:none;opacity:1}
@media(max-height:560px){#ganhou{top:12px}#combo{top:46%}}`;
document.head.append(css);
const cb = document.createElement('div'); cb.id = 'combo'; cb.setAttribute('aria-hidden', true); document.body.append(cb);

// um aviso de cada vez
const fila = []; let mostrando = false;
function avisa(...a) { fila.push(a); proximo(); }
function proximo() {
  if (mostrando || !fila.length) return; mostrando = true;
  const [ic, tit, txt] = fila.shift(), g = document.createElement('div'), i = document.createElement('i'), t = document.createElement('span'), b = document.createElement('b');
  g.id = 'ganhou'; g.setAttribute('role', 'status'); i.textContent = ic; b.textContent = tit; t.append(b, txt); g.append(i, t); document.body.append(g);
  setTimeout(() => { g.remove(); mostrando = false; proximo(); }, 2800);
}
function confere(quieto) {
  for (const [id, ic, nome, , quanto, alvo] of LISTA) if (!d.tem.includes(id) && quanto(d) >= alvo) { d.tem.push(id); if (!quieto) avisa(ic, nome, 'Conquista nova!'); }
  try { localStorage.setItem('caras-conquistas', JSON.stringify({ combo: d.combo, desafio: d.desafio, comidas: d.comidas, fundos: d.fundos, coisas: d.coisas, tem: d.tem })); } catch (e) {}
  medalhas();
}
let some = null, seguidos = 0, ultimo = -1e9;
addEventListener('estourei', e => {
  const t = performance.now(), antes = nivel(d.n); d.n += e.detail || 1;
  if (!e.detail) seguidos = t - ultimo < 1300 ? seguidos + 1 : 1; ultimo = t; d.combo = Math.max(d.combo, seguidos);
  if (!e.detail && seguidos >= 3) { cb.textContent = 'Combo x' + seguidos + '!'; cb.classList.remove('vai'); void cb.offsetWidth; cb.classList.add('vai'); clearTimeout(some); some = setTimeout(() => { cb.textContent = ''; }, 1150); }
  if (nivel(d.n) > antes) avisa('⭐', 'Nível ' + nivel(d.n) + '!', 'Você subiu de nível!'), window.carasConfete?.();
  confere();
});
addEventListener('desafio', e => { d.desafio = Math.max(d.desafio, e.detail); confere(); });
const junta = (k, v) => { if (v !== undefined && !d[k].includes(v)) { d[k].push(v); confere(); } };
document.addEventListener('click', e => {
  const c = e.target.closest('#menu [data-c]'), f = e.target.closest('#cenas [data-i]'), g = e.target.closest('#coisas [data-f]');
  if (c) junta('comidas', c.dataset.c); if (f) junta('fundos', f.dataset.i); if (g && g.dataset.f !== 'mao') junta('coisas', g.dataset.f);
});

function medalhas() {
  const m = $('medalhas'); if (!m) return; m.textContent = '';
  $('titmed').textContent = '🏅 Conquistas: ' + LISTA.filter(l => d.tem.includes(l[0])).length + ' de ' + LISTA.length;
  for (const [id, ic, nome, como, quanto, alvo] of LISTA) {
    const tem = d.tem.includes(id), x = document.createElement('div'), i = document.createElement('i'), b = document.createElement('b'), s = document.createElement('span');
    if (tem) x.className = 'tem'; i.textContent = ic; b.textContent = nome; s.textContent = como + (tem ? ' ✓' : alvo > 1 ? ' (' + Math.min(alvo, quanto(d)) + '/' + alvo.toLocaleString('pt-BR') + ')' : ''); x.append(i, b, s); m.append(x);
  }
}
// perfis.js chama para desenhar o nível no cartão
function cartao() {
  const n = d.n = estouros(), k = nivel(n), a = NIVEIS[k - 1], z = NIVEIS[k], x = document.createElement('div'); x.id = 'nivelpf';
  const b = document.createElement('div'), i = document.createElement('i'), s = document.createElement('small'); b.className = 'barrap'; i.style.width = (z ? Math.max(4, (n - a) / (z - a) * 100) : 100) + '%'; b.append(i);
  s.textContent = z ? 'Faltam ' + (z - n).toLocaleString('pt-BR') + ' para o nível ' + (k + 1) : 'Nível máximo!'; x.append('⭐ Nível ' + k, b, s); return x;
}
window.carasNivel = { avisa, nivel, cartao, medalhas };
confere(true);
})();
