/* Só cara nada a ver: perfis de quem joga e ranking de estouros.
   Sem senha, sem e-mail e sem texto livre: o apelido é montado com palavras prontas e o banco
   guarda só os números delas, então nada escrito por outra pessoa aparece na tela.
   Banco: salas/so-cara-nada-perfis/<id> = {a, b, c, n, t} (palavra 1, palavra 2, bicho, estouros, hora).
   O id fica neste aparelho e é o mesmo do contador (online.js), para mostrar quem está jogando. */
(() => {
const LUGAR = (window.CARAS_BANCO || 'https://conversa-com-a-familia-default-rtdb.firebaseio.com') + '/salas/so-cara-nada-perfis';
// só acrescente no fim: os perfis guardam a posição da palavra. Os jeitos servem para "a" e para "o"
const NOMES = ['Vaca', 'Tubarão', 'Gato', 'Robô', 'Chef', 'Cachorro', 'Pizza', 'Balão', 'Foguete', 'Cogumelo', 'Picolé', 'Batata', 'Pipoca', 'Dragão', 'Dino', 'Pinguim', 'Abacaxi', 'Cometa', 'Panqueca', 'Trovão'];
const JEITOS = ['Turbo', 'Gigante', 'Veloz', 'Feliz', 'Radical', 'das Nuvens', 'Espacial', 'Invisível', 'Elegante', 'Dançante', 'Valente', 'Legal', 'Genial', 'do Futuro', 'de Chapéu', 'Ninja', 'Mega', 'do Barulho', 'da Lua', 'Brilhante'];
const BICHOS = ['🐸', '🐼', '🦊', '🐵', '🐷', '🐙', '🦄', '🐔', '🐢', '🦁', '🐧', '🐝'];
const $ = i => document.getElementById(i), sorte = n => Math.random() * n | 0;
const inteiro = (v, max) => Number.isInteger(v) && v >= 0 && v < max;
const vale = p => p && inteiro(p.a, NOMES.length) && inteiro(p.b, JEITOS.length) && inteiro(p.c, BICHOS.length) && inteiro(p.n, 1e7);
const apelido = p => NOMES[p.a] + ' ' + JEITOS[p.b];

let eu = null, estouros = 0, lista = {}, rascunho = null, espera = null, vez = null;
try { const v = JSON.parse(localStorage.getItem('caras-perfil')); if (vale(v)) eu = v; estouros = Math.max(0, +localStorage.getItem('caras-estouros') | 0); } catch (e) {}
const guarda = () => { try { if (eu) localStorage.setItem('caras-perfil', JSON.stringify(eu)); else localStorage.removeItem('caras-perfil'); localStorage.setItem('caras-estouros', estouros); } catch (e) {} };
const meuId = () => window.carasOnline.id;

async function banco(metodo, caminho, dado, sempre) {
  const r = await fetch(LUGAR + caminho + '.json', { method: metodo, body: dado === undefined ? undefined : JSON.stringify(dado), keepalive: !!sempre });
  if (!r.ok) throw new Error('banco ' + r.status);
  return r.json();
}
function manda(sempre) {
  clearTimeout(espera); espera = null;
  if (!eu) return Promise.resolve();
  eu.n = Math.min(estouros, 1e7 - 1); guarda();
  return banco('PUT', '/' + meuId(), { a: eu.a, b: eu.b, c: eu.c, n: eu.n, t: { '.sv': 'timestamp' } }, sempre);
}
// o jogo avisa cada balão que esta pessoa estoura; vai para o banco de pouco em pouco
addEventListener('estourei', () => { estouros++; guarda(); if (eu && !espera) espera = setTimeout(() => manda().catch(() => {}), 4000); });
addEventListener('pagehide', () => { if (espera) manda(true).catch(() => {}); });

const css = document.createElement('style');
css.textContent = `#bpf{position:absolute;z-index:4;left:12px;top:calc(max(12px,env(safe-area-inset-top,0px)) + 62px);width:50px;height:50px;border-radius:17px;background:#fff;font-size:27px;line-height:1;box-shadow:0 4px 0 #b9c8de,var(--sombra)}
body.menu #bpf{z-index:9;top:max(12px,env(safe-area-inset-top,0px))}body.pre #bpf{display:none}
#perfis{z-index:10}#perfis .rola{overflow-y:auto;display:grid;gap:10px;padding:2px 2px 8px;align-content:start}#perfis p{margin:0;font:800 14px/1.35 Nunito,system-ui,sans-serif;color:#5a6d90;text-align:center}
#perfis .cartao{display:grid;gap:10px;justify-items:center;background:#fff0bd;border-radius:24px;padding:14px}#perfis .cartao .g{font-size:52px;line-height:1}#perfis .cartao .a{font:400 27px/1.1 "Lilita One",Impact,sans-serif;text-align:center}
#perfis .linha{display:flex;gap:8px;width:100%}#perfis .linha button{flex:1;min-height:48px;border-radius:17px;background:#fff;font-size:17px;padding:4px 8px}#perfis .linha .sim{background:#19b86b;color:#fff}
#bichop{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;width:100%}#bichop button{min-height:46px;font-size:27px;border-radius:15px;background:#ffffff90}#bichop [aria-pressed=true]{background:#fff;box-shadow:inset 0 0 0 4px var(--sol)}
#rank{list-style:none;margin:0;padding:0;display:grid;gap:6px}#rank li{display:flex;align-items:center;gap:9px;background:var(--suave);border-radius:17px;padding:8px 13px;font:400 18px/1.15 "Lilita One",Impact,sans-serif}#rank li.eu{background:#fff0bd}#rank .p{min-width:28px;text-align:center;color:#5a6d90}#rank .e{font-size:27px;line-height:1;position:relative}#rank .on::after{content:'';position:absolute;right:-3px;bottom:-2px;width:11px;height:11px;border-radius:50%;background:#19b86b;border:2px solid #fff}#rank .n{flex:1}#rank .q{white-space:nowrap;color:#5a6d90}
#perfis h3{font-size:20px;margin-top:4px}`;
document.head.append(css);

const bt = document.createElement('button'); bt.id = 'bpf'; bt.setAttribute('aria-label', 'Perfis e ranking'); bt.setAttribute('aria-expanded', false); document.body.append(bt);
const tela = document.createElement('section'); tela.id = 'perfis'; tela.className = 'folha'; tela.hidden = true; tela.setAttribute('aria-label', 'Perfis');
tela.innerHTML = '<header><h2>Perfis</h2><button class="ok" id="okpf">Pronto</button></header><div class="rola"><div class="cartao" id="meupf"></div><p id="avisopf" role="status"></p><h3>🏆 Quem mais estourou</h3><ul id="rank"></ul></div>';
document.body.append(tela);

const botao = (txt, faz, classe) => { const b = document.createElement('button'); b.textContent = txt; b.onclick = faz; if (classe) b.className = classe; return b; };
const div = (classe, txt) => { const d = document.createElement('div'); d.className = classe; if (txt !== undefined) d.textContent = txt; return d; };
const aviso = t => { $('avisopf').textContent = t; };

function meu() {
  const c = $('meupf'); c.textContent = ''; bt.textContent = eu ? BICHOS[eu.c] : '🏆';
  const p = rascunho || eu;
  if (!p) {
    c.append(div('a', 'Crie o seu perfil!'), Object.assign(document.createElement('p'), { textContent: 'O apelido é sorteado e não tem senha. Todo mundo que joga pode ver.' }));
    const l = div('linha'); l.append(botao('Criar perfil', () => { rascunho = { a: sorte(NOMES.length), b: sorte(JEITOS.length), c: sorte(BICHOS.length), n: 0 }; meu(); }, 'sim')); c.append(l); return;
  }
  c.append(div('g', BICHOS[p.c]), div('a', apelido(p)));
  const l = div('linha');
  if (rascunho) {
    const b = div(''); b.id = 'bichop';
    BICHOS.forEach((x, i) => { const k = botao(x, () => { rascunho.c = i; meu(); }); k.setAttribute('aria-pressed', i === p.c); b.append(k); });
    c.append(b);
    l.append(botao('🎲 Outro apelido', () => { rascunho.a = sorte(NOMES.length); rascunho.b = sorte(JEITOS.length); meu(); }), botao('Salvar', salva, 'sim'));
  } else {
    c.append(Object.assign(document.createElement('p'), { textContent: conta(estouros) }));
    l.append(botao('Mudar', () => { rascunho = { ...eu }; meu(); }), botao('Apagar perfil', apaga));
  }
  c.append(l);
}
const conta = n => n === 1 ? '1 estouro' : n.toLocaleString('pt-BR') + ' estouros';
async function salva() {
  const antes = eu; eu = { ...rascunho, n: estouros }; rascunho = null; meu(); aviso('Salvando...');
  try { await manda(); aviso(''); } catch (e) { eu = antes; guarda(); meu(); aviso('Não consegui salvar. Veja a internet e tente de novo!'); return; }
  busca();
}
let certeza = 0;
async function apaga(e) {
  if (Date.now() - certeza > 5000) { certeza = Date.now(); e.target.textContent = 'Apagar mesmo?'; return; }
  certeza = 0; clearTimeout(espera); espera = null;
  try { await banco('DELETE', '/' + meuId()); } catch (x) { aviso('Não consegui apagar. Tente de novo!'); return; }
  eu = null; estouros = 0; guarda(); meu(); aviso('Perfil apagado.'); busca();
}
function ranking() {
  const r = $('rank'), on = window.carasOnline.jogando(), id = meuId(); r.textContent = '';
  const l = Object.entries(lista).filter(([, p]) => vale(p)).sort((x, y) => y[1].n - x[1].n);
  l.forEach(([k, p], i) => {
    if (i >= 50 && k !== id) return;
    const li = document.createElement('li'); if (k === id) li.className = 'eu';
    const e = div('e' + (on.has(k) ? ' on' : ''), BICHOS[p.c]); if (on.has(k)) e.title = 'Jogando agora';
    li.append(div('p', ['🥇', '🥈', '🥉'][i] || i + 1), e, div('n', apelido(p) + (k === id ? ' (você)' : '')), div('q', '💥 ' + p.n.toLocaleString('pt-BR'))); r.append(li);
  });
  if (!l.length) r.append(Object.assign(document.createElement('p'), { textContent: 'Ninguém ainda. Seja o primeiro!' }));
}
async function busca() {
  try { if (espera) await manda(); const v = await banco('GET', ''); lista = v && typeof v === 'object' ? v : {}; ranking(); }
  catch (e) { aviso('Não consegui ver os perfis. Veja a internet!'); }
}
function abre() {
  document.querySelectorAll('.folha:not([hidden]) .ok').forEach(b => b.click());
  rascunho = null; aviso(''); meu(); tela.hidden = false; $('pe').hidden = true; bt.setAttribute('aria-expanded', true); busca(); clearInterval(vez); vez = setInterval(busca, 15000);
}
function fecha() { if (tela.hidden) return; tela.hidden = true; $('pe').hidden = false; bt.setAttribute('aria-expanded', false); clearInterval(vez); }
bt.onclick = () => tela.hidden ? abre() : fecha(); $('okpf').onclick = fecha;
// os outros botões do jogo fecham os perfis antes de abrir a janela deles
document.addEventListener('click', e => { if (e.target.closest('#topo button,#pil,#bpp,#recado,#jogar,#juntos')) fecha(); }, true);
meu();
})();
