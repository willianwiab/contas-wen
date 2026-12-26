/* Só cara nada a ver: perfis de quem joga e ranking de estouros.
   Sem senha e sem e-mail. A pessoa escreve o nome que quiser (campo nome) ou sorteia um. O banco é
   aberto, então o nome passa por limpo() ao salvar E ao mostrar; se não servir, aparece o sorteado.
   Banco: salas/so-cara-nada-perfis/<id> = {a, b, c, n, t, nome} (palavra 1, palavra 2, bicho, estouros, hora, nome escrito).
   Modo ADM: a senha abre a chave particular, que assina o id do ADM (campo s do perfil). Os outros
   aparelhos conferem com a chave pública, então ninguém ganha a coroa só escrevendo no banco.
   O id fica neste aparelho e é o mesmo do contador (online.js), para mostrar quem está jogando. */
(() => {
const LUGAR = (window.CARAS_BANCO || 'https://conversa-com-a-familia-default-rtdb.firebaseio.com') + '/salas/so-cara-nada-perfis';
// só acrescente no fim: os perfis guardam a posição da palavra. Os jeitos servem para "a" e para "o"
const NOMES = ['Vaca', 'Tubarão', 'Gato', 'Robô', 'Chef', 'Cachorro', 'Pizza', 'Balão', 'Foguete', 'Cogumelo', 'Picolé', 'Batata', 'Pipoca', 'Dragão', 'Dino', 'Pinguim', 'Abacaxi', 'Cometa', 'Panqueca', 'Trovão'];
const JEITOS = ['Turbo', 'Gigante', 'Veloz', 'Feliz', 'Radical', 'das Nuvens', 'Espacial', 'Invisível', 'Elegante', 'Dançante', 'Valente', 'Legal', 'Genial', 'do Futuro', 'de Chapéu', 'Ninja', 'Mega', 'do Barulho', 'da Lua', 'Brilhante'];
const BICHOS = ['🐸', '🐼', '🦊', '🐵', '🐷', '🐙', '🦄', '🐔', '🐢', '🦁', '🐧', '🐝'];
const ADM = {"publica": "BE/qrce3uj3klA81mN0r3FzltgX2uK4QuZ9cbYegqhub3T7RO8SDS/FgQNiFnL8sZKcQ70cBkssxP6UjSt84Gwc=", "sal": "scRtlc5V7oZa8eZUyheGeQ==", "iv": "ZrpB5NqtFuSCY9yc", "cifra": "xWdaWHnSDRpqIVIq6ygf9J9qWJCfD6Zq+VVX7OYZeFEON3IOOa3ay6r53ktMI7TXizwaBecOWegzWjQxEGQ4aFdb815ucLV8uNhNf09k6bRcSkn83y+/+ddhxOF7+HOMmYPHUCTfSvPGH2HKreLzRElRQLhrPjTZvRK5tsfaZletu6M41ljRMbJokpZX6I4Sk3WBIQ1ORUGX8A=="};
const $ = i => document.getElementById(i), sorte = n => Math.random() * n | 0;
const inteiro = (v, max) => Number.isInteger(v) && v >= 0 && v < max;
const vale = p => p && inteiro(p.a, NOMES.length) && inteiro(p.b, JEITOS.length) && inteiro(p.c, BICHOS.length) && inteiro(p.n, 1e7);
// palavras que não podem no nome (embaralhadas para ninguém ler sem querer): no meio de tudo, e só como palavra inteira
const FEIAS = atob('Y2FyYWxobyBjYXJhaSBwb3JyYSBtZXJkYSBib3N0YSBidWNldGEgYm9jZXRhIHBpcm9jYSBwdW5oZXRhIHZpYWRvIGZkcCBmb2RlciBmb2RhIGZvZGUgYXJyb21iYWQgY3V6YW8gY3V6aW4gdmFnYWJ1bmQgZGVzZ3JhY2EgeG94b3RhIHhlcmVjYSBzaXJpcmljYSBib3F1ZXRlIGVzdHVwciBwdXRhIHB1dG8gcHV0aW5oIG90YXJpbyBpZGlvdGEgaW1iZWNpbCByZXRhcmRhZCBiYWJhY2EgbmF6aXN0IGhpdGxlciBmdWNrIHNoaXQgYml0Y2ggbmlnZyBwb3JuIHNleG8=').split(' '), FEIAS_SO = atob('Y3UgcGljYSByb2xhIHBpbnRvIHBhdSB2c2YgcHFwIHRuYyBrcmwgY3JsIHNleCBhZG0gYWRtaW4=').split(' ');
const junta = t => t.replace(/(.)\1+/g, '$1'), LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't' };
function limpo(t) {
  if (typeof t !== 'string' || t.length > 60) return '';
  t = t.normalize('NFC').replace(/\s+/g, ' ').trim();
  // só letras do português, espaço e até 3 números (assim não cabe telefone nem site)
  if (t.length < 2 || t.length > 20 || !/^[a-zà-öø-ÿ0-9 ]+$/i.test(t) || !/[a-zà-öø-ÿ]/i.test(t) || t.replace(/\D/g, '').length > 3) return '';
  const base = t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  for (const v of [base, base.replace(/[013457]/g, x => LEET[x])]) {
    const tudo = junta(v.replace(/ /g, '')), partes = v.split(' ').map(junta);
    if (FEIAS.some(f => tudo.includes(junta(f))) || FEIAS_SO.some(f => partes.includes(f) || tudo === f)) return '';
  }
  return t;
}
const sorteado = p => NOMES[p.a] + ' ' + JEITOS[p.b], apelido = p => limpo(p.nome) || sorteado(p);

let adm = '', chefes = new Set(), visitas = {};
let eu = null, estouros = 0, lista = {}, rascunho = null, espera = null, vez = null;
try { const v = JSON.parse(localStorage.getItem('caras-perfil')); if (vale(v)) eu = v; estouros = Math.max(0, +localStorage.getItem('caras-estouros') | 0); } catch (e) {}
const guarda = () => { try { if (eu) localStorage.setItem('caras-perfil', JSON.stringify(eu)); else localStorage.removeItem('caras-perfil'); localStorage.setItem('caras-estouros', estouros); } catch (e) {} };
const meuId = () => window.carasOnline.id;

/* ---------- modo ADM ---------- */
const bytes = t => Uint8Array.from(atob(t), c => c.charCodeAt(0)), ASSINA = { name: 'ECDSA', hash: 'SHA-256' }, CURVA = { name: 'ECDSA', namedCurve: 'P-256' };
const frase = id => new TextEncoder().encode('caras-adm:' + id);
async function confere(id, s) {
  if (typeof s !== 'string' || s.length > 120) return false;
  try { return await crypto.subtle.verify(ASSINA, await crypto.subtle.importKey('raw', bytes(ADM.publica), CURVA, false, ['verify']), bytes(s), frase(id)); } catch (e) { return false; }
}
async function assina(senha) {
  senha = senha.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(senha), 'PBKDF2', false, ['deriveKey']);
  const aes = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes(ADM.sal), iterations: 600000 }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  const chave = await crypto.subtle.importKey('pkcs8', await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(ADM.iv) }, aes, bytes(ADM.cifra)), CURVA, false, ['sign']);
  return btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.sign(ASSINA, chave, frase(meuId())))));
}
function modoAdm() {
  const d = $('admpf'); d.textContent = ''; $('onpf').hidden = !adm;
  if (adm) {
    d.append(botao('Sair do modo ADM', async () => { adm = ''; try { localStorage.removeItem('caras-adm'); } catch (e) {} modoAdm(); try { await manda(); } catch (e) {} busca(); }));
    return;
  }
  d.append(botao('🔒 Modo ADM', () => {
    const f = document.createElement('form'), i = document.createElement('input'), b = botao('Entrar', null, 'sim');
    i.type = 'password'; i.autocomplete = 'current-password'; i.placeholder = 'Senha'; i.setAttribute('aria-label', 'Senha do ADM');
    f.append(i, b); d.textContent = ''; d.append(f); i.focus(); f.scrollIntoView({ block: 'end' });
    f.onsubmit = async e => {
      e.preventDefault(); b.disabled = true; b.textContent = '...';
      try { adm = await assina(i.value); } catch (x) { b.disabled = false; b.textContent = 'Entrar'; i.value = ''; i.placeholder = 'Senha errada!'; return; }
      try { localStorage.setItem('caras-adm', adm); } catch (x) {}
      modoAdm(); aviso(eu ? 'Modo ADM ligado! 👑' : 'Modo ADM ligado! 👑 Crie seu perfil para ficar no topo.');
      try { await manda(); } catch (x) {}
      busca(); tela.querySelector('.rola').scrollTop = 0;
    };
  }));
}
function online() {
  if (!adm) return;
  const u = $('listaon'), on = [...window.carasOnline.jogando()], com = on.filter(k => vale(lista[k])), sem = on.length - com.length; u.textContent = '';
  $('titon').textContent = '🟢 Online agora: ' + on.length;
  com.forEach(k => { const li = document.createElement('li'); li.append(div('e', BICHOS[lista[k].c]), div('n', apelido(lista[k]) + (k === meuId() ? ' (você)' : ''))); u.append(li); });
  if (sem) { const li = document.createElement('li'); li.append(div('e', '👤'), div('n', sem === 1 ? '1 pessoa sem perfil' : sem + ' pessoas sem perfil')); u.append(li); }
}

