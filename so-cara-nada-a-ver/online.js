/* Só cara nada a ver: quantas pessoas estão jogando agora.
   Cada aparelho com o jogo aberto marca presença no banco Firebase dos jogos do site
   (salas/so-cara-nada-online/<id> = hora do banco) a cada 20 segundos e sai quando fecha.
   Conta quem marcou presença no último minuto.
   Só marca depois do primeiro toque: a Vercel abre o site com robôs a cada publicação e eles contavam.
   Uma vez por minuto guarda também a última visita (salas/so-cara-nada-visitas/<id> = hora), que não
   some quando a pessoa sai: é dela que o ADM vê quem entrou antes. */
(() => {
const LUGAR = (window.CARAS_BANCO || 'https://conversa-com-a-familia-default-rtdb.firebaseio.com') + '/salas/so-cara-nada-online';
// o mesmo id sempre neste aparelho: os perfis (perfis.js) usam ele para saber quem está jogando
let id = Math.random().toString(36).slice(2, 12);
try { const v = localStorage.getItem('caras-id'); if (/^[a-z0-9]{6,12}$/.test(v)) id = v; else localStorage.setItem('caras-id', id); } catch (e) {}
let gente = {}, diferenca = 0, fonte = null, vez = null;

const css = document.createElement('style');
css.textContent = `#online{position:absolute;z-index:4;left:70px;top:calc(max(12px,env(safe-area-inset-top,0px)) + 69px);display:flex;align-items:center;gap:7px;min-height:36px;padding:0 13px;border-radius:15px;background:#fff;color:var(--tinta);font:400 16px/1 "Lilita One",Impact,sans-serif;box-shadow:0 3px 0 #b9c9df,var(--sombra);pointer-events:none}
#online i{width:11px;height:11px;border-radius:50%;background:#19b86b;box-shadow:0 0 0 3px #19b86b40;animation:pisca 1.6s ease-in-out infinite}@keyframes pisca{50%{opacity:.35}}
body.pre #online,body:has(#pil:not([hidden])) #online{display:none}
@media(max-height:560px){body:not(.menu) #online{display:none}}
@media(max-width:480px){body.menu #inicio{padding-top:max(9vh,76px)}}
body.menu #online{z-index:9;top:calc(max(12px,env(safe-area-inset-top,0px)) + 7px)}`;
document.head.append(css);
const chip = document.createElement('div'); chip.id = 'online'; chip.hidden = true; chip.setAttribute('role', 'status');
chip.innerHTML = '<i></i><span></span>';
document.body.append(chip);

const jogando = () => { const agora = Date.now() + diferenca; return new Set([id, ...Object.keys(gente).filter(k => typeof gente[k] === 'number' && agora - gente[k] < 60000)]); };
window.carasOnline = { id, jogando, agora: () => Date.now() + diferenca };
let visita = -1e9, mexeu = false;
function conta() {
  const n = jogando().size;
  chip.querySelector('span').textContent = n === 1 ? '1 pessoa jogando' : n + ' pessoas jogando';
  chip.hidden = false;
}
async function marca() {
  if (!mexeu) return conta();
  if (performance.now() - visita > 55000) {
    visita = performance.now();
    fetch(LUGAR.replace(/online$/, 'visitas') + '/' + id + '.json', { method: 'PUT', body: JSON.stringify({ '.sv': 'timestamp' }) }).catch(() => {});
  }
  try {
    const r = await fetch(LUGAR + '/' + id + '.json', { method: 'PUT', body: JSON.stringify({ '.sv': 'timestamp' }) });
    const t = await r.json();
    if (typeof t === 'number') { diferenca = t - Date.now(); gente[id] = t; }
  } catch (e) {}
  conta();
}
function escuta() {
  if (fonte) fonte.close();
  fonte = new EventSource(LUGAR + '.json');
  const chega = (tipo, txt) => {
    let m; try { m = JSON.parse(txt); } catch (e) { return; }
    const p = m.path.split('/').filter(Boolean);
    if (!p.length) { if (tipo === 'put') gente = m.data && typeof m.data === 'object' ? m.data : {}; else Object.assign(gente, m.data || {}); }
    else if (m.data === null) delete gente[p[0]]; else gente[p[0]] = m.data;
    conta();
  };
  fonte.addEventListener('put', e => chega('put', e.data));
  fonte.addEventListener('patch', e => chega('patch', e.data));
}
function sai() { fetch(LUGAR + '/' + id + '.json', { method: 'DELETE', keepalive: true }).catch(() => {}); }
function liga() { if (vez) return; marca(); escuta(); vez = setInterval(marca, 20000); }
function desliga() { clearInterval(vez); vez = null; if (fonte) fonte.close(); fonte = null; if (mexeu) sai(); }

// quem fica muito tempo sem marcar some sozinho da conta; o primeiro a ver apaga do banco
setInterval(() => {
  const agora = Date.now() + diferenca;
  for (const [k, t] of Object.entries(gente)) if (k !== id && typeof t === 'number' && agora - t > 180000) fetch(LUGAR + '/' + k + '.json', { method: 'DELETE' }).catch(() => {});
  conta();
}, 30000);

addEventListener('pagehide', desliga);
addEventListener('pageshow', liga);
document.addEventListener('visibilitychange', () => document.hidden ? desliga() : liga());
// toque, clique ou tecla de verdade (isTrusted) mostra que tem alguém aí
const chegou = e => {
  if (!e.isTrusted || mexeu) return;
  mexeu = true; for (const t of ['pointerdown', 'keydown']) removeEventListener(t, chegou, true);
  if (vez) marca();
};
for (const t of ['pointerdown', 'keydown']) addEventListener(t, chegou, true);
liga();
})();
