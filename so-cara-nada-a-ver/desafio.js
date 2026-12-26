/* Só cara nada a ver: Desafio de 30 segundos (estoure o máximo que der) e confete.
   O recorde fica neste aparelho. Os estouros chegam pelo aviso "estourei" do jogo. */
(() => {
const TEMPO = 30, calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
let recorde = 0, pontos = 0, estado = '', fim = 0, relogio = null;
try { recorde = Math.max(0, +localStorage.getItem('caras-recorde') | 0); } catch (e) {}
const css = document.createElement('style');
css.textContent = `#bde{position:absolute;z-index:4;left:12px;top:calc(max(12px,env(safe-area-inset-top,0px)) + 124px);width:50px;height:50px;border-radius:17px;background:var(--sol);font-size:26px;line-height:1;box-shadow:0 4px 0 #cf9300,var(--sombra)}body.menu #bde,body.pre #bde{display:none}
#placar{position:absolute;z-index:5;left:50%;top:calc(max(12px,env(safe-area-inset-top,0px)) + 62px);transform:translateX(-50%);display:flex;gap:14px;padding:9px 17px;border-radius:19px;background:#fff;color:var(--tinta);box-shadow:0 4px 0 #b9c8de,var(--sombra);font:400 25px/1.1 "Lilita One",Impact,sans-serif;white-space:nowrap;pointer-events:none;font-variant-numeric:tabular-nums}#placar.pressa{background:var(--rosa);color:#fff}
body.desafio #online,body.desafio #pil,body.desafio #ganhou{display:none}
#conta3{position:absolute;z-index:6;left:50%;top:42%;transform:translate(-50%,-50%);pointer-events:none;font:400 clamp(90px,30vw,170px)/1 "Lilita One",Impact,sans-serif;color:#fff;-webkit-text-stroke:14px #14284f;paint-order:stroke fill}
#fimde{position:absolute;z-index:12;inset:0;display:grid;place-items:center;background:#0a1c4488;padding:18px}#fimde>div{display:grid;gap:10px;justify-items:center;width:min(100%,340px);background:#fff;color:var(--tinta);border-radius:30px;padding:22px;text-align:center;box-shadow:var(--sombra);font:800 16px/1.3 Nunito,system-ui,sans-serif}#fimde h2{font:400 28px/1.1 "Lilita One",Impact,sans-serif;margin:0}#fimde .num{font:400 74px/1 "Lilita One",Impact,sans-serif;color:var(--rosa)}#fimde .linha{display:flex;gap:9px;width:100%}#fimde button{flex:1;min-height:52px;border-radius:18px;font-size:18px;background:var(--suave)}#fimde .sim{background:#19b86b;color:#fff}
.confete{position:absolute;z-index:13;top:-20px;width:11px;height:17px;border-radius:3px;pointer-events:none;animation:confete linear forwards}@keyframes confete{to{transform:translate(var(--x),110vh) rotate(var(--r))}}
@media(max-height:560px){#bde{left:70px;top:calc(max(12px,env(safe-area-inset-top,0px)) + 62px)}#placar{top:12px}#fimde>div{padding:12px;gap:5px}#fimde .num{font-size:50px}}`;
document.head.append(css);
const faz = (tag, id, txt) => { const e = document.createElement(tag); if (id) e.id = id; if (txt !== undefined) e.textContent = txt; return e; };

function confete() {
  if (calmo) return;
  for (let i = 0; i < 45; i++) {
    const c = faz('i'); c.className = 'confete'; c.style.cssText = `left:${Math.random() * 100}%;background:${['#ff4d79', '#ffc928', '#19b86b', '#4db5ff', '#a66bff'][i % 5]};--x:${Math.random() * 160 - 80}px;--r:${Math.random() * 1400 - 700}deg;animation-duration:${1.6 + Math.random() * 1.6}s;animation-delay:${Math.random() * .5}s`;
    c.onanimationend = () => c.remove(); document.body.append(c);
  }
}
const bt = faz('button', 'bde', '⏱️'); bt.setAttribute('aria-label', 'Desafio de 30 segundos'); document.body.append(bt);
const placar = faz('div', 'placar'); placar.style.display = 'none'; document.body.append(placar);
const mostra = s => { placar.textContent = ''; placar.append(faz('span', '', '⏱️ ' + s), faz('span', '', '💥 ' + pontos)); placar.classList.toggle('pressa', s <= 5); };

function para() { clearInterval(relogio); relogio = null; estado = ''; placar.style.display = 'none'; document.body.classList.remove('desafio'); document.getElementById('conta3')?.remove(); bt.textContent = '⏱️'; bt.setAttribute('aria-label', 'Desafio de 30 segundos'); }
function comeca() {
  document.querySelectorAll('.folha:not([hidden]) .ok').forEach(b => b.click());
  document.getElementById('fimde')?.remove();
  para(); estado = 'conta'; pontos = 0; document.body.classList.add('desafio'); bt.textContent = '✖️'; bt.setAttribute('aria-label', 'Parar o desafio');
  const n = faz('div', 'conta3', 3); document.body.append(n); const t0 = performance.now(); placar.style.display = ''; mostra(TEMPO);
  relogio = setInterval(() => {
    const t = performance.now();
    if (estado === 'conta') { const f = 3 - Math.floor((t - t0) / 800); if (f > 0) { n.textContent = f; return; } n.textContent = 'JÁ!'; setTimeout(() => n.remove(), 500); estado = 'vale'; fim = t + TEMPO * 1000; return; }
    const s = Math.max(0, Math.ceil((fim - t) / 1000)); mostra(s); if (t >= fim) acaba();
  }, 100);
}
function acaba() {
  para(); const novo = pontos > recorde;
  if (novo) { recorde = pontos; try { localStorage.setItem('caras-recorde', recorde); } catch (e) {} confete(); }
  dispatchEvent(new CustomEvent('desafio', { detail: pontos }));
  const f = faz('div', 'fimde'), d = faz('div'), l = faz('div'); f.setAttribute('role', 'dialog'); f.setAttribute('aria-label', 'Fim do desafio'); l.className = 'linha';
  const num = faz('div', '', pontos); num.className = 'num';
  const a = faz('button', '', 'Fechar'), b = faz('button', '', 'De novo!'); b.className = 'sim'; a.onclick = () => f.remove(); b.onclick = comeca; l.append(a, b);
  const am = faz('button', '', '📣 Desafiar um amigo'); am.style.cssText = 'width:100%;background:var(--sol)';
  am.onclick = async () => {
    const texto = `Estourei ${pontos} ${pontos === 1 ? 'balão' : 'balões'} em 30 segundos no Só cara nada a ver! Você ganha de mim?`, url = 'https://socaranadaaver.vercel.app';
    try { if (navigator.share) await navigator.share({ text: texto, url }); else { await navigator.clipboard.writeText(texto + ' ' + url); am.textContent = 'Copiado! Agora é só colar'; } } catch (e) { if (e.name !== 'AbortError') am.textContent = 'Não deu para compartilhar'; }
  };
  d.append(faz('h2', '', novo ? 'Recorde novo! 🏆' : 'Acabou o tempo!'), num, faz('div', '', (pontos === 1 ? 'balão estourado' : 'balões estourados') + ' em 30 segundos'), faz('div', '', 'Seu recorde: ' + recorde), am, l); f.append(d); document.body.append(f);
  // quem está batucando na tela não fecha sem querer
  a.disabled = b.disabled = am.disabled = true; setTimeout(() => { a.disabled = b.disabled = am.disabled = false; }, 700);
}
addEventListener('estourei', e => { if (estado === 'vale' && !e.detail) { pontos++; // prêmio não conta: o desafio é só na mão
  mostra(Math.max(0, Math.ceil((fim - performance.now()) / 1000))); } });
document.addEventListener('visibilitychange', () => { if (document.hidden && estado) para(); });
bt.onclick = () => estado ? para() : comeca();
window.carasConfete = confete;
})();