const faz = ms => { const m = Math.max(1, Math.round(ms / 6e4)), h = Math.round(m / 60), d = Math.round(h / 24); return m < 60 ? 'há ' + m + ' min' : h < 24 ? 'há ' + h + (h === 1 ? ' hora' : ' horas') : 'há ' + d + (d === 1 ? ' dia' : ' dias'); };
// só o ADM: quem já entrou e não está mais online, do mais novo para o mais antigo
function antes() {
  if (!adm) return;
  const u = $('listaan'), on = window.carasOnline.jogando(), agora = window.carasOnline.agora(), hora = v => typeof v === 'number' && v > 1.7e12 && v < agora + 6e4 ? v : 0; u.textContent = '';
  const l = [...new Set([...Object.keys(visitas), ...Object.keys(lista).filter(k => vale(lista[k]))])].filter(k => !on.has(k))
    .map(k => [k, Math.max(hora(visitas[k]), hora(lista[k] && lista[k].t))]).filter(x => x[1]).sort((x, y) => y[1] - x[1]);
  $('titan').textContent = '🕒 Entraram antes: ' + l.length;
  for (const [k, t] of l.slice(0, 40)) {
    const p = vale(lista[k]) ? lista[k] : null, li = document.createElement('li');
    li.append(div('e', p ? BICHOS[p.c] : '👤'), div('n', p ? apelido(p) : 'Pessoa sem perfil'), div('q', faz(agora - t))); u.append(li);
  }
  if (!l.length) u.append(Object.assign(document.createElement('p'), { textContent: 'Ninguém por enquanto.' }));
}

