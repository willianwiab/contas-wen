/* Só cara nada a ver: jogar com amigos.
   Um cria a sala e ganha um código de 4 letras; os amigos entram com o código.
   Usa o banco Firebase dos jogos do site (Realtime Database), com fetch e EventSource:
   - salas/so-cara-nada-<CÓDIGO>/estado: balões, fundo e posições (manda quem é o dono)
   - salas/so-cara-nada-<CÓDIGO>/gente/<id>: bicho, dedo, pontos de cada um
   - salas/so-cara-nada-<CÓDIGO>/ev/<chave>: o que alguém fez (estourou, girou, comida...)
   - salas/so-cara-nada-<CÓDIGO>/chat/<chave>: mensagens do chat */
(() => {
const BANCO = window.CARAS_BANCO || 'https://conversa-com-a-familia-default-rtdb.firebaseio.com';
const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const BICHOS = [['🐸','Sapo'],['🐼','Panda'],['🦊','Raposa'],['🐵','Macaco'],['🐷','Porquinho'],['🐙','Polvo'],['🦄','Unicórnio'],['🐔','Galinha'],['🐢','Tartaruga'],['🦁','Leão'],['🐧','Pinguim'],['🐝','Abelha']];
const RAPIDAS = ['Oi! 👋','Hahaha 😂','Estoura esse!','Não estoura o meu!','Joga comida! 🍕','Corrida? 🏁','Boa! 👍','Tchau! 👋'];
const $ = i => document.getElementById(i);
const agora = () => performance.now();

let meuBicho = 0;
try { const v = +localStorage.getItem('caras-bicho'); if (BICHOS[v]) meuBicho = v; else meuBicho = Math.random() * BICHOS.length | 0; } catch (e) {}
const eu = { id: Math.random().toString(36).slice(2, 10), pts: 0 };
const multi = window.multi = { on: false, remoto: false, manda };

let caras = null, codigo = '', nomeSala = '', fonte = null, raiz = {}, primeira = true, dono = false;
const visto = new Set(), vistoChat = new Set(), quando = {}, ultVez = {};
let ultQ = '', ultF = -1, corrida = null, pedido = '';

/* ---------- banco ---------- */
const url = c => BANCO + '/salas/' + nomeSala + c + '.json';
const banco = (metodo, c, dado, extra) => fetch(url(c), Object.assign({ method: metodo, headers: { 'Content-Type': 'application/json' }, body: dado === undefined ? undefined : JSON.stringify(dado) }, extra)).then(r => { if (!r.ok) throw new Error('banco ' + r.status); return r.json(); });
const HORA = { '.sv': 'timestamp' };

function poe(obj, partes, valor) {
  if (!partes.length) return valor;
  const o = obj && typeof obj === 'object' ? obj : {};
  const [k, ...resto] = partes;
  const v = poe(o[k], resto, valor);
  if (v === null || v === undefined) delete o[k]; else o[k] = v;
  return o;
}
function recebe(tipo, txt) {
  let m; try { m = JSON.parse(txt); } catch (e) { return; }
  const partes = m.path.split('/').filter(Boolean);
  if (tipo === 'put') raiz = poe(raiz, partes, m.data) || {};
  else for (const k in m.data || {}) raiz = poe(raiz, partes.concat(k.split('/').filter(Boolean)), m.data[k]) || {};
  const g = raiz.gente || {};
  for (const id in g) if (JSON.stringify(g[id]) !== quando[id + 'j']) { quando[id + 'j'] = JSON.stringify(g[id]); ultVez[id] = agora(); }
  if (primeira) {
    primeira = false;
    for (const k in raiz.ev || {}) visto.add(k);
    for (const k in raiz.chat || {}) vistoChat.add(k);
    if (!dono && !raiz.estado) { erro('Não achei essa sala. Confira o código!'); sai(); return; }
    entrou(); mostraChatTodo(); return;
  }
  for (const k in raiz.ev || {}) if (!visto.has(k)) { visto.add(k); quando[k] = agora(); const e = raiz.ev[k]; if (e && e.q !== eu.id) faz(e); }
  for (const k in raiz.chat || {}) if (!vistoChat.has(k)) { vistoChat.add(k); const c = raiz.chat[k]; if (c) mostraMsg(c, true); }
  lista();
}
function escuta() {
  if (fonte) fonte.close();
  primeira = true; raiz = {};
  fonte = new EventSource(url(''));
  fonte.addEventListener('put', e => recebe('put', e.data));
  fonte.addEventListener('patch', e => recebe('patch', e.data));
  fonte.addEventListener('cancel', () => { erro('A sala fechou.'); sai(); });
  fonte.onerror = () => { if (primeira && !multi.on) { erro('Sem internet? Não consegui entrar.'); sai(); } };
}

/* ---------- entrar e sair ---------- */
function sorteia() { let c = ''; for (let i = 0; i < 4; i++) c += LETRAS[Math.random() * LETRAS.length | 0]; return c; }
async function cria() {
  codigo = sorteia(); nomeSala = 'so-cara-nada-' + codigo; dono = true;
  erro('Criando a sala...');
  try {
    await banco('PUT', '/estado', { h: eu.id, q: caras.quer, f: caras.fundo, p: [] });
    await mandaEu(true);
  } catch (e) { erro('Sem internet? Não consegui criar a sala.'); codigo = ''; return; }
  escuta();
}
async function entra(c) {
  c = (c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (c.length !== 4) { erro('O código tem 4 letras.'); return; }
  codigo = c; nomeSala = 'so-cara-nada-' + c; dono = false;
  erro('Entrando...');
  escuta();
}
function entrou() {
  multi.on = true; eu.pts = 0; erro('');
  mandaEu(true).catch(() => {});
  manda('oi', -1, []);
  try { history.replaceState(null, '', '#sala=' + codigo); } catch (e) {}
  tela(); lista();
  caras.dica('Você está na sala ' + codigo + '! Chame os amigos.', 5000);
}
function sai() {
  if (fonte) fonte.close(); fonte = null;
  if (multi.on && nomeSala) fetch(url('/gente/' + eu.id), { method: 'DELETE', keepalive: true }).catch(() => {});
  multi.on = false; dono = false; codigo = ''; raiz = {}; corrida = null;
  visto.clear(); vistoChat.clear();
  $('placar').hidden = true; $('dedos').textContent = ''; dedos.clear(); $('msgs').textContent = '';
  try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
  tela();
}
addEventListener('pagehide', () => { if (multi.on) fetch(url('/gente/' + eu.id), { method: 'DELETE', keepalive: true }).catch(() => {}); });

/* ---------- o que cada um faz ---------- */
function manda(k, b, a) {
  if (!multi.on) return;
  if (k === 'estoura' && corrida && corrida.fim > agora()) { eu.pts++; mandaEu(true).catch(() => {}); }
  banco('POST', '/ev', { q: eu.id, k, b, a: a || [], t: HORA }).then(r => {
    visto.add(r.name);
    setTimeout(() => banco('DELETE', '/ev/' + r.name).catch(() => {}), 15000);
  }).catch(() => {});
}
function faz(e) {
  const b = e.b >= 0 ? caras.TODOS[e.b] : null, vivo = b && caras.B.includes(b) && b.esp <= 0, a = e.a || [];
  multi.remoto = true;
  try {
    if (e.k === 'estoura' && vivo) caras.estoura(b);
    else if (e.k === 'gira' && vivo) caras.rodopia(b, a[0], a[1]);
    else if (e.k === 'martelo' && vivo) caras.martela(b, b.p.x + (Math.random() - .5));
    else if (e.k === 'joga' && typeof a[0] === 'string') caras.joga(a[0]);
    else if (e.k === 'sacode') caras.sacode(Math.min(20, +a[0] || 10));
    else if (e.k === 'quer' && Array.isArray(a[0])) caras.quer = a[0];
    else if (e.k === 'fundo' && Number.isInteger(a[0])) { if (caras.fundo !== a[0]) caras.muda(a[0]); }
    else if (e.k === 'corrida') comecaCorrida(+a[0] || 60);
    else if (e.k === 'oi') { const g = (raiz.gente || {})[e.q]; caras.dica((g ? BICHOS[g.b][0] + ' ' + BICHOS[g.b][1] : 'Alguém') + ' entrou na sala!', 3500); }
  } catch (x) { console.error(x); }
  multi.remoto = false;
}

/* ---------- dedo e pontos de cada um ---------- */
let dedo = null, dedoT = 0, mandando = false, ultEu = '', ultMandaEu = 0;
function mandaEu(ja) {
  const m = caras.mao, ini = caras.ini;
  const d = { b: meuBicho, p: eu.pts, t: HORA, x: null, y: null, m: null, v: null };
  if (dedo && agora() - dedoT < 3000) { d.x = +dedo.x.toFixed(2); d.y = +dedo.y.toFixed(2); }
  if (m && m.id < caras.BASE && m.esp <= 0) d.m = [m.id, +m.p.x.toFixed(2), +m.p.y.toFixed(2)];
  if (caras.ferr === 'vento' && ini) { const p = caras.ponto(ini.ux, ini.uy); d.v = [+p.x.toFixed(2), +p.y.toFixed(2)]; }
  const s = JSON.stringify([d.b, d.p, d.x, d.y, d.m, d.v]);
  if (!ja && (mandando || (s === ultEu && agora() - ultMandaEu < 2000))) return Promise.resolve();
  ultEu = s; ultMandaEu = agora(); mandando = true;
  return banco('PUT', '/gente/' + eu.id, d).finally(() => { mandando = false; });
}
const pegaDedo = (x, y) => { if (!multi.on || !caras) return; const p = caras.ponto(x, y, 1); dedo = { x: p.x, y: p.y }; dedoT = agora(); };
addEventListener('pointermove', e => pegaDedo(e.clientX, e.clientY), true);
addEventListener('pointerdown', e => pegaDedo(e.clientX, e.clientY), true);
addEventListener('touchmove', e => { const t = e.touches[0]; if (t) pegaDedo(t.clientX, t.clientY); }, { capture: true, passive: true });

const presentes = () => { const g = raiz.gente || {}; return Object.keys(g).filter(id => id === eu.id || agora() - (ultVez[id] || 0) < 8000).sort(); };

/* ---------- o dono manda as posições; os outros seguem ---------- */
let mandandoE = false, ultE = 0, ultPasso = agora(), ultLimpa = 0;
function passo() {
  requestAnimationFrame(passo);
  const t = agora(), d = Math.min(.05, (t - ultPasso) / 1000); ultPasso = t;
  if (!multi.on || !caras) return;
  const est = raiz.estado || {}, gente = raiz.gente || {}, pres = presentes();
  // se o dono sumiu, o primeiro da lista vira dono
  if (est.h !== eu.id && !pres.includes(est.h) && pres[0] === eu.id && t - (ultVez[est.h] || 0) > 8000) { dono = true; banco('PATCH', '/estado', { h: eu.id }).catch(() => {}); }
  dono = est.h === eu.id || (dono && !est.h);
  if (dono) {
    for (const id of pres) {
      const g = gente[id]; if (id === eu.id || !g) continue;
      if (Array.isArray(g.m)) { const b = caras.TODOS[g.m[0]]; if (b && caras.B.includes(b) && b.esp <= 0 && b !== caras.mao) { b.v.set((g.m[1] - b.p.x) * 16, (g.m[2] - b.p.y) * 16, 0); b.v.clampLength(0, 45); } }
      if (Array.isArray(g.v)) for (const b of caras.vivos()) { if (b.ef && b.ef.gelo) continue; const dx = b.p.x - g.v[0], dy = b.p.y - g.v[1], l = Math.hypot(dx, dy) || .1, f = 120 * d / (l * (1 + l * .35)); b.v.x += dx * f; b.v.y += dy * f; }
    }
    if (!mandandoE && t - ultE > 200) {
      ultE = t; mandandoE = true;
      const p = caras.B.filter(b => b.id < caras.BASE && b.esp <= 0).map(b => [b.id, +b.p.x.toFixed(2), +b.p.y.toFixed(2), +b.p.z.toFixed(2)]);
      banco('PATCH', '/estado', { h: eu.id, q: caras.quer, f: caras.fundo, p }).catch(() => {}).finally(() => { mandandoE = false; });
    }
    if (t - ultLimpa > 60000) { ultLimpa = t; const ch = Object.keys(raiz.chat || {}).sort(); if (ch.length > 60) ch.slice(0, ch.length - 60).forEach(k => banco('DELETE', '/chat/' + k).catch(() => {})); }
  } else {
    const q = JSON.stringify(est.q || []);
    if (q !== ultQ) { ultQ = q; if (Array.isArray(est.q) && est.q.length && JSON.stringify(caras.quer) !== q) { multi.remoto = true; caras.quer = est.q; multi.remoto = false; } }
    if (Number.isInteger(est.f) && est.f !== ultF) { ultF = est.f; if (caras.fundo !== est.f) caras.muda(est.f); }
    const k = Math.min(1, d * 6);
    for (const [id, x, y, z] of est.p || []) {
      const b = caras.TODOS[id];
      if (!b || !caras.B.includes(b) || b.esp > 0 || b === caras.mao) continue;
      b.p.x += (x - b.p.x) * k; b.p.y += (y - b.p.y) * k; b.p.z += (z - b.p.z) * k;
    }
  }
  mandaEu(false).catch(() => {});
  desenhaDedos(gente, pres);
  if (corrida) placar(gente, pres);
}

/* ---------- dedos dos amigos ---------- */
const dedos = new Map();
function desenhaDedos(gente, pres) {
  const ficam = new Set();
  for (const id of pres) {
    const g = gente[id]; if (id === eu.id || !g || g.x == null) continue;
    ficam.add(id);
    let e = dedos.get(id);
    if (!e) { e = document.createElement('div'); e.className = 'dedo'; $('dedos').append(e); dedos.set(id, e); e.sx = null; }
    e.textContent = BICHOS[g.b] ? BICHOS[g.b][0] : '🙂';
    const v = new THREE.Vector3(g.x, g.y, 1).project(caras.cam), sx = (v.x + 1) / 2 * innerWidth, sy = (1 - v.y) / 2 * innerHeight;
    if (e.sx == null) { e.sx = sx; e.sy = sy; } else { e.sx += (sx - e.sx) * .25; e.sy += (sy - e.sy) * .25; }
    e.style.transform = 'translate(' + e.sx + 'px,' + e.sy + 'px)';
  }
  for (const [id, e] of dedos) if (!ficam.has(id)) { e.remove(); dedos.delete(id); }
}

/* ---------- corrida de estouros ---------- */
function comecaCorrida(s) {
  eu.pts = 0; corrida = { fim: agora() + s * 1000, acabou: false };
  mandaEu(true).catch(() => {});
  caras.dica('Corrida! Quem estourar mais balões em 1 minuto ganha!', 5000);
  caras.bipe(300, 1200, .4);
  $('placar').hidden = false; fecha();
}
function placar(gente, pres) {
  const falta = Math.max(0, Math.ceil((corrida.fim - agora()) / 1000));
  const l = pres.map(id => ({ id, g: gente[id] })).filter(x => x.g).sort((a, b) => (b.g.p || 0) - (a.g.p || 0));
  const html = '<b>⏱️ ' + falta + 's</b>' + l.map(x => '<span' + (x.id === eu.id ? ' class="eu"' : '') + '>' + (BICHOS[x.g.b] || ['🙂'])[0] + ' ' + (x.g.p || 0) + '</span>').join('');
  if ($('placar').innerHTML !== html) $('placar').innerHTML = html;
  if (falta === 0 && !corrida.acabou) {
    corrida.acabou = true;
    const top = l[0], empate = l[1] && (l[1].g.p || 0) === (top.g.p || 0);
    const txt = !top ? 'Acabou!' : empate ? 'Empate! 🤝' : top.id === eu.id ? '🏆 Você ganhou!' : '🏆 ' + BICHOS[top.g.b][0] + ' ' + BICHOS[top.g.b][1] + ' ganhou!';
    $('vitoria').textContent = txt; $('vitoria').hidden = false;
    caras.bipe(500, 1500, .6); for (const b of caras.vivos().slice(0, 4)) caras.festinha(b.p);
    setTimeout(() => { $('vitoria').hidden = true; $('placar').hidden = true; corrida = null; }, 6000);
  }
}

/* ---------- chat ---------- */
// sem telefone, endereço de e-mail nem links: o chat é só para brincar
const limpaTexto = t => t.replace(/\s+/g, ' ').trim().slice(0, 80)
  .replace(/(\d[\s.\-()]*){6,}/g, '🙊').replace(/\S+@\S+/g, '🙊').replace(/(https?:\/\/|www\.)\S+/gi, '🙊');
function mandaMsg(t) {
  t = limpaTexto(t || '');
  if (!t || !multi.on) return;
  banco('POST', '/chat', { q: eu.id, b: meuBicho, x: t, t: HORA }).catch(() => erro('A mensagem não foi.'));
}
function mostraMsg(c, nova) {
  if (!c || typeof c.x !== 'string') return;
  const bicho = BICHOS[c.b] || ['🙂', 'Alguém'], minha = c.q === eu.id;
  const li = document.createElement('li'); if (minha) li.className = 'minha';
  const q = document.createElement('b'); q.textContent = bicho[0] + ' ' + (minha ? 'Você' : bicho[1]);
  li.append(q, document.createTextNode(limpaTexto(c.x)));
  $('msgs').append(li); while ($('msgs').children.length > 60) $('msgs').firstChild.remove();
  $('msgs').scrollTop = 1e9;
  if (nova && !minha) {
    if ($('multi').hidden) { caras.dica(bicho[0] + ' ' + bicho[1] + ': ' + limpaTexto(c.x), 4500); novas++; tela(); }
    caras.bipe(900, 1300, .08);
  }
}
let novas = 0;
function mostraChatTodo() { $('msgs').textContent = ''; Object.keys(raiz.chat || {}).sort().forEach(k => mostraMsg(raiz.chat[k], false)); }

/* ---------- tela ---------- */
const css = document.createElement('style');
css.textContent = `
#bmulti .em{font-size:27px;line-height:1}#bmulti{position:relative}#nmulti{position:absolute;right:-5px;top:-5px;min-width:22px;height:22px;padding:0 5px;border-radius:11px;background:#19b86b;color:#fff;font:400 14px/22px "Lilita One",Impact,sans-serif;border:2px solid #fff}#nmulti.msg{background:var(--rosa)}
#multi .corpo{overflow-y:auto;display:grid;gap:12px;padding:2px}
#multi .bichos{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}#multi .bichos button{font-size:30px;aspect-ratio:1;border-radius:16px;background:var(--suave)}#multi .bichos [aria-pressed=true]{background:#fff0bd;box-shadow:inset 0 0 0 4px var(--sol)}
#multi .grande{min-height:56px;border-radius:20px;font-size:22px;background:var(--rosa);color:#fff;box-shadow:0 5px 0 #b01b45}
#multi .verde{background:#19b86b;box-shadow:0 5px 0 #0d8349}#multi .cinza{background:var(--suave);color:var(--tinta);box-shadow:none;font-size:18px;min-height:46px}
#multi form{display:flex;gap:8px}#multi input{flex:1;font:800 20px Nunito,system-ui,sans-serif;color:var(--tinta);border:3px solid #9db4d3;border-radius:18px;padding:8px 14px;min-height:54px;background:#fff}#multi #codigo{text-transform:uppercase;letter-spacing:6px;text-align:center;font-family:"Lilita One",Impact,sans-serif}
#multi form button{min-height:54px;padding:0 18px;border-radius:18px;font-size:19px;background:var(--sol)}
#multi .cod{text-align:center;font:400 54px/1 "Lilita One",Impact,sans-serif;letter-spacing:8px;background:var(--suave);border-radius:22px;padding:12px}
#multi .cod small{display:block;font:800 15px Nunito,system-ui,sans-serif;letter-spacing:0;color:#5a6d90;margin-bottom:4px}
#multi .gente{display:flex;flex-wrap:wrap;gap:6px}#multi .gente span{background:var(--suave);border-radius:14px;padding:6px 11px;font-size:16px}
#multi .erro{color:#c8143f;text-align:center;margin:0;min-height:1em}#multi .erro:empty{display:none}
#msgs{list-style:none;margin:0;padding:8px;display:grid;gap:6px;max-height:190px;min-height:60px;overflow-y:auto;background:var(--suave);border-radius:18px}#msgs:empty::before{content:'Nenhuma mensagem ainda.';color:#8a9ab8;text-align:center}
#msgs li{background:#fff;border-radius:14px;padding:6px 11px;max-width:85%;justify-self:start;word-break:break-word}#msgs li.minha{justify-self:end;background:#dcf7e8}#msgs li b{display:block;font:400 14px "Lilita One",Impact,sans-serif;color:#5a6d90}
#multi .rapidas{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none}#multi .rapidas button{flex:none;background:var(--suave);border-radius:14px;padding:8px 12px;font-size:15px}
#multi .aviso{margin:0;font-size:13px;color:#5a6d90;text-align:center}
#dedos .dedo{position:absolute;left:0;top:0;pointer-events:none;z-index:3;font-size:38px;line-height:1;margin:-19px 0 0 -19px;filter:drop-shadow(0 4px 4px #0a1c4466)}
#placar{position:absolute;left:50%;top:max(70px,calc(env(safe-area-inset-top,0px) + 70px));transform:translateX(-50%);z-index:5;display:flex;gap:6px;align-items:center;background:#fff;border-radius:20px;padding:7px 12px;box-shadow:0 4px 0 #b9c9df,var(--sombra);font:400 19px "Lilita One",Impact,sans-serif;pointer-events:none;max-width:94vw;flex-wrap:wrap;justify-content:center}
#placar span{background:var(--suave);border-radius:12px;padding:3px 9px}#placar .eu{background:#fff0bd}
#vitoria{position:absolute;left:50%;top:38%;transform:translate(-50%,-50%);z-index:7;background:var(--sol);color:var(--tinta);font:400 clamp(30px,8vw,54px)/1.1 "Lilita One",Impact,sans-serif;padding:18px 30px;border-radius:30px;box-shadow:0 8px 0 #cf9300,var(--sombra);text-align:center;pointer-events:none;animation:sobe .4s cubic-bezier(.2,1.5,.5,1)}
body.pre #placar,body.menu #placar,body.pre #dedos,body.menu #dedos{display:none}`;
document.head.append(css);

function monta() {
  const dd = document.createElement('div'); dd.id = 'dedos'; document.body.append(dd);
  const pl = document.createElement('div'); pl.id = 'placar'; pl.hidden = true; document.body.append(pl);
  const vi = document.createElement('div'); vi.id = 'vitoria'; vi.hidden = true; document.body.append(vi);
  const s = document.createElement('section'); s.id = 'multi'; s.className = 'folha'; s.hidden = true; s.setAttribute('aria-label', 'Jogar com amigos');
  s.innerHTML = `<header><h2>Jogar com amigos</h2><button class="ok" id="okm">Pronto</button></header>
<div class="corpo">
 <div id="fora">
  <p style="margin:0 0 6px">Seu bicho:</p><div class="bichos" id="bichos"></div>
  <div style="display:grid;gap:10px;margin-top:14px">
   <button class="grande" id="criar">Criar uma sala</button>
   <form id="fentra"><input id="codigo" maxlength="4" autocomplete="off" placeholder="CÓDIGO" aria-label="Código da sala"><button>Entrar</button></form>
  </div>
 </div>
 <div id="dentro" hidden style="display:grid;gap:12px">
  <div class="cod"><small>Código da sala</small><span id="vcod"></span></div>
  <button class="grande verde" id="chamar">Chamar amigos</button>
  <div class="gente" id="gente"></div>
  <ul id="msgs" aria-live="polite"></ul>
  <div class="rapidas" id="rapidas"></div>
  <form id="fchat"><input id="txt" maxlength="80" autocomplete="off" placeholder="Escreva uma mensagem" aria-label="Mensagem"><button>Enviar</button></form>
  <p class="aviso">Não conte seu nome de verdade, endereço nem telefone no chat.</p>
  <button class="grande" id="bcorrida">🏁 Corrida de estouros (1 minuto)</button>
  <button class="grande cinza" id="sair">Sair da sala</button>
 </div>
 <p class="erro" id="merro" role="status"></p>
</div>`;
  document.body.append(s);
  $('bichos').innerHTML = BICHOS.map((b, i) => '<button data-i="' + i + '" aria-label="' + b[1] + '">' + b[0] + '</button>').join('');
  $('bichos').onclick = e => { const i = e.target.closest('button') && +e.target.closest('button').dataset.i; if (!Number.isInteger(i)) return; meuBicho = i; try { localStorage.setItem('caras-bicho', i); } catch (x) {} tela(); };
  $('rapidas').innerHTML = RAPIDAS.map(t => '<button>' + t + '</button>').join('');
  $('rapidas').onclick = e => { if (e.target.tagName === 'BUTTON') mandaMsg(e.target.textContent); };
  $('fchat').onsubmit = e => { e.preventDefault(); mandaMsg($('txt').value); $('txt').value = ''; };
  $('criar').onclick = cria;
  $('fentra').onsubmit = e => { e.preventDefault(); entra($('codigo').value); };
  $('sair').onclick = sai;
  $('okm').onclick = fecha;
  $('bcorrida').onclick = () => { manda('corrida', -1, [60]); comecaCorrida(60); };
  $('chamar').onclick = async () => {
    const link = location.origin + location.pathname + '#sala=' + codigo, t = 'Vem jogar Só cara nada a ver comigo! Código: ' + codigo;
    try { if (navigator.share) { await navigator.share({ title: 'Só cara nada a ver', text: t, url: link }); return; } } catch (x) { if (x && x.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(t + ' ' + link); erro('Link copiado! Cole para os amigos.'); } catch (x) { erro('O código é ' + codigo + '. Fale para os amigos!'); }
  };
  $('bmulti').onclick = () => $('multi').hidden ? abre() : fecha();
  tela();
}
function abre() { caras.folha(null); $('multi').hidden = false; $('pe').hidden = true; $('bmulti').setAttribute('aria-expanded', true); novas = 0; tela(); $('msgs').scrollTop = 1e9; }
function fecha() { $('multi').hidden = true; $('pe').hidden = false; $('bmulti').setAttribute('aria-expanded', false); }
const erro = t => { const e = $('merro'); if (e) e.textContent = t; };
function tela() {
  if (!$('multi')) return;
  $('fora').hidden = multi.on; $('dentro').hidden = !multi.on; $('vcod').textContent = codigo;
  [...$('bichos').children].forEach((b, i) => b.setAttribute('aria-pressed', i === meuBicho));
  const n = $('nmulti'), qt = multi.on ? presentes().length : 0;
  n.hidden = !multi.on; n.textContent = novas ? '💬' : qt; n.classList.toggle('msg', !!novas);
}
function lista() {
  if (!$('gente')) return;
  const g = raiz.gente || {}, h = (raiz.estado || {}).h;
  $('gente').innerHTML = presentes().filter(id => g[id]).map(id => { const b = BICHOS[g[id].b] || ['🙂', 'Alguém']; return '<span>' + b[0] + ' ' + (id === eu.id ? 'Você' : b[1]) + (id === h ? ' 👑' : '') + '</span>'; }).join('');
  tela();
}
setInterval(() => { if (multi.on) lista(); }, 3000);

/* ---------- começa quando o jogo estiver pronto ---------- */
const m = /[#&]sala=([A-Za-z0-9]{4})/.exec(location.hash); if (m) pedido = m[1].toUpperCase();
window.multiPronto = () => {
  caras = window.caras; monta(); requestAnimationFrame(passo);
  // veio por um link de convite: depois de apertar Jogar, abre a sala
  if (pedido) { const espera = setInterval(() => { if (!caras.comecou) return; clearInterval(espera); abre(); $('codigo').value = pedido; entra(pedido); }, 300); }
};
if (window.caras) window.multiPronto();
})();