async function banco(metodo, caminho, dado, sempre) {
  const r = await fetch(LUGAR + caminho + '.json', { method: metodo, body: dado === undefined ? undefined : JSON.stringify(dado), keepalive: !!sempre });
  if (!r.ok) throw new Error('banco ' + r.status);
  return r.json();
}
function manda(sempre) {
  clearTimeout(espera); espera = null;
  if (!eu) return Promise.resolve();
  eu.n = Math.min(estouros, 1e7 - 1); guarda();
  return banco('PUT', '/' + meuId(), { a: eu.a, b: eu.b, c: eu.c, n: eu.n, t: { '.sv': 'timestamp' }, ...(limpo(eu.nome) ? { nome: limpo(eu.nome) } : {}), ...(adm ? { s: adm } : {}) }, sempre);
}
// o jogo avisa cada balão que esta pessoa estoura; vai para o banco de pouco em pouco
addEventListener('estourei', e => { estouros += e.detail || 1; guarda(); if (eu && !espera) espera = setTimeout(() => manda().catch(() => {}), 4000); });
addEventListener('pagehide', () => { if (espera) manda(true).catch(() => {}); });

const css = document.createElement('style');
css.textContent = `#bpf{position:absolute;z-index:4;left:12px;top:calc(max(12px,env(safe-area-inset-top,0px)) + 62px);width:50px;height:50px;border-radius:17px;background:#fff;font-size:27px;line-height:1;box-shadow:0 4px 0 #b9c8de,var(--sombra)}
body.menu #bpf{z-index:9;top:max(12px,env(safe-area-inset-top,0px))}body.pre #bpf{display:none}
#perfis{z-index:10}#perfis .rola{overflow-y:auto;display:grid;gap:10px;padding:2px 2px 8px;align-content:start}#perfis p{margin:0;font:800 14px/1.35 Nunito,system-ui,sans-serif;color:#5a6d90;text-align:center}
#perfis .cartao{display:grid;gap:10px;justify-items:center;background:#fff0bd;border-radius:24px;padding:14px}#perfis .cartao .g{font-size:52px;line-height:1}#perfis .cartao .a{font:400 27px/1.1 "Lilita One",Impact,sans-serif;text-align:center}
#perfis .linha{display:flex;gap:8px;width:100%}#perfis .linha button{flex:1;min-height:48px;border-radius:17px;background:#fff;font-size:17px;padding:4px 8px}#perfis .linha .sim{background:#19b86b;color:#fff}
#bichop{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;width:100%}#bichop button{min-height:46px;font-size:27px;border-radius:15px;background:#ffffff90}#bichop [aria-pressed=true]{background:#fff;box-shadow:inset 0 0 0 4px var(--sol)}
#perfis .lis{list-style:none;margin:0;padding:0;display:grid;gap:6px}#perfis .lis li{display:flex;align-items:center;gap:9px;background:var(--suave);border-radius:17px;padding:8px 13px;font:400 18px/1.15 "Lilita One",Impact,sans-serif}#perfis .lis li.eu{background:#fff0bd}#perfis .lis .p{min-width:28px;text-align:center;color:#5a6d90}#perfis .lis .e{font-size:27px;line-height:1;position:relative}#perfis .lis .on::after{content:'';position:absolute;right:-3px;bottom:-2px;width:11px;height:11px;border-radius:50%;background:#19b86b;border:2px solid #fff}#perfis .lis .n{flex:1}#perfis .lis .q{white-space:nowrap;color:#5a6d90}
#nomepf{width:100%;min-height:54px;text-align:center;font:400 25px/1.1 "Lilita One",Impact,sans-serif;color:var(--tinta);background:#fff;border:3px solid #9db4d3;border-radius:18px;padding:6px 10px;user-select:text;-webkit-user-select:text}#rank .n,#listaon .n,#listaan .n{min-width:0;overflow-wrap:anywhere}#perfis h3{font-size:20px;margin-top:4px}#onpf{display:grid;gap:8px}#admpf{margin-top:8px}#perfis #admpf>button{background:var(--suave)}#admpf form{display:flex;gap:8px;width:100%}#admpf input{flex:1;min-width:0;font:800 17px Nunito,system-ui,sans-serif;color:var(--tinta);background:#fff;border:3px solid #9db4d3;border-radius:17px;padding:6px 12px;min-height:50px}#perfis #admpf form button{flex:0 0 100px}#perfis .lis .coroa{box-shadow:inset 0 0 0 3px var(--sol)}`;
document.head.append(css);

const bt = document.createElement('button'); bt.id = 'bpf'; bt.setAttribute('aria-label', 'Perfis e ranking'); bt.setAttribute('aria-expanded', false); document.body.append(bt);
const tela = document.createElement('section'); tela.id = 'perfis'; tela.className = 'folha'; tela.hidden = true; tela.setAttribute('aria-label', 'Perfis');
tela.innerHTML = '<header><h2>Perfis</h2><button class="ok" id="okpf">Pronto</button></header><div class="rola"><div class="cartao" id="meupf"></div><p id="avisopf" role="status"></p><div id="missao"></div><div id="onpf" hidden><h3 id="titon"></h3><ul id="listaon" class="lis"></ul><h3 id="titan"></h3><ul id="listaan" class="lis"></ul></div><h3>🏆 Quem mais estourou</h3><ul id="rank" class="lis"></ul><h3 id="titmed"></h3><div id="medalhas"></div><div id="admpf" class="linha"></div></div>';
document.body.append(tela);

const botao = (txt, faz, classe) => { const b = document.createElement('button'); b.textContent = txt; b.onclick = faz; if (classe) b.className = classe; return b; };
const div = (classe, txt) => { const d = document.createElement('div'); d.className = classe; if (txt !== undefined) d.textContent = txt; return d; };
const aviso = t => { $('avisopf').textContent = t; };

function meu() {
  const c = $('meupf'); c.textContent = ''; bt.textContent = eu ? BICHOS[eu.c] : '🏆';
  const p = rascunho || eu;
  if (!p) {
    c.append(div('a', 'Crie o seu perfil!'), Object.assign(document.createElement('p'), { textContent: 'Escolha o nome que quiser. Não tem senha, e todo mundo que joga pode ver.' }));
    const l = div('linha'); l.append(botao('Criar perfil', () => { rascunho = { a: sorte(NOMES.length), b: sorte(JEITOS.length), c: sorte(BICHOS.length), n: 0 }; meu(); }, 'sim')); c.append(l); return;
  }
  c.append(div('g', BICHOS[p.c])); if (!rascunho) c.append(div('a', apelido(p)));
  const l = div('linha');
  if (rascunho) {
    const i = document.createElement('input'); i.id = 'nomepf'; i.maxLength = 20; i.autocomplete = 'off'; i.spellcheck = false; i.enterKeyHint = 'done'; i.placeholder = 'Escreva seu nome'; i.setAttribute('aria-label', 'Seu nome no jogo'); i.value = rascunho.nome ?? sorteado(rascunho);
    i.oninput = () => { rascunho.nome = i.value; }; i.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); i.blur(); } };
    c.append(i, Object.assign(document.createElement('p'), { textContent: 'Dica: use um apelido, não o seu nome completo.' }));
    const b = div(''); b.id = 'bichop';
    BICHOS.forEach((x, i) => { const k = botao(x, () => { rascunho.c = i; meu(); }); k.setAttribute('aria-pressed', i === p.c); b.append(k); });
    c.append(b);
    l.append(botao('🎲 Sortear nome', () => { rascunho.nome = undefined; rascunho.a = sorte(NOMES.length); rascunho.b = sorte(JEITOS.length); meu(); }), botao('Salvar', salva, 'sim'));
  } else {
    c.append(Object.assign(document.createElement('p'), { textContent: conta(estouros) }), window.carasNivel.cartao());
    l.append(botao('Mudar', () => { rascunho = { ...eu, nome: apelido(eu) }; meu(); }), botao('Apagar perfil', apaga));
  }
  c.append(l);
}
const conta = n => n === 1 ? '1 estouro' : n.toLocaleString('pt-BR') + ' estouros';
async function salva() {
  const nome = limpo(rascunho.nome ?? sorteado(rascunho));
  if (!nome) { aviso('Esse nome não pode. Use de 2 a 20 letras, sem palavra feia e com até 3 números.'); return; }
  rascunho.nome = nome;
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
  const l = Object.entries(lista).filter(([, p]) => vale(p)).sort((x, y) => chefes.has(y[0]) - chefes.has(x[0]) || y[1].n - x[1].n);
  let lugar = 0; // o ADM fica em cima com a coroa e não tira a medalha de ninguém
  l.forEach(([k, p], i) => {
    const chefe = chefes.has(k), li = document.createElement('li'); if (!chefe) lugar++;
    if (i >= 50 && k !== id) return;
    li.className = (k === id ? 'eu ' : '') + (chefe ? 'coroa' : '');
    const e = div('e' + (on.has(k) ? ' on' : ''), BICHOS[p.c]); if (on.has(k)) e.title = 'Jogando agora';
    li.append(div('p', chefe ? '👑' : ['🥇', '🥈', '🥉'][lugar - 1] || lugar), e, div('n', apelido(p) + (chefe ? ' · ADM' : '') + (k === id ? ' (você)' : '')), div('q', '⭐' + window.carasNivel.nivel(p.n) + ' 💥' + p.n.toLocaleString('pt-BR'))); r.append(li);
  });
  if (!l.length) r.append(Object.assign(document.createElement('p'), { textContent: 'Ninguém ainda. Seja o primeiro!' }));
}
async function busca() {
  try { if (espera) await manda(); const v = await banco('GET', ''); lista = v && typeof v === 'object' ? v : {};
    const c = new Set(); await Promise.all(Object.keys(lista).filter(k => lista[k] && lista[k].s).map(async k => { if (await confere(k, lista[k].s)) c.add(k); })); chefes = c;
    if (adm) try { const r = await fetch(LUGAR.replace(/perfis$/, 'visitas') + '.json'), w = r.ok ? await r.json() : null; visitas = w && typeof w === 'object' ? w : {}; } catch (e) {}
    ranking(); online(); antes(); }
  catch (e) { aviso('Não consegui ver os perfis. Veja a internet!'); }
}
function abre() {
  document.querySelectorAll('.folha:not([hidden]) .ok').forEach(b => b.click());
  rascunho = null; aviso(''); meu(); modoAdm(); online(); window.carasNivel.medalhas(); window.carasMissao(); tela.hidden = false; $('pe').hidden = true; bt.setAttribute('aria-expanded', true); busca(); clearInterval(vez); vez = setInterval(busca, 15000);
}
function fecha() { if (tela.hidden) return; tela.hidden = true; $('pe').hidden = false; bt.setAttribute('aria-expanded', false); clearInterval(vez); }
bt.onclick = () => tela.hidden ? abre() : fecha(); $('okpf').onclick = fecha;
// os outros botões do jogo fecham os perfis antes de abrir a janela deles
document.addEventListener('click', e => { if (e.target.closest('#topo button,#pil,#bpp,#recado,#jogar,#juntos')) fecha(); }, true);
meu();
try { const v = localStorage.getItem('caras-adm'); if (v) confere(meuId(), v).then(ok => { if (ok) adm = v; }); } catch (e) {}
})();
