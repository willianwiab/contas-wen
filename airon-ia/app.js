/* =========================================================
   Airon IA · app.js

   Uma IA de verdade que roda DENTRO do aparelho. Ela não tem
   frases prontas: o cérebro (um modelo de linguagem) escreve
   cada resposta na hora, usando a placa de vídeo do aparelho
   (WebGPU) pelo WebLLM.

   Internet só é usada UMA vez, pra baixar o cérebro. Ele fica
   guardado no IndexedDB (e não no cache comum), porque os
   outros apps do site limpam o cache comum quando atualizam.

   Nome, foto, memórias e conversa ficam só neste aparelho
   (localStorage). Nada é enviado pra lugar nenhum. A única
   exceção é a Airon Pesquisa, que com internet consulta a
   Wikipédia com a pergunta que a pessoa escreveu.
   ========================================================= */
import * as I from './instrucoes.js';

const CHAVE = 'airon-ia-v1';
const $ = id => document.getElementById(id);
const icone = n => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;

/* As versões da Airon: cada uma é um cérebro de tamanho diferente. */
const VERSOES = {
  pro:    { nome: 'Airon Pro',    base: 'Qwen3-1.7B', modelo: 'Qwen3 1.7B', tamanho: '1 GB',   pensa: true, texto: 'Para celular e computador simples.' },
  mais:   { nome: 'Airon Pro+',   base: 'Qwen3-4B',   modelo: 'Qwen3 4B',   tamanho: '2,3 GB', pensa: true, texto: 'Mais inteligente. Para computador.' },
  max:    { nome: 'Airon Max',    base: 'Qwen3-8B',   modelo: 'Qwen3 8B',   tamanho: '4,6 GB', pensa: true, texto: 'A mais inteligente. Exige placa de vídeo com 6 GB ou mais.' },
  vision: { nome: 'Airon Vision', base: 'Phi-3.5-vision-instruct', modelo: 'Phi-3.5 Vision', tamanho: '2,8 GB', ve: true, texto: 'Enxerga imagens. Para computador forte.' },
};

const MODULOS = {
  chat: ['Chat inteligente', 'Conversa, responde perguntas e explica assuntos'],
  prog: ['Programador IA', 'Cria e corrige códigos'],
  web:  ['Airon Web', 'Cria sites e mostra funcionando'],
  app:  ['Airon App', 'Planeja aplicativos'],
  seg:  ['Airon Segurança', 'Analisa códigos suspeitos sem executar'],
  arq:  ['Airon Arquivos', 'Lê PDFs e documentos'],
  vis:  ['Airon Vision', 'Enxerga e analisa imagens'],
  live: ['Airon Live', 'Conversa por voz em tempo real'],
  trad: ['Airon Tradutor', 'Traduz idiomas'],
  pesq: ['Airon Pesquisa', 'Pesquisa aprofundada com fontes'],
};

/* ---------- o que fica guardado no aparelho ---------- */
const PADRAO = {
  pronto: false,                                   // já fez o teste do começo?
  eu: { nome: '', foto: '', idade: 0, faixa: 'adulto', usos: [] },
  ia: { nome: 'Airon', idioma: 'pt-BR', extra: '' },
  trabalho: false, modo: 'ajudar',
  memoria: [],          // { t, tipo: 'fato' | 'dito', topico, quando, teste? }  — a pessoa vê e apaga
  privada: [],          // { t }  — só a IA lê
  conversa: [],         // { de: 'eu' | 'ia', t, r?, p?, arq?, img? }
  antigas: [],          // conversas guardadas: { id, titulo, quando, msgs }
  versao: '', baixados: {},
  lembrarSozinha: true, falar: false, voz: 'menina', rapidez: 1,
  tr: { de: 'pt-BR', para: 'en-US' },
  site: '', codigo: '', desdeAnotar: 0,
};
let dados = ler();
function ler(){
  let g = {};
  try { g = JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch {}
  const d = { ...structuredClone(PADRAO), ...g, eu: { ...PADRAO.eu, ...g.eu }, ia: { ...PADRAO.ia, ...g.ia }, tr: { ...PADRAO.tr, ...g.tr } };
  // lembranças de antes de existirem os tópicos ganham um tópico e uma data
  for (const m of d.memoria){ m.topico ||= m.teste ? 'Sobre você' : I.TOPICO_GERAL; m.quando ||= Date.now(); }
  return d;
}
function guardar(){
  if (dados.conversa.length > 200) dados.conversa = dados.conversa.slice(-200);
  for (;;){
    try { localStorage.setItem(CHAVE, JSON.stringify(dados)); return; }
    catch {
      if (!dados.antigas.length){ avisar('Não consegui guardar: o aparelho está sem espaço.'); return; }
      dados.antigas.shift();     // sem espaço: abre mão da conversa antiga mais velha e tenta de novo
    }
  }
}

/* ---------- ajudas pequenas ---------- */
const escapar = t => t.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* Deixa **negrito**, `código` e blocos de código bonitos, sem deixar HTML da IA entrar na página. */
function bonito(t){
  return t.split('```').map((p, i) => i % 2
    ? `<pre>${escapar(p.replace(/^[a-z0-9]*\n/i, ''))}</pre>`
    : escapar(p).replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>').replace(/`([^`\n]+)`/g, '<code>$1</code>')).join('');
}
let horaToast = null;
function avisar(texto){
  let t = $('toast');
  if (!t){ t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); }
  (document.querySelector('dialog[open]') || document.body).append(t);
  t.textContent = texto; t.hidden = false;
  clearTimeout(horaToast); horaToast = setTimeout(() => { t.hidden = true; }, 5500);
}
async function copiar(texto){
  if (!texto) return;
  try { await navigator.clipboard.writeText(texto); avisar('Copiado.'); } catch { avisar('Não consegui copiar.'); }
}
function baixar(texto, nome, tipo){
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([texto], { type: tipo })); a.download = nome;
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
function pintarFoto(el, quem){
  el.textContent = '';
  const i = new Image(); i.alt = '';
  if (quem === 'ia') i.src = 'avatar.svg';
  else if (dados.eu.foto) i.src = dados.eu.foto;
  else { el.textContent = (dados.eu.nome.trim()[0] || 'V').toUpperCase(); return; }
  el.append(i);
}
/* Diminui uma imagem pra caber no lado pedido e devolve como texto (data URL). */
function encolher(arquivo, lado, quadrada){
  return new Promise((ok, erro) => {
    const img = new Image();
    img.onload = () => {
      const tela = document.createElement('canvas');
      if (quadrada){
        const m = Math.min(img.width, img.height); tela.width = tela.height = lado;
        tela.getContext('2d').drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, lado, lado);
      } else {
        const f = Math.min(1, lado / Math.max(img.width, img.height));
        tela.width = Math.round(img.width * f); tela.height = Math.round(img.height * f);
        tela.getContext('2d').drawImage(img, 0, 0, tela.width, tela.height);
      }
      URL.revokeObjectURL(img.src); ok(tela.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = () => { URL.revokeObjectURL(img.src); erro(new Error('imagem')); };
    img.src = URL.createObjectURL(arquivo);
  });
}

/* =========================================================
   O CÉREBRO
   ========================================================= */
let webllm = null, motor = null, versaoLigada = '';
let ligando = false, trocando = false, ocupada = false, querParar = false;
let temGPU = null, temF16 = false;
let fundo = null;     // tarefa silenciosa rodando (guardar lembrança, anotação particular)

async function verGPU(){
  if (temGPU !== null) return temGPU;
  temGPU = false;
  try {
    const placa = navigator.gpu && await navigator.gpu.requestAdapter();
    if (placa){ temGPU = true; temF16 = placa.features.has('shader-f16'); }
  } catch {}
  return temGPU;
}
const idDe = v => `${VERSOES[v].base}-${temF16 ? 'q4f16_1' : 'q4f32_1'}-MLC`;
const ajuste = () => ({ ...webllm.prebuiltAppConfig, cacheBackend: 'indexeddb' });
async function pegarMotor(){ webllm ??= await import('./web-llm-0.2.84.js'); return webllm; }
async function jaBaixada(v){
  if (!dados.baixados[idDe(v)]) return false;
  try { await pegarMotor(); return await webllm.hasModelInCache(idDe(v), ajuste()); } catch { return false; }
}
/* A versão mais forte que dá pra recomendar com segurança. O navegador não conta quanta memória de vídeo
   o aparelho tem, então o Airon Max nunca vem marcado sozinho: quem tem placa forte escolhe ele na mão. */
function maxima(){
  return (/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) || (navigator.deviceMemory || 8) < 8) ? 'pro' : 'mais';
}

let baixandoOutra = '';     // versão nova baixando enquanto a atual continua ligada e respondendo
let falhaAoLigar = null;    // { v, texto }: a última versão que não conseguiu ligar, pra explicar na tela

/* Liga uma versão. Se já existe uma ligada e a nova ainda precisa baixar, a atual continua funcionando
   durante o download; a troca só acontece na hora de carregar a nova na placa de vídeo. Se a nova não
   conseguir ligar, a Airon volta sozinha pra que estava ligada. */
async function ligar(v){
  if (ligando || baixandoOutra || ocupada) return;
  await liberar();
  const id = idDe(v), tinha = await jaBaixada(v), antigo = motor, antes = versaoLigada;
  const emSegundoPlano = !!antigo && !tinha && antes !== v;
  trocando = false; falhaAoLigar = null;
  if (emSegundoPlano) baixandoOutra = v; else ligando = true;
  const barra = $('barraBaixar'), aviso = $('ligarAviso'), nome = VERSOES[v].nome;
  $('btLigar').hidden = true; $('versoes').hidden = true; barra.hidden = false; barra.value = 0;
  $('ligarTitulo').textContent = tinha ? `Ligando o ${nome}` : `Baixando o ${nome} (${VERSOES[v].tamanho})`;
  $('ligarTexto').textContent = tinha ? 'Não precisa apertar nada: o cérebro é carregado na placa de vídeo toda vez que a página abre. Você já pode escrever; a mensagem vai assim que ela estiver pronta.'
    : emSegundoPlano ? `Pode continuar usando o ${VERSOES[antes].nome} enquanto baixa. Deixe esta página aberta: quando terminar, a Airon troca sozinha.`
    : 'É só desta vez. Deixe esta página aberta até terminar. Depois a Airon funciona sem internet.';
  aviso.textContent = ''; $('ligar').hidden = false; pintarSelos();

  let soltando = null, falhou = false;
  /* Desliga a versão antiga pra dar lugar à nova na placa de vídeo. Daqui em diante as mensagens esperam na fila. */
  const soltarAntigo = () => soltando ??= (async () => {
    ligando = true; baixandoOutra = ''; pintarSelos();
    if (ocupada){ querParar = true; parar(); for (let i = 0; i < 50 && ocupada; i++) await new Promise(r => setTimeout(r, 100)); }
    await liberar();
    motor = null; versaoLigada = '';
    try { await antigo.unload(); } catch {}
  })();
  try {
    await pegarMotor();
    if (antigo && !emSegundoPlano) await soltarAntigo();
    const novoMotor = await webllm.CreateMLCEngine(id, { appConfig: ajuste(), initProgressCallback: r => {
      if (falhou) return;        // já falhou: não deixa a porcentagem cobrir o aviso do erro
      if (/^Loading|shader/i.test(r.text || '')){
        if (antigo) soltarAntigo();
        $('ligarTitulo').textContent = `Ligando o ${nome}`; $('ligarTexto').textContent = 'Download completo. Agora o cérebro está sendo carregado na placa de vídeo.';
      }
      barra.value = r.progress || 0; aviso.textContent = Math.round((r.progress || 0) * 100) + '%';
    } });
    if (antigo) await soltarAntigo();
    motor = novoMotor; versaoLigada = v; dados.baixados[id] = true;
    if (v !== 'vision') dados.versao = v;
    guardar();
    try { navigator.storage?.persist?.(); } catch {}
    if (!tinha) avisar(`${nome} guardado. Agora ele funciona sem internet.`);
  } catch (e) {
    console.error(e); falhou = true;
    if (soltando) await soltando;                       // a antiga já foi desligada (ou está sendo)
    if (!soltando && antigo){ motor = antigo; versaoLigada = antes; }   // falhou ainda baixando: a antiga nem chegou a sair
    else { motor = null; versaoLigada = ''; }
    const m = String(e && (e.name + ' ' + e.message) || e);
    aviso.textContent = !navigator.onLine && !tinha ? 'Sem internet. Para baixar o cérebro pela primeira vez é preciso internet.'
      : /quota|space|storage/i.test(m) ? 'Faltou espaço no aparelho. Tente uma versão menor.'
      : `Não deu para ligar o ${nome}. Tente de novo ou escolha uma versão menor.`;
    falhaAoLigar = { v, texto: aviso.textContent };
  }
  ligando = false; baixandoOutra = '';
  // a troca falhou depois de desligar a versão antiga: volta pra ela, que já está guardada no aparelho
  if (falhou && !motor && antes && antes !== v){
    avisar(`Não deu para ligar o ${nome} neste aparelho. Voltando para o ${VERSOES[antes].nome}.`);
    await ligar(antes);
    falhaAoLigar ??= { v, texto: `Não deu para ligar o ${nome} neste aparelho.` };
    pintarVision();
    return;
  }
  const erro = falhou ? aviso.textContent : '';
  await pintarLigar();
  if (erro){ if (motor) avisar(erro); else $('ligarAviso').textContent = erro; }
  pintarSelos(); pintarBotoes(); pintarVision();
  // a mensagem que esperava a Airon ligar: manda agora, ou devolve pro campo se não deu pra ligar
  const f = naFila; naFila = null;
  if (f && motor) enviar(f.texto, f.origem);
  else if (f && f.origem !== 'voz' && !$('entrada').value) $('entrada').value = f.texto;
}

/* Depois de travar numa versão pesada: desliga o que sobrou dela e liga o Airon Pro. */
async function trocarParaLeve(){
  if (ocupada || ligando || baixandoOutra) return;
  await liberar();
  const antigo = motor; motor = null; versaoLigada = ''; motorSuspeito = false;
  try { await antigo?.unload(); } catch {}
  dados.versao = 'pro'; guardar(); pintarSelos();
  ligar('pro');
}

/* Pede um texto pro cérebro. O texto chega aos pedaços, e aCada recebe o que já saiu. */
async function gerar(mensagens, opcoes = {}, aCada){
  const { pensar, ...resto } = opcoes;
  const pedido = { messages: mensagens, stream: true, temperature: 0.7, top_p: 0.9, max_tokens: 700, ...resto };
  if (VERSOES[versaoLigada]?.pensa) pedido.extra_body = { enable_thinking: !!pensar };
  let texto = '';
  const fluxo = await motor.chat.completions.create(pedido);
  for await (const p of fluxo){
    const d = p.choices[0]?.delta?.content;
    if (d){ texto += d; aCada?.(texto); }
  }
  return texto;
}
function parar(){ try { motor?.interruptGenerate(); } catch {} }
/* Quando a placa de vídeo fica sem memória, ela solta o cérebro e o motor fica inutilizável ("Object has already
   been disposed"). O jeito é criar o motor de novo, a partir do que já está guardado no aparelho. */
let motorSuspeito = false, travadas = 0;
async function religar(){
  const v = versaoLigada, antigo = motor;
  motor = null;
  try { await antigo?.unload(); } catch {}
  motor = await webllm.CreateMLCEngine(idDe(v), { appConfig: ajuste() });
  motorSuspeito = false;
}
const semCerebro = () => {
  if (motor) return false;
  avisar(ligando ? 'A Airon ainda está ligando. Espere a barra terminar.' : 'Ligue a Airon primeiro, no cartão do topo.');
  return true;
};
let naFila = null;    // mensagem mandada enquanto a Airon ligava: vai sozinha quando ela ficar pronta
function erroDaIA(e){
  console.error(e); motorSuspeito = true;
  avisar(/ContextWindow|context window/i.test(String(e && (e.name + e.message)))
    ? 'Ficou grande demais para o cérebro. Comece uma conversa nova ou mande um texto menor.'
    : 'A Airon travou. Tente de novo. Se continuar, troque para uma versão menor nos Ajustes.');
}
/* Tarefas silenciosas esperam a vez; quando a pessoa pede algo, elas param e saem da frente. */
function emFundo(fn){
  if (fundo || ocupada || !motor) return;
  fundo = (async () => { try { await fn(); } catch {} })().finally(() => { fundo = null; });
}
async function liberar(){ if (fundo){ parar(); try { await fundo; } catch {} } }
/* Roda um pedido da pessoa: uma coisa de cada vez. */
async function trabalho(fn){
  if (ocupada || ligando || semCerebro()) return;
  await liberar();
  ocupada = true; querParar = false; pintarBotoes();
  try {
    if (motorSuspeito) await religar();      // o último pedido travou: começa com o motor refeito
    await fn();
  } catch (e) { erroDaIA(e); }
  ocupada = false; pintarBotoes();
}
/* Escreve a resposta dentro de uma caixa de saída, aparecendo aos poucos. */
async function escreverEm(caixa, mensagens, opcoes){
  caixa.textContent = ''; caixa.classList.add('escrevendo');
  try {
    const r = (await gerar(mensagens, opcoes, t => { caixa.innerHTML = bonito(t); })).trim();
    caixa.innerHTML = bonito(r); caixa.dataset.texto = r;
    return r;
  } finally { caixa.classList.remove('escrevendo'); }
}

/* =========================================================
   CHAT INTELIGENTE
   ========================================================= */
const IDEIAS = ['Explique por que o céu é azul', 'Me ajude a estudar frações', 'Invente uma história curta de um gato astronauta', 'Me ensine três palavras em inglês'];
let anexo = null;      // { tipo: 'arq', nome, texto } ou { tipo: 'img', nome, cheia, mini }
let velocidade = null; // como foi a última resposta: { porSegundo, comecou, versao }

/* As boas-vindas da tela vazia mudam a cada vez. {n} vira ", Nome" (ou nada) e {ia} vira o nome da IA. */
const SAUDACOES = [
  'Olá{n}. Eu sou {ia}.',
  'Boas-vindas{n}!',
  '{hora}{n}!',
  'Que bom ter você aqui{n}!',
  'Oi{n}! Aqui é {ia}.',
  'É um prazer falar com você{n}.',
  '{hora}{n}. {ia} à disposição.',
  'Tudo pronto por aqui{n}!',
];
const SAUDACOES_DE_VOLTA = ['Que bom que você voltou{n}!', 'Bom te ver de novo{n}!', 'Olá de novo{n}. {ia} por aqui.'];
const CONVITES = [
  'O que vamos fazer hoje?',
  'Em que posso ajudar?',
  'Por onde começamos?',
  'Pergunte, crie, traduza ou pesquise: é só escrever.',
  'Pode falar comigo por texto ou por voz.',
  'Tem dez módulos esperando por você no menu.',
  'Conte uma ideia e eu ajudo a tirar do papel.',
];
let ultimaSaudacao = '', ultimoConvite = '';
const sortear = (lista, anterior) => { const l = lista.filter(x => x !== anterior); return l[Math.floor(Math.random() * l.length)]; };
function saudar(){
  const h = new Date().getHours(), hora = h < 5 ? 'Boa noite' : h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
  const jaVeio = dados.privada.length > 0 || dados.memoria.some(m => !m.teste);
  ultimaSaudacao = sortear(jaVeio ? [...SAUDACOES, ...SAUDACOES_DE_VOLTA] : SAUDACOES, ultimaSaudacao);
  ultimoConvite = sortear(CONVITES, ultimoConvite);
  const nome = dados.eu.nome.trim();
  return { titulo: ultimaSaudacao.replace('{n}', nome ? ', ' + nome : '').replace('{hora}', hora).replace('{ia}', dados.ia.nome || 'Airon'), convite: ultimoConvite };
}

function rolar(){ const c = $('conversa'); c.scrollTop = c.scrollHeight; }
function pintarBolhaIA(bolha, texto, pensou, escrevendo){
  bolha.textContent = '';
  if (pensou){
    const d = document.createElement('details'); d.className = 'pensou'; d.open = !!escrevendo && !texto;
    const s = document.createElement('summary'); s.textContent = escrevendo && !texto ? 'Pensando…' : 'Ver o raciocínio';
    const p = document.createElement('div'); p.textContent = pensou;
    d.append(s, p); bolha.append(d);
  }
  const corpo = document.createElement('div'); corpo.innerHTML = bonito(texto); bolha.append(corpo);
}
function acoesDaBolha(bolha, texto){
  const d = document.createElement('div'); d.className = 'acoes';
  const o = document.createElement('button'); o.className = 'mini-botao'; o.title = 'Ouvir'; o.setAttribute('aria-label', 'Ouvir a resposta'); o.innerHTML = icone('som');
  o.onclick = () => falar(texto, dados.ia.idioma);
  const c = document.createElement('button'); c.className = 'mini-botao'; c.title = 'Copiar'; c.setAttribute('aria-label', 'Copiar a resposta'); c.innerHTML = icone('copiar');
  c.onclick = () => copiar(texto);
  d.append(o, c); bolha.append(d);
}
function pintarReacao(bolha, r){
  bolha.querySelector('.reacao')?.remove();
  if (!r) return;
  const s = document.createElement('span'); s.className = 'reacao'; s.textContent = r; s.title = 'Reação da IA'; bolha.append(s);
}
function fazerLinha(m){
  const l = document.createElement('div'); l.className = 'linha ' + m.de;
  const f = document.createElement('div'); f.className = 'foto'; pintarFoto(f, m.de);
  const b = document.createElement('div'); b.className = 'bolha';
  if (m.de === 'ia'){ pintarBolhaIA(b, m.t, m.p); if (m.t) acoesDaBolha(b, m.t); }
  else {
    if (m.img){ const i = new Image(); i.src = m.img; i.alt = 'Imagem enviada'; i.className = 'mini'; b.append(i); }
    if (m.arq){ const a = document.createElement('div'); a.className = 'anexo'; a.innerHTML = icone('arquivo'); a.append(m.arq.nome); b.append(a); }
    b.append(m.t);
    pintarReacao(b, m.r);
  }
  l.append(f, b);
  return l;
}
function pintarConversa(){
  const c = $('conversa'); c.textContent = '';
  if (!dados.conversa.length){
    const v = document.createElement('div'); v.className = 'vazio';
    const logo = new Image(); logo.src = 'logo.webp'; logo.alt = '';
    const s = saudar();
    const h = document.createElement('h2'); h.textContent = s.titulo;
    const p = document.createElement('p');
    p.textContent = s.convite + ' Eu rodo neste aparelho, sem internet. Posso errar, então confira o que for importante.';
    const i = document.createElement('div'); i.className = 'ideias';
    for (const t of IDEIAS){ const b = document.createElement('button'); b.className = 'ideia'; b.textContent = t; b.onclick = () => enviar(t); i.append(b); }
    v.append(logo, h, p, i); c.append(v); return;
  }
  for (const m of dados.conversa) c.append(fazerLinha(m));
  rolar();
}
/* ---------- conversas antigas ---------- */
/* Guarda a conversa de agora na lista das antigas (só o texto, pra caber muitas). */
function arquivarConversa(){
  if (!dados.conversa.length) return;
  const primeira = dados.conversa.find(m => m.de === 'eu');
  const titulo = (primeira?.t || primeira?.arq?.nome || 'Conversa').replace(/\s+/g, ' ').slice(0, 70);
  const msgs = dados.conversa.slice(-120).map(m => { const c = { de: m.de, t: m.t }; if (m.r) c.r = m.r; if (m.arq) c.arq = { nome: m.arq.nome, texto: '' }; return c; });
  dados.antigas.push({ id: Date.now(), titulo, quando: Date.now(), msgs });
  if (dados.antigas.length > 30) dados.antigas.shift();
  dados.conversa = []; dados.desdeAnotar = 0;
}
function abrirAntiga(id){
  const a = dados.antigas.find(x => x.id === id);
  if (!a || ocupada) return;
  dados.antigas = dados.antigas.filter(x => x !== a);
  arquivarConversa();                 // a conversa de agora vai pra lista antes de trocar
  dados.conversa = a.msgs; guardar();
  $('dAntigas').close(); pintarConversa();
}
function pintarAntigas(){
  const l = $('anLista'); l.textContent = '';
  $('anApagar').hidden = !dados.antigas.length;
  if (!dados.antigas.length){ const p = document.createElement('p'); p.className = 'sem'; p.textContent = 'Ainda não há conversas antigas. Quando você começar uma conversa nova, a anterior aparece aqui.'; l.append(p); return; }
  for (const a of [...dados.antigas].reverse()){
    const d = document.createElement('div'); d.className = 'lembranca antiga';
    const b = document.createElement('button'); b.className = 'abrir';
    const t = document.createElement('b'); t.textContent = a.titulo;
    const q = document.createElement('small'); q.textContent = `${new Date(a.quando).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })} · ${a.msgs.length} mensagens`;
    b.append(t, q); b.onclick = () => abrirAntiga(a.id);
    const x = document.createElement('button'); x.innerHTML = icone('fechar'); x.setAttribute('aria-label', 'Apagar a conversa: ' + a.titulo);
    x.onclick = () => { dados.antigas = dados.antigas.filter(y => y !== a); guardar(); pintarAntigas(); };
    d.append(b, x); l.append(d);
  }
}

function pintarModos(){
  const c = $('modos'); c.textContent = '';
  for (const [k, m] of Object.entries(I.MODOS)){
    const b = document.createElement('button'); b.type = 'button'; b.className = 'modo' + (dados.modo === k ? ' ligado' : '');
    b.textContent = m.nome; b.title = m.dica; b.setAttribute('aria-pressed', dados.modo === k);
    b.onclick = () => { dados.modo = k; guardar(); pintarModos(); };
    c.append(b);
  }
}
function pintarAnexo(){
  $('pendente').hidden = !anexo;
  if (anexo) $('pendenteNome').textContent = anexo.nome;
}

/* Manda uma mensagem e devolve a resposta. origem 'voz' vem do Airon Live. */
async function enviar(texto, origem){
  texto = (texto || '').trim();
  if ((!texto && !anexo) || ocupada) return '';
  if (ligando){
    naFila = { texto, origem };
    avisar('A Airon ainda está ligando. Sua mensagem vai sozinha assim que ela estiver pronta.');
    return '';
  }
  if (semCerebro()) return '';
  if (anexo?.tipo === 'img' && !VERSOES[versaoLigada].ve){ avisar('Esta versão não enxerga imagens. Abra o Airon Vision para ligar o cérebro que enxerga.'); return ''; }
  await liberar();
  ocupada = true; querParar = false; pintarBotoes();
  const c = $('conversa');
  if (!dados.conversa.length) c.textContent = '';
  const minha = { de: 'eu', t: texto };
  let imagemCheia = '';
  if (anexo?.tipo === 'arq') minha.arq = { nome: anexo.nome, texto: anexo.texto };
  if (anexo?.tipo === 'img'){ minha.img = anexo.mini; imagemCheia = anexo.cheia; }
  anexo = null; pintarAnexo();
  dados.conversa.push(minha); guardar();
  const minhaLinha = fazerLinha(minha); c.append(minhaLinha); rolar();
  const pedido = I.pedidoDeLembrar(texto);
  const pedida = pedido ? lembrar(pedido, 'dito') : null;

  let resposta = '', pensou = '';
  const voz = origem === 'voz', modo = I.MODOS[dados.modo] || I.MODOS.ajudar;
  const pensaSozinho = !!VERSOES[versaoLigada].pensa, pensar = dados.modo === 'pensar' && pensaSozinho && !voz;

  // O balão da IA aparece na hora, contando os segundos, pra pessoa ver que ela está pensando.
  const linha = fazerLinha({ de: 'ia', t: '' }), bolha = linha.querySelector('.bolha');
  const espera = document.createElement('small'); espera.className = 'espera'; espera.textContent = 'Pensando…';
  bolha.append(espera); bolha.classList.add('escrevendo'); c.append(linha); rolar();
  const inicio = performance.now(); let primeiroPedaco = 0, pedacos = 0;
  const relogio = setInterval(() => {
    const seg = Math.round((performance.now() - inicio) / 1000);
    espera.textContent = seg < 20 ? `Pensando… ${seg} s` : `Pensando… ${seg} s. Esta versão é pesada para este aparelho: a resposta vai sair, só demora.`;
  }, 1000);
  const responder = async () => {
    const mensagens = [{ role: 'system', content: I.comoSer(dados, { voz, pensaSozinho }) }, ...I.memoriaComoConversa(dados, texto), ...I.historico(dados.conversa)];
    if (imagemCheia){
      const ultima = mensagens[mensagens.length - 1];
      ultima.content = [{ type: 'image_url', image_url: { url: imagemCheia } }, { type: 'text', text: ultima.content || 'Descreva esta imagem.' }];
    }
    const cabe = I.quantoCabe(mensagens, pensar ? 1500 : modo.max);
    const bruto = await gerar(mensagens, { temperature: modo.temp, max_tokens: cabe, pensar }, t => {
      if (!primeiroPedaco){ primeiroPedaco = performance.now(); clearInterval(relogio); }
      pedacos++;
      const s = I.separarPensamento(t); pintarBolhaIA(bolha, s.resposta, s.pensou, true); rolar();
    });
    const s = I.separarPensamento(bruto); resposta = s.resposta.trim(); pensou = s.pensou;
  };
  const avisoNaBolha = t => { bolha.textContent = ''; const m = document.createElement('small'); m.className = 'espera'; m.textContent = t; bolha.append(m); return m; };
  try {
    try {
      if (motorSuspeito) await religar();
      await responder();
    } catch (e) {
      // travou: religa o cérebro e tenta mais uma vez, sem a pessoa precisar fazer nada
      console.error(e); clearInterval(relogio); primeiroPedaco = 0; pedacos = 0;
      avisoNaBolha('A placa de vídeo soltou o cérebro. Religando e tentando de novo…');
      await religar();
      await responder();
    }
    if (resposta){
      travadas = 0;
      pintarBolhaIA(bolha, resposta, pensou); acoesDaBolha(bolha, resposta);
      const dela = { de: 'ia', t: resposta }; if (pensou) dela.p = pensou.slice(0, 3000);
      dados.conversa.push(dela); dados.desdeAnotar++; guardar();
    } else if (querParar) linha.remove();
    else avisoNaBolha('Não consegui escrever a resposta desta vez. Mande a mensagem de novo.');
  } catch (e) {
    // travou duas vezes seguidas: o erro fica escrito na conversa, com o detalhe técnico e a saída
    erroDaIA(e); travadas++;
    const nome = VERSOES[versaoLigada]?.nome || 'cérebro', pesada = versaoLigada === 'mais' || versaoLigada === 'max' || versaoLigada === 'vision';
    const m = avisoNaBolha(`A Airon travou e não respondeu. ${pesada ? `O ${nome} parece pesado demais para a placa de vídeo deste aparelho. ` : 'Tente de novo. '}Detalhe: ${String(e && (e.name ? e.name + ': ' : '') + (e.message || e)).slice(0, 160)}`);
    if (pesada){
      const b = document.createElement('button'); b.className = 'botao forte'; b.style.cssText = 'display:flex;margin-top:10px'; b.textContent = 'Trocar para o Airon Pro (mais leve)';
      b.onclick = () => { b.disabled = true; trocarParaLeve(); };
      m.after(b);
    }
  }
  clearInterval(relogio); bolha.classList.remove('escrevendo'); rolar();
  ocupada = false; pintarBotoes();
  if (!resposta) return '';

  // versão pesada demais pro aparelho: avisa uma vez só
  const porSegundo = primeiroPedaco ? pedacos / Math.max(0.5, (performance.now() - primeiroPedaco) / 1000) : 0;
  velocidade = { porSegundo, comecou: (primeiroPedaco - inicio) / 1000, versao: versaoLigada };
  if (pedacos >= 15 && porSegundo < 4 && !dados.avisouLenta && versaoLigada !== 'pro'){
    dados.avisouLenta = true; guardar();
    const chip = document.createElement('div'); chip.className = 'lembrei';
    chip.textContent = `O ${VERSOES[versaoLigada].nome} está lento neste aparelho. O Airon Pro é mais leve e responde mais rápido: troque em Ajustes, na parte Versão.`;
    c.append(chip); rolar();
  }
  if (dados.falar && !voz) falar(resposta, dados.ia.idioma);

  // Depois de responder, em silêncio: a reação com emoji, a lembrança e a anotação particular.
  emFundo(async () => {
    if (!dados.trabalho && !voz && texto){
      const r = I.arrumarReacao(await gerar(I.mensagensReagir(texto), { temperature: 0, max_tokens: 6 }));
      if (r){ minha.r = r; guardar(); pintarReacao(minhaLinha.querySelector('.bolha'), r); }
    }
    if (pedida){     // "lembra que…": o texto fica como a pessoa escreveu; o cérebro só escolhe o tópico
      const a = I.arrumarLembranca(await gerar(I.mensagensLembrar(pedido, topicosQueExistem()), { temperature: 0, max_tokens: 40 }));
      if (a){ pedida.topico = mesmoTopico(a.topico); guardar(); }
    } else if (dados.lembrarSozinha && I.temPistaDeFato(texto)){
      const a = I.arrumarLembranca(await gerar(I.mensagensLembrar(texto, topicosQueExistem()), { temperature: 0, max_tokens: 40 }));
      if (a) lembrar(a.fato, a.dito ? 'dito' : 'fato', a.topico);
    }
    if (dados.desdeAnotar >= 3){
      const nota = I.arrumarAnotacao(await gerar(I.mensagensAnotar(dados), { temperature: 0.5, max_tokens: 60 }));
      dados.desdeAnotar = 0;
      if (nota){ dados.privada.push({ t: nota }); if (dados.privada.length > 20) dados.privada.shift(); }
      guardar();
    }
  });
  return resposta;
}

/* =========================================================
   MEMÓRIAS
   ========================================================= */
/* Os tópicos que existem, do mais mexido pro menos. */
function topicosQueExistem(){
  const vistos = new Map();
  for (const m of dados.memoria) vistos.set(m.topico, Math.max(vistos.get(m.topico) || 0, m.quando || 0));
  return [...vistos.entries()].sort((x, y) => y[1] - x[1]).map(x => x[0]);
}
/* "bichos" e "Bichos" são o mesmo tópico: reaproveita o nome que já existe. */
const mesmoTopico = t => topicosQueExistem().find(x => I.simples(x) === I.simples(t)) || I.arrumarTopico(t);
function quandoFoi(ts){
  const dia = d => new Date(d).setHours(0, 0, 0, 0), dif = Math.round((dia(Date.now()) - dia(ts)) / 864e5);
  return dif <= 0 ? 'hoje' : dif === 1 ? 'ontem' : dif === 2 ? 'anteontem' : new Date(ts).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' });
}
function lembrar(texto, tipo, topico){
  texto = texto.trim().slice(0, 160);
  const s = I.simples(texto);
  if (!s || dados.memoria.some(m => I.simples(m.t) === s)) return null;
  const nova = { t: texto, tipo, topico: mesmoTopico(topico || I.TOPICO_GERAL), quando: Date.now() };
  dados.memoria.push(nova);
  if (dados.memoria.length > 120) dados.memoria.shift();
  guardar();
  const chip = document.createElement('div'); chip.className = 'lembrei';
  chip.textContent = `Guardado na memória (${nova.topico}): ${texto} `;
  const b = document.createElement('button'); b.textContent = 'desfazer';
  b.onclick = () => { dados.memoria = dados.memoria.filter(m => m !== nova); guardar(); chip.remove(); };
  chip.append(b); $('conversa').append(chip); rolar();
  return nova;
}

/* A tela da memória: a lista de tópicos, e dentro de cada um as lembranças dele. */
let topicoAberto = '';
function pintarMemoria(){
  $('meSozinha').checked = dados.lembrarSozinha;
  const topicos = topicosQueExistem();
  if (topicoAberto && !topicos.includes(topicoAberto)) topicoAberto = '';
  $('meTopicos').hidden = !!topicoAberto; $('meDentro').hidden = !topicoAberto;
  if (topicoAberto){
    const dele = dados.memoria.filter(m => m.topico === topicoAberto);
    $('meTopicoNome').textContent = topicoAberto;
    $('meTopicoData').textContent = `${dele.length} ${dele.length === 1 ? 'lembrança' : 'lembranças'} · atualizado ${quandoFoi(Math.max(...dele.map(m => m.quando)))}`;
    const l = $('meFatos'); l.textContent = '';
    for (const m of dele){
      const li = document.createElement('li');
      const t = document.createElement('span'); t.textContent = m.tipo === 'dito' ? `Você contou: "${m.t}"` : m.t;
      const b = document.createElement('button'); b.innerHTML = icone('fechar'); b.setAttribute('aria-label', 'Esquecer: ' + m.t);
      b.onclick = () => { dados.memoria = dados.memoria.filter(x => x !== m); guardar(); pintarMemoria(); };
      li.append(t, b); l.append(li);
    }
    return;
  }
  const l = $('meLista'); l.textContent = '';
  if (!topicos.length){ const p = document.createElement('p'); p.className = 'sem'; p.textContent = 'Ainda não há lembranças. Conte algo sobre você no chat e a IA guarda aqui, separado por tópico.'; l.append(p); }
  for (const nome of topicos){
    const dele = dados.memoria.filter(m => m.topico === nome), ultima = dele[dele.length - 1];
    const b = document.createElement('button'); b.className = 'topico';
    const n = document.createElement('b'); n.textContent = nome;
    const r = document.createElement('span'); r.textContent = dele.length > 1 ? `${ultima.t} (e mais ${dele.length - 1})` : ultima.t;
    const q = document.createElement('small'); q.textContent = 'Atualizado ' + quandoFoi(Math.max(...dele.map(m => m.quando)));
    b.append(n, r, q); b.onclick = () => { topicoAberto = nome; pintarMemoria(); };
    l.append(b);
  }
  const lista = $('meTopicosLista'); lista.textContent = ''; for (const t of topicos) lista.append(new Option(t));
  $('meEsquecer').hidden = !dados.memoria.length;
  const n = dados.privada.length;
  $('mePrivada').textContent = `A IA escreve anotações só para ela, para conversar melhor com você. Só ela lê. Agora tem ${n} ${n === 1 ? 'anotação' : 'anotações'}. Você não vê o conteúdo aqui, mas pode apagar tudo quando quiser. Ela fica neste aparelho sem senha: quem souber usar as ferramentas do navegador consegue achar.`;
}

/* =========================================================
   VOZ
   ========================================================= */
const MENINA = /maria|francisca|luciana|fernanda|let[ií]cia|vit[oó]ria|helena|thalita|female|femin|google portugu[eê]s|samantha|zira|susan|karen|monica|paulina|am[eé]lie|alice|anna|kyoko|google (us english|español|français|italiano|deutsch)/i;
const MENINO = /daniel|ant[oô]nio|felipe|ricardo|male\b|mascul|david|mark|george|jorge|diego|thomas|luca|google uk english male/i;
function vozesDe(c){
  if (!('speechSynthesis' in window)) return [];
  const iguais = v => v.lang.replace('_', '-').toLowerCase();
  const todas = speechSynthesis.getVoices().filter(v => iguais(v).startsWith(c.slice(0, 2).toLowerCase()));
  const exatas = todas.filter(v => iguais(v) === c.toLowerCase());
  return exatas.length ? exatas : todas;
}
/* Escolhe a voz de menina ou de menino. Se o aparelho não tiver uma, muda o tom da que existe. */
function escolherVoz(c){
  const vs = vozesDe(c), menino = dados.voz === 'menino';
  const doTipo = vs.filter(v => (menino ? MENINO : MENINA).test(v.name) && !(menino ? MENINA : MENINO).test(v.name));
  const lista = doTipo.length ? doTipo : vs;
  return { voz: lista.find(v => v.localService) || lista[0] || null, tom: doTipo.length ? 1 : (menino ? 0.75 : 1.2) };
}
function falar(texto, c, aoFim){
  if (!('speechSynthesis' in window)){ avisar('Este navegador não fala em voz alta.'); aoFim?.(); return; }
  speechSynthesis.cancel();
  const limpo = texto.replace(/```[\s\S]*?```/g, ' ').replace(/[*_`#]/g, '').replace(/\p{Extended_Pictographic}/gu, '').trim();
  if (!limpo){ aoFim?.(); return; }
  const u = new SpeechSynthesisUtterance(limpo), e = escolherVoz(c);
  u.lang = c; u.rate = dados.rapidez; u.pitch = e.tom; if (e.voz) u.voice = e.voz;
  let acabou = false; const fim = () => { if (!acabou){ acabou = true; aoFim?.(); } };
  u.onend = fim; u.onerror = fim;
  speechSynthesis.speak(u);
}

let escuta = null;
/* Ouve a pessoa pelo microfone. Devolve false se não conseguiu nem começar. */
async function ouvir(c, botao, aoTexto, aoFim){
  if (escuta){ escuta.stop(); return true; }
  const R = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!R){ avisar('Este navegador não ouve a voz. Use o microfone do teclado do celular.'); return false; }
  const r = new R(); r.lang = c; r.interimResults = true; r.continuous = false;
  let noAparelho = false;
  try {   // navegadores novos conseguem ouvir sem internet, com um pacote do idioma
    if (R.available){
      const s = await R.available({ langs: [c], processLocally: true });
      if (s === 'available'){ r.processLocally = true; noAparelho = true; }
      else if (s === 'downloadable' && navigator.onLine) Promise.resolve(R.install?.({ langs: [c], processLocally: true })).catch(() => {});
    }
  } catch {}
  if (!noAparelho && !navigator.onLine){ avisar('Neste navegador, ouvir a voz precisa de internet. Sem internet, escreva ou use o microfone do teclado.'); return false; }
  let final = '';
  r.onresult = e => { let t = ''; for (const res of e.results) t += res[0].transcript; final = t; aoTexto(t); };
  r.onerror = e => {
    const m = { 'not-allowed': 'Preciso da permissão do microfone.', 'service-not-allowed': 'Preciso da permissão do microfone.',
      'network': 'Neste navegador, ouvir a voz precisa de internet. Escreva ou use o microfone do teclado.',
      'language-not-supported': 'Este navegador não ouve esse idioma.' }[e.error];
    if (m) avisar(m);
  };
  r.onend = () => { escuta = null; botao.classList.remove('ouvindo'); aoFim(final.trim()); };
  try { r.start(); escuta = r; botao.classList.add('ouvindo'); return true; } catch { avisar('Não consegui ligar o microfone.'); return false; }
}

/* ---------- Airon Live: ouve, responde falando e volta a ouvir ---------- */
let liveLigado = false;
function pintarLive(estado){
  $('lvEstado').textContent = estado;
  $('lvBotao').classList.toggle('ligado', liveLigado);
  $('lvBotao').setAttribute('aria-label', liveLigado ? 'Parar a conversa por voz' : 'Começar a conversa por voz');
}
function pararLive(texto){
  liveLigado = false; escuta?.stop(); speechSynthesis?.cancel(); if (ocupada) { querParar = true; parar(); }
  pintarLive(texto || 'Toque para conversar por voz');
}
async function cicloLive(){
  if (!liveLigado) return;
  pintarLive('Ouvindo…'); $('lvVoce').textContent = '';
  const ok = await ouvir(dados.ia.idioma, $('lvBotao'), t => { $('lvVoce').textContent = t; }, async t => {
    if (!liveLigado) return;
    if (!t){ pararLive('Não ouvi nada. Toque para tentar de novo.'); return; }
    pintarLive('Pensando…'); $('lvIA').textContent = '';
    const r = await enviar(t, 'voz');
    if (!liveLigado) return;
    if (!r){ pararLive(); return; }
    $('lvIA').textContent = r; pintarLive('Falando…');
    falar(r, dados.ia.idioma, () => { if (liveLigado) cicloLive(); });
  });
  if (!ok) pararLive();
}

/* =========================================================
   LER ARQUIVOS (texto, PDF e Word)
   ========================================================= */
const PAGINAS_MAX = 60;
let notaDoArquivo = '';   // aviso sobre o último arquivo lido (por exemplo, PDF com páginas demais)
async function lerPdf(buf){
  const pdfjs = await import('./pdf.min.mjs');
  pdfjs.GlobalWorkerOptions.workerSrc = new URL('./pdf.worker.min.mjs', import.meta.url).href;
  const doc = await pdfjs.getDocument({ data: new Uint8Array(buf) }).promise;
  let t = '';
  for (let p = 1; p <= Math.min(doc.numPages, PAGINAS_MAX); p++){
    const c = await (await doc.getPage(p)).getTextContent();
    t += c.items.map(i => i.str + (i.hasEOL ? '\n' : ' ')).join('') + '\n\n';
  }
  notaDoArquivo = doc.numPages > PAGINAS_MAX ? `Este PDF tem ${doc.numPages} páginas: eu li só as primeiras ${PAGINAS_MAX}.` : '';
  return t;
}
/* Um .docx é um pacote zip; o texto fica dentro de word/document.xml. */
async function lerDocx(buf){
  const v = new DataView(buf), u = new Uint8Array(buf), dec = new TextDecoder();
  let fim = buf.byteLength - 22;
  while (fim >= 0 && v.getUint32(fim, true) !== 0x06054b50) fim--;
  if (fim < 0) throw new Error('docx');
  let p = v.getUint32(fim + 16, true);
  for (let i = 0, n = v.getUint16(fim + 10, true); i < n; i++){
    const metodo = v.getUint16(p + 10, true), tam = v.getUint32(p + 20, true);
    const nNome = v.getUint16(p + 28, true), nExtra = v.getUint16(p + 30, true), nCom = v.getUint16(p + 32, true), onde = v.getUint32(p + 42, true);
    if (dec.decode(u.subarray(p + 46, p + 46 + nNome)) === 'word/document.xml'){
      const ini = onde + 30 + v.getUint16(onde + 26, true) + v.getUint16(onde + 28, true), pedaco = u.subarray(ini, ini + tam);
      const xml = metodo === 0 ? dec.decode(pedaco)
        : await new Response(new Blob([pedaco]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
      return xml.replace(/<\/w:p>/g, '\n').replace(/<w:tab\/>/g, '\t').replace(/<w:br[^>]*\/>/g, '\n').replace(/<[^>]+>/g, '')
        .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
    }
    p += 46 + nNome + nExtra + nCom;
  }
  throw new Error('docx');
}
async function lerDocumento(arq){
  const ext = arq.name.split('.').pop().toLowerCase();
  let texto; notaDoArquivo = '';
  if (ext === 'pdf' || arq.type === 'application/pdf') texto = await lerPdf(await arq.arrayBuffer());
  else if (ext === 'docx') texto = await lerDocx(await arq.arrayBuffer());
  else { texto = await arq.text(); if (/\u0000/.test(texto.slice(0, 4000))) throw new Error('tipo'); }
  texto = texto.replace(/\r/g, '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  if (!texto) throw new Error('vazio');
  return texto;
}
const erroDeArquivo = e => avisar(e.message === 'vazio' ? 'Não achei texto neste arquivo. Se for um PDF de fotos, use o Airon Vision.'
  : 'Não consegui ler este arquivo. Eu leio PDF, Word (.docx), texto, .csv e código.');

async function anexar(arq){
  if (!arq) return;
  try {
    if (arq.type.startsWith('image/')) anexo = { tipo: 'img', nome: arq.name || 'foto', cheia: await encolher(arq, 768), mini: await encolher(arq, 240) };
    else {
      const t = await lerDocumento(arq);
      anexo = { tipo: 'arq', nome: arq.name, texto: t.slice(0, 5000) };
      if (t.length > 5000) avisar('O arquivo é grande: no chat eu leio só o começo. Para ler mais, use o Airon Arquivos.');
      else if (notaDoArquivo) avisar(notaDoArquivo);
    }
    pintarAnexo();
  } catch (e) { e.message === 'imagem' ? avisar('Não consegui abrir esta imagem.') : erroDeArquivo(e); }
}

/* ---------- Airon Arquivos: lê o documento inteiro, parte por parte ---------- */
let documento = null;   // { nome, texto }
function passo(lista, texto){ const li = document.createElement('li'); li.textContent = texto; $(lista).append(li); }
async function lerArquivoInteiro(){
  if (!documento){ avisar('Escolha um arquivo primeiro.'); return; }
  const pergunta = $('aqPergunta').value.trim(), nome = documento.nome, lingua = I.idioma(dados.ia.idioma).dizer;
  const pedido = pergunta || 'Faça um resumo claro deste documento, com os pontos principais.';
  await trabalho(async () => {
    $('aqPassos').textContent = ''; $('aqSaida').textContent = '';
    const regra = `Você lê documentos com atenção e responde em ${lingua}. Use somente o que está no documento. Se a resposta não estiver nele, diga isso.`;
    if (documento.texto.length <= 4500){
      passo('aqPassos', 'Lendo o documento');
      await escreverEm($('aqSaida'), [{ role: 'system', content: regra }, { role: 'user', content: `Documento "${nome}":\n"""\n${documento.texto}\n"""\n\n${pedido}` }], { temperature: 0.3, max_tokens: 700 });
      return;
    }
    const partes = []; for (let i = 0; i < documento.texto.length && partes.length < 8; i += 4000) partes.push(documento.texto.slice(i, i + 4000));
    if (documento.texto.length > 32000) passo('aqPassos', 'O documento é muito grande: vou ler as primeiras 8 partes');
    const notas = [];
    for (let i = 0; i < partes.length && !querParar; i++){
      passo('aqPassos', `Lendo a parte ${i + 1} de ${partes.length}`);
      const r = await gerar([{ role: 'system', content: `Leia este trecho de um documento e escreva em ${lingua}, em poucas frases, o que ele tem de importante${pergunta ? ' para responder a pergunta' : ''}. Use somente o que está no trecho.` },
        { role: 'user', content: `${pergunta ? 'Pergunta: ' + pergunta + '\n\n' : ''}Trecho ${i + 1}:\n"""\n${partes[i]}\n"""` }], { temperature: 0.3, max_tokens: 220 });
      notas.push(`Parte ${i + 1}: ${I.separarPensamento(r).resposta.trim()}`);
    }
    if (querParar) return;
    passo('aqPassos', 'Juntando tudo');
    await escreverEm($('aqSaida'), [{ role: 'system', content: regra }, { role: 'user', content: `Anotações de cada parte do documento "${nome}":\n\n${notas.join('\n\n')}\n\n${pedido}` }], { temperature: 0.3, max_tokens: 800 });
  });
}

/* =========================================================
   PROGRAMADOR IA  e  AIRON WEB
   ========================================================= */
async function programar(){
  const pedido = $('pgPedido').value.trim(), caixa = $('pgCodigo'), atual = caixa.value.trim();
  if (!pedido){ avisar('Escreva primeiro o que você quer.'); return; }
  if (atual.length > 5000){ avisar('Este código é grande demais para corrigir de uma vez. Cole só a parte com problema.'); return; }
  await trabalho(async () => {
    const m = I.mensagensCodigo(pedido, atual);
    const r = await gerar(m, { temperature: 0.3, max_tokens: I.quantoCabe(m, 2600) }, t => { caixa.value = I.soCodigo(I.separarPensamento(t).resposta); caixa.scrollTop = caixa.scrollHeight; });
    const codigo = I.soCodigo(I.separarPensamento(r).resposta);
    caixa.value = codigo || atual; dados.codigo = caixa.value; guardar();
    if (!codigo) avisar('A IA não conseguiu escrever o código. Tente pedir de um jeito mais simples.');
  });
}

let vendoCodigo = false;
function pintarSite(){
  $('wbMoldura').hidden = vendoCodigo; $('wbCodigo').hidden = !vendoCodigo;
  $('wbVer').textContent = vendoCodigo ? 'Ver site' : 'Ver código';
  if (vendoCodigo) $('wbCodigo').value = dados.site;
  else $('wbMoldura').srcdoc = dados.site || '<body style="font-family:sans-serif;color:#888;display:grid;place-items:center;height:90vh;margin:0">O site aparece aqui.</body>';
}
async function criarSite(mudar){
  const pedido = $('wbPedido').value.trim();
  if (!pedido){ avisar('Escreva primeiro o que você quer.'); return; }
  if (mudar && !dados.site){ avisar('Crie um site primeiro, depois peça a mudança.'); return; }
  if (mudar && dados.site.length > 5000){ avisar('Este site ficou grande demais para mudar. Crie de novo com o pedido completo.'); return; }
  await trabalho(async () => {
    const m = I.mensagensCodigo((mudar ? '' : 'Crie um site: ') + pedido, mudar ? dados.site : ''), antes = dados.site, caixa = $('wbCodigo');
    vendoCodigo = true; pintarSite(); caixa.value = '';
    try {
      const r = await gerar(m, { temperature: 0.4, max_tokens: I.quantoCabe(m, 2800) }, t => { caixa.value = I.soCodigo(I.separarPensamento(t).resposta); caixa.scrollTop = caixa.scrollHeight; });
      const html = I.soCodigo(I.separarPensamento(r).resposta);
      if (I.pareceSite(html)){ dados.site = html; guardar(); }
      else { dados.site = antes; avisar('A IA não conseguiu escrever o site. Tente pedir de um jeito mais simples.'); }
    } finally { vendoCodigo = false; pintarSite(); }
  });
}

/* =========================================================
   AIRON APP  e  AIRON SEGURANÇA
   ========================================================= */
async function planejarApp(){
  const ideia = $('apIdeia').value.trim();
  if (!ideia){ avisar('Escreva primeiro a ideia do aplicativo.'); return; }
  await trabalho(() => escreverEm($('apSaida'), [
    { role: 'system', content: `Você é uma planejadora de aplicativos e responde em ${I.idioma(dados.ia.idioma).dizer}. Para a ideia do usuário, escreva um plano prático e organizado com estes títulos: Nome sugerido; Para quem é; Telas; Funções principais; O que o aplicativo precisa guardar; Passos para construir (em ordem); Dificuldades prováveis.` },
    { role: 'user', content: 'Ideia do aplicativo: ' + ideia.slice(0, 1500) },
  ], { temperature: 0.5, max_tokens: 1000 }));
}

/* Sinais que dá pra achar sem IA, só procurando no texto do código. */
const SINAIS = [
  [/\beval\s*\(|new Function\s*\(|\bexec\s*\(/i, 'Executa código montado na hora (eval ou exec)'],
  [/atob\s*\(|base64|fromCharCode|(?:\\x[0-9a-f]{2}){4}/i, 'Tem texto escondido ou codificado'],
  [/fetch\s*\(|XMLHttpRequest|requests\.(get|post)|urllib|\bcurl\s|\bwget\s|Invoke-WebRequest|WebClient/i, 'Faz conexão com a internet'],
  [/document\.cookie|localStorage|sessionStorage/i, 'Mexe em cookies ou em dados guardados no navegador'],
  [/password|senha|passwd|token|api[_-]?key|credential/i, 'Fala de senhas, tokens ou chaves'],
  [/rm\s+-rf|del\s+\/[sfq]|format\s+c:|shutil\.rmtree|os\.remove|unlink\s*\(|Remove-Item/i, 'Apaga arquivos'],
  [/powershell|cmd\.exe|subprocess|os\.system|child_process|ShellExecute|WScript\.Shell/i, 'Roda comandos do sistema'],
  [/keylog|GetAsyncKeyState|pynput|keyboard\.on_press/i, 'Pode registrar as teclas digitadas'],
  [/reg(?:\.exe)?\s+add|HKEY_|\\Startup|crontab|schtasks|autorun/i, 'Tenta se instalar para abrir sozinho'],
  [/discord(?:app)?\.com\/api\/webhooks|api\.telegram\.org|pastebin\.com|ngrok/i, 'Envia dados para um serviço de fora'],
];
async function analisarCodigo(){
  const codigo = $('sgCodigo').value.trim();
  if (!codigo){ avisar('Cole primeiro o código.'); return; }
  const achados = SINAIS.filter(([re]) => re.test(codigo)).map(([, t]) => t), caixa = $('sgSinais');
  caixa.hidden = false; caixa.textContent = achados.length ? 'Sinais encontrados automaticamente: ' + achados.join('; ') + '.' : 'Nenhum sinal conhecido foi encontrado automaticamente. Isso não garante que o código é seguro.';
  await trabalho(() => escreverEm($('sgSaida'), [
    { role: 'system', content: `Você é uma analista de segurança e responde em ${I.idioma(dados.ia.idioma).dizer}. Você recebe um código e NÃO o executa. Explique em linguagem simples: 1) o que o código faz; 2) os pontos suspeitos ou perigosos (apagar arquivos, enviar dados para fora, pedir ou roubar senhas, baixar e executar coisas, código escondido); 3) termine com uma linha "Veredito: SEGURO", "Veredito: SUSPEITO" ou "Veredito: PERIGOSO", com o motivo.` },
    { role: 'user', content: `${achados.length ? 'Sinais já encontrados: ' + achados.join('; ') + '.\n\n' : ''}Código para analisar${codigo.length > 5000 ? ' (só o começo)' : ''}:\n"""\n${codigo.slice(0, 5000)}\n"""` },
  ], { temperature: 0.2, max_tokens: 800 }));
}

/* =========================================================
   AIRON VISION
   ========================================================= */
let imagemVista = '';
function pintarVision(){
  const a = $('vsAviso'), ve = !!VERSOES[versaoLigada]?.ve;
  a.hidden = ve; $('vsIr').disabled = !ve || ocupada;
  if (ve) return;
  if (baixandoOutra === 'vision'){ a.textContent = 'O Airon Vision está baixando. Acompanhe a barra no topo; quando terminar, a Airon troca sozinha.'; return; }
  a.textContent = `Para enxergar imagens, a Airon usa o cérebro Airon Vision (${VERSOES.vision.tamanho}). Ele pede uns 4 GB de memória de vídeo e entra no lugar da versão atual enquanto estiver ligado. `;
  if (falhaAoLigar?.v === 'vision') a.textContent = `O Airon Vision não conseguiu ligar neste aparelho. O mais provável é faltar memória de vídeo: ele pede uns 4 GB. A Airon voltou para a versão que você usava. `;
  const b = document.createElement('button'); b.className = 'botao forte'; b.style.marginTop = '8px'; b.textContent = falhaAoLigar?.v === 'vision' ? 'Tentar de novo' : 'Ligar o Airon Vision';
  b.onclick = async () => { if (!await verGPU()) return avisar('Este navegador não consegue rodar a IA.'); const p = ligar('vision'); setTimeout(pintarVision, 300); await p; };
  a.append(document.createElement('br'), b);
}
async function analisarImagem(){
  if (!imagemVista){ avisar('Escolha uma imagem primeiro.'); return; }
  const pergunta = $('vsPergunta').value.trim() || 'Descreva esta imagem com detalhes.';
  await trabalho(() => escreverEm($('vsSaida'), [{ role: 'user', content: [
    { type: 'image_url', image_url: { url: imagemVista } },
    { type: 'text', text: `${pergunta} Responda em ${I.idioma(dados.ia.idioma).dizer}.` },
  ] }], { temperature: 0.3, max_tokens: 600 }));
}

/* =========================================================
   AIRON TRADUTOR
   ========================================================= */
async function traduzir(depoisFalar){
  const texto = $('trTexto').value.trim();
  if (!texto) return;
  const para = I.idioma(dados.tr.para);
  await trabalho(async () => {
    const saida = $('trSaida'); saida.textContent = ''; saida.classList.add('escrevendo');
    try {
      const r = I.separarPensamento(await gerar(I.mensagensTraduzir(I.idioma(dados.tr.de), para, texto), { temperature: 0.2, max_tokens: 800 }, t => { saida.textContent = I.separarPensamento(t).resposta; })).resposta.trim();
      saida.textContent = r;
      if (depoisFalar) falar(r, para.c);
    } finally { saida.classList.remove('escrevendo'); }
  });
}

/* =========================================================
   AIRON PESQUISA
   Com internet: procura na Wikipédia, lê os artigos e escreve com fontes.
   Sem internet: divide a pergunta e responde só com o que o cérebro sabe.
   ========================================================= */
async function wiki(lingua, parametros){
  const u = new URL(`https://${lingua}.wikipedia.org/w/api.php`);
  for (const [k, v] of Object.entries({ format: 'json', origin: '*', ...parametros })) u.searchParams.set(k, v);
  const r = await fetch(u); if (!r.ok) throw new Error('wiki');
  return r.json();
}
function pintarModoPesquisa(){
  $('pqModo').textContent = navigator.onLine
    ? 'Com internet: a Airon procura na Wikipédia, lê os artigos e cita as fontes.'
    : 'Sem internet: a Airon pesquisa só com o que o cérebro já sabe, sem fontes. Pode ter erros.';
}
async function pesquisar(){
  const pergunta = $('pqPergunta').value.trim();
  if (!pergunta){ avisar('Escreva primeiro o que você quer pesquisar.'); return; }
  const li = I.idioma(dados.ia.idioma), limpa = t => I.separarPensamento(t).resposta.trim();
  await trabalho(async () => {
    $('pqPassos').textContent = ''; $('pqSaida').textContent = ''; $('pqFontes').textContent = '';
    let notas = [];
    if (navigator.onLine) try {
      passo('pqPassos', 'Escolhendo o que procurar');
      const buscas = [pergunta, ...I.arrumarBuscas(limpa(await gerar(I.mensagensBuscas(pergunta), { temperature: 0, max_tokens: 40 })))];
      const titulos = [];
      for (const b of buscas){
        if (querParar) return;
        passo('pqPassos', `Procurando na Wikipédia: ${b}`);
        const r = await wiki(li.wiki, { action: 'query', list: 'search', srsearch: b, srlimit: 3 });
        for (const a of r.query?.search || []) if (!titulos.includes(a.title)) titulos.push(a.title);
      }
      for (const titulo of titulos.slice(0, 4)){
        if (querParar) return;
        passo('pqPassos', `Lendo: ${titulo}`);
        const r = await wiki(li.wiki, { action: 'query', prop: 'extracts', explaintext: 1, redirects: 1, titles: titulo });
        const texto = (Object.values(r.query?.pages || {})[0]?.extract || '').slice(0, 3500);
        if (texto.length < 200) continue;
        const nota = limpa(await gerar(I.mensagensLerFonte(pergunta, titulo, texto), { temperature: 0.2, max_tokens: 220 }));
        if (nota && !/^NADA\b/i.test(nota)) notas.push({ titulo, nota, link: `https://${li.wiki}.wikipedia.org/wiki/${encodeURIComponent(titulo.replace(/ /g, '_'))}` });
      }
    } catch (e) { console.error(e); notas = []; passo('pqPassos', 'Não consegui falar com a Wikipédia'); }
    if (querParar) return;
    if (notas.length){
      passo('pqPassos', 'Escrevendo o relatório');
      await escreverEm($('pqSaida'), I.mensagensRelatorio(pergunta, notas, li.dizer), { temperature: 0.4, max_tokens: 900 });
      const f = $('pqFontes'); f.textContent = 'Fontes:';
      notas.forEach((n, i) => { const a = document.createElement('a'); a.href = n.link; a.target = '_blank'; a.rel = 'noopener'; a.textContent = `[${i + 1}] Wikipédia: ${n.titulo}`; f.append(a); });
      return;
    }
    passo('pqPassos', 'Pesquisando só com o que o cérebro sabe (sem fontes)');
    const partes = I.arrumarPartes(limpa(await gerar(I.mensagensPartes(pergunta), { temperature: 0.3, max_tokens: 120 })));
    const respostas = [];
    for (const q of partes){
      if (querParar) return;
      passo('pqPassos', q);
      respostas.push({ q, r: limpa(await gerar(I.mensagensParte(q, li.dizer), { temperature: 0.3, max_tokens: 200 })) });
    }
    if (querParar) return;
    passo('pqPassos', 'Escrevendo o relatório');
    await escreverEm($('pqSaida'), I.mensagensRelatorioSemRede(pergunta, respostas.length ? respostas : [{ q: pergunta, r: '(sem anotações)' }], li.dizer), { temperature: 0.4, max_tokens: 900 });
    $('pqFontes').textContent = 'Sem fontes: esta pesquisa usou só o que a IA já sabia. Confira o que for importante.';
  });
}

/* =========================================================
   TESTE DO COMEÇO
   ========================================================= */
let teste = null, passoTeste = 0;
const PASSOS_TESTE = ['nome', 'idade', 'faixa', 'usos', 'jeito'];
function abrirTeste(){
  teste = { nome: dados.eu.nome, idade: dados.eu.idade || '', faixa: dados.pronto ? dados.eu.faixa : '', usos: [...dados.eu.usos], trabalho: dados.pronto ? dados.trabalho : null };
  passoTeste = 0; pintarTeste(); $('dTeste').showModal();
}
function opcoes(caixa, lista, escolhida, aoEscolher){
  const g = document.createElement('div'); g.className = 'opcoes';
  for (const [k, nome] of lista){
    const b = document.createElement('button'); b.type = 'button'; b.className = 'opcao' + (escolhida(k) ? ' escolhida' : ''); b.textContent = nome;
    b.setAttribute('aria-pressed', escolhida(k)); b.onclick = () => { aoEscolher(k); pintarTeste(); };
    g.append(b);
  }
  caixa.append(g);
}
function pintarTeste(){
  const c = $('teCorpo'), qual = PASSOS_TESTE[passoTeste]; c.textContent = '';
  $('tePontos').innerHTML = PASSOS_TESTE.map((_, i) => `<i class="${i <= passoTeste ? 'feito' : ''}"></i>`).join('');
  const h = document.createElement('h3'), campo = (tipo, valor, dica) => { const i = document.createElement('input'); i.type = tipo; i.value = valor; i.placeholder = dica; c.append(i); setTimeout(() => i.focus(), 50); return i; };
  c.append(h);
  if (qual === 'nome'){ h.textContent = 'Como você se chama?'; const i = campo('text', teste.nome, 'Seu nome'); i.maxLength = 24; i.oninput = () => { teste.nome = i.value; }; i.onkeydown = e => { if (e.key === 'Enter') $('teSeguir').click(); }; }
  if (qual === 'idade'){ h.textContent = 'Quantos anos você tem?'; const i = campo('number', teste.idade, 'Sua idade'); i.min = 3; i.max = 120; i.oninput = () => { teste.idade = i.value; }; i.onkeydown = e => { if (e.key === 'Enter') $('teSeguir').click(); }; }
  if (qual === 'faixa'){ h.textContent = 'Você é:'; opcoes(c, Object.entries(I.FAIXAS).map(([k, f]) => [k, f.nome]), k => teste.faixa === k, k => { teste.faixa = k; }); }
  if (qual === 'usos'){ h.textContent = 'O que você quer fazer com a IA?'; const p = document.createElement('p'); p.className = 'dica'; p.textContent = 'Pode marcar mais de um.'; c.append(p);
    opcoes(c, Object.entries(I.USOS), k => teste.usos.includes(k), k => { teste.usos = teste.usos.includes(k) ? teste.usos.filter(x => x !== k) : [...teste.usos, k]; }); }
  if (qual === 'jeito'){ h.textContent = 'Como a IA deve falar com você?';
    if (teste.trabalho === null) teste.trabalho = teste.usos.includes('trabalho') && teste.usos.length === 1;
    opcoes(c, [['n', 'Descontraída, com reações de emoji'], ['s', 'Modo trabalho: profissional, sem reações']], k => (k === 's') === teste.trabalho, k => { teste.trabalho = k === 's'; }); }
  $('teVoltar').hidden = passoTeste === 0;
  $('teSeguir').textContent = passoTeste === PASSOS_TESTE.length - 1 ? 'Terminar' : 'Continuar';
}
function seguirTeste(){
  const qual = PASSOS_TESTE[passoTeste], idade = Math.round(+teste.idade);
  if (qual === 'nome' && !teste.nome.trim()) return avisar('Escreva seu nome para continuar.');
  if (qual === 'idade'){ if (!(idade >= 3 && idade <= 120)) return avisar('Escreva sua idade em números.'); teste.idade = idade; if (!teste.faixa) teste.faixa = I.faixaDaIdade(idade); }
  if (qual === 'faixa' && !teste.faixa) return avisar('Escolha uma opção para continuar.');
  if (qual === 'usos' && !teste.usos.length) return avisar('Marque pelo menos uma opção.');
  if (passoTeste < PASSOS_TESTE.length - 1){ passoTeste++; pintarTeste(); return; }
  // terminou: guarda no perfil e na memória
  Object.assign(dados.eu, { nome: teste.nome.trim(), idade: teste.idade, faixa: teste.faixa, usos: teste.usos });
  dados.trabalho = !!teste.trabalho; dados.pronto = true;
  dados.memoria = dados.memoria.filter(m => !m.teste);
  const sobre = t => ({ t, tipo: 'fato', topico: 'Sobre você', quando: Date.now(), teste: true });
  dados.memoria.unshift(
    sobre(`Você se chama ${dados.eu.nome}.`),
    sobre(`Você tem ${dados.eu.idade} anos.`),
    sobre(`Você é ${I.FAIXAS[dados.eu.faixa].lembrar}.`),
    sobre(`Você quer usar a IA para: ${dados.eu.usos.map(u => I.USOS[u].toLowerCase()).join(', ')}.`));
  guardar(); $('dTeste').close(); pintarConversa(); pintarLigar();
}

/* =========================================================
   A TELA
   ========================================================= */
let moduloAberto = 'chat';
function pintarSelos(){
  const v = VERSOES[versaoLigada], s = $('seloVersao');
  const esc = VERSOES[dados.versao];
  s.hidden = !v && !ligando && !esc;
  s.textContent = ligando ? 'Ligando…' : v ? v.nome + (baixandoOutra ? ' · baixando ' + VERSOES[baixandoOutra].nome : '') : esc ? esc.nome + ' · desligada' : '';
  $('seloRede').textContent = navigator.onLine ? 'Funciona sem internet' : 'Sem internet: funcionando';
  pintarModoPesquisa();
}
function pintarBotoes(){
  const b = $('btEnviar');
  b.innerHTML = icone(ocupada ? 'parar' : 'enviar'); b.title = ocupada ? 'Parar' : 'Enviar'; b.setAttribute('aria-label', b.title);
  for (const id of ['pgIr', 'wbIr', 'wbMudar', 'apIr', 'sgIr', 'aqIr', 'trIr', 'pqIr']) $(id).disabled = ocupada;
  $('vsIr').disabled = ocupada || !VERSOES[versaoLigada]?.ve;
}
function abrirModulo(m){
  if (liveLigado && m !== 'live') pararLive();
  moduloAberto = m;
  for (const b of document.querySelectorAll('.modulo[data-mod]')){ b.classList.toggle('ligado', b.dataset.mod === m); b.setAttribute('aria-current', b.dataset.mod === m ? 'page' : 'false'); }
  for (const k of Object.keys(MODULOS)) $('m-' + k).hidden = k !== m;
  $('tituloMod').textContent = MODULOS[m][0]; $('subMod').textContent = MODULOS[m][1];
  $('btNova').hidden = m !== 'chat'; $('btAntigas').hidden = m !== 'chat';
  $('lado').classList.remove('aberto'); $('btMenu').setAttribute('aria-expanded', 'false');
  if (m === 'web') pintarSite();
  if (m === 'vis') pintarVision();
  if (m === 'live') $('lvDica').textContent = (window.SpeechRecognition || window.webkitSpeechRecognition) ? 'A conversa por voz usa o mesmo histórico do chat.' : 'Este navegador não ouve a voz. Use o Chrome ou o Edge.';
}
async function pintarLigar(){
  const cartao = $('ligar');
  if (ligando || baixandoOutra) return;
  if ((motor && !trocando) || !dados.pronto){ cartao.hidden = true; return; }
  cartao.hidden = false; $('barraBaixar').hidden = true; $('ligarAviso').textContent = '';
  if (!await verGPU()){
    $('ligarTitulo').textContent = 'Este navegador não consegue rodar a IA';
    $('ligarTexto').textContent = 'A Airon usa a placa de vídeo do aparelho (WebGPU). Abra no Chrome ou no Edge atualizado (computador ou Android) ou no Safari mais novo (iPhone e iPad).';
    $('versoes').hidden = true; $('btLigar').hidden = true; return;
  }
  const melhor = maxima(), escolhida = (trocando || dados.versao) ? (dados.versao || melhor) : melhor;
  $('ligarTitulo').textContent = 'Escolha a versão da Airon';
  $('ligarTexto').textContent = 'O cérebro é baixado uma vez só e fica guardado neste aparelho. Depois disso a Airon funciona sem internet. A versão recomendada para este aparelho já vem marcada. Com placa de vídeo forte, dá para escolher o Airon Max.';
  const lista = $('versoes'); lista.hidden = false; lista.textContent = '';
  let tem = false;
  for (const v of ['pro', 'mais', 'max']){
    const info = VERSOES[v], baixada = await jaBaixada(v);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'versao' + (v === escolhida ? ' escolhida' : ''); b.setAttribute('aria-pressed', v === escolhida);
    const nome = document.createElement('b'); nome.textContent = `${info.nome} · ${info.tamanho}`;
    const txt = document.createElement('small'); txt.textContent = `${info.texto} Modelo de IA: ${info.modelo}.`;
    b.append(nome, txt);
    if (v === melhor){ const s = document.createElement('small'); s.className = 'marca'; s.textContent = 'Recomendada para este aparelho'; b.append(s); }
    if (baixada){ const s = document.createElement('small'); s.className = 'tem'; s.textContent = 'Já baixada'; b.append(s); }
    if (v === escolhida) tem = baixada;
    b.onclick = () => { dados.versao = v; guardar(); pintarLigar(); };
    lista.append(b);
  }
  const bt = $('btLigar'); bt.hidden = false;
  bt.textContent = tem ? `Ligar o ${VERSOES[escolhida].nome}` : `Baixar o ${VERSOES[escolhida].nome} (${VERSOES[escolhida].tamanho}) e ligar`;
  bt.onclick = () => ligar(escolhida);
}
function pintarAjustes(){
  pintarFoto($('ajFotoEu'), 'eu');
  $('ajNomeEu').value = dados.eu.nome; $('ajNomeIA').value = dados.ia.nome; $('ajExtra').value = dados.ia.extra;
  $('ajIdioma').value = dados.ia.idioma; $('ajTrabalho').checked = dados.trabalho;
  $('ajFalar').checked = dados.falar; $('ajRapidez').value = dados.rapidez;
  const vz = $('ajVozes'); vz.textContent = '';
  for (const [k, nome] of [['menina', 'Voz de menina'], ['menino', 'Voz de menino']]){
    const b = document.createElement('button'); b.type = 'button'; b.className = 'opcao' + (dados.voz === k ? ' escolhida' : ''); b.textContent = nome; b.setAttribute('aria-pressed', dados.voz === k);
    b.onclick = () => { dados.voz = k; guardar(); pintarAjustes(); falar(`Oi! Eu sou ${dados.ia.nome || 'Airon'}.`, dados.ia.idioma); };
    vz.append(b);
  }
  const vs = vozesDe(dados.ia.idioma);
  $('ajVozDica').textContent = !vs.length ? 'Este aparelho não tem voz instalada para este idioma.'
    : vs.some(v => v.localService) ? 'Este aparelho tem voz que fala sem internet.' : 'As vozes deste aparelho precisam de internet para falar.';
  const v = VERSOES[versaoLigada];
  $('ajSobre').textContent = $('versaoApp').textContent + '.';
  const escolhida = VERSOES[dados.versao];
  $('ajVersaoAgora').textContent = (v ? `Ligada agora: ${v.nome} · modelo de IA ${v.modelo} · ${v.tamanho}.` : escolhida ? `Desligada. Versão escolhida: ${escolhida.nome} · modelo de IA ${escolhida.modelo} · ${escolhida.tamanho}.` : 'A Airon está desligada e nenhuma versão foi escolhida ainda.')
    + (velocidade ? ` Última resposta com o ${VERSOES[velocidade.versao]?.nome || 'cérebro'}: começou em ${velocidade.comecou.toFixed(0)} s e escreveu ${velocidade.porSegundo.toFixed(1)} pedaços de palavra por segundo.` : '')
    + ' Para respostas mais rápidas, use o Airon Pro: ele é o mais leve.';
}

/* ---------- Baixar Airon: instala como aplicativo no aparelho ---------- */
let convite = null;    // o convite de instalar que o navegador entrega quando dá pra instalar
const jaInstalada = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
function pintarInstalar(){ $('btInstalar').hidden = jaInstalada(); }
async function instalar(){
  if (convite){
    convite.prompt();
    const r = await convite.userChoice.catch(() => null);
    convite = null;
    if (r?.outcome === 'accepted') avisar('Airon instalada. Procure o ícone dela no aparelho.');
    return;
  }
  avisar(/iPhone|iPad/i.test(navigator.userAgent)
    ? 'No iPhone ou iPad: toque em Compartilhar e depois em "Adicionar à Tela de Início".'
    : 'Abra o menu do navegador (os três pontinhos) e escolha "Instalar aplicativo" ou "Adicionar à tela inicial". Funciona no Chrome e no Edge.');
}

/* ---------- ligar os botões ---------- */
function comecar(){
  for (const i of I.IDIOMAS) for (const id of ['ajIdioma', 'trDe', 'trPara']) $(id).add(new Option(i.nome, i.c));
  $('trDe').value = dados.tr.de; $('trPara').value = dados.tr.para; $('pgCodigo').value = dados.codigo;

  for (const b of document.querySelectorAll('.modulo[data-mod]')) b.onclick = () => abrirModulo(b.dataset.mod);
  $('btMenu').onclick = () => { const a = $('lado').classList.toggle('aberto'); $('btMenu').setAttribute('aria-expanded', a); };
  for (const b of document.querySelectorAll('[data-fechar]')) b.onclick = () => b.closest('dialog').close();
  for (const d of [$('dAjustes'), $('dMemoria'), $('dAntigas')]) d.addEventListener('click', e => { if (e.target === d) d.close(); });
  $('dTeste').addEventListener('cancel', e => { if (!dados.pronto) e.preventDefault(); });

  // chat
  const entrada = $('entrada');
  const crescer = () => { entrada.style.height = 'auto'; entrada.style.height = Math.min(entrada.scrollHeight, 150) + 'px'; };
  entrada.addEventListener('input', crescer);
  entrada.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing){ e.preventDefault(); $('barra').requestSubmit(); } });
  $('barra').addEventListener('submit', e => {
    e.preventDefault();
    if (ocupada){ querParar = true; parar(); return; }
    const t = entrada.value; if ((!t.trim() && !anexo) || (!ligando && semCerebro())) return;
    entrada.value = ''; crescer(); enviar(t);
  });
  $('btMic').onclick = () => ouvir(dados.ia.idioma, $('btMic'), t => { entrada.value = t; crescer(); }, t => { if (t && motor && !ocupada){ entrada.value = ''; crescer(); enviar(t); } });
  $('btAnexo').onclick = () => { $('arqAnexo').value = ''; $('arqAnexo').click(); };
  $('btCamera').onclick = () => { $('arqCamera').value = ''; $('arqCamera').click(); };
  $('arqAnexo').onchange = e => anexar(e.target.files[0]);
  $('pendenteTirar').onclick = () => { anexo = null; pintarAnexo(); };
  $('btNova').onclick = () => {
    if (ocupada || !dados.conversa.length) return;
    speechSynthesis?.cancel(); arquivarConversa(); guardar(); pintarConversa();
    avisar('Conversa nova. A anterior está nas conversas antigas.');
  };
  $('btAntigas').onclick = () => { pintarAntigas(); $('dAntigas').showModal(); };
  $('anApagar').onclick = () => { if (confirm('Apagar todas as conversas antigas?')){ dados.antigas = []; guardar(); pintarAntigas(); } };

  // ferramentas
  $('pgIr').onclick = programar;
  $('pgCodigo').onchange = e => { dados.codigo = e.target.value; guardar(); };
  $('pgCopiar').onclick = () => copiar($('pgCodigo').value);
  $('pgBaixar').onclick = () => { const c = $('pgCodigo').value; if (c) baixar(c, I.pareceSite(c) ? 'codigo.html' : 'codigo.txt', 'text/plain'); };
  $('pgLimpar').onclick = () => { if (!ocupada){ $('pgCodigo').value = ''; dados.codigo = ''; guardar(); } };
  $('wbIr').onclick = () => criarSite(false);
  $('wbMudar').onclick = () => criarSite(true);
  $('wbVer').onclick = () => { if (ocupada) return; if (vendoCodigo){ dados.site = $('wbCodigo').value; guardar(); } vendoCodigo = !vendoCodigo; pintarSite(); };
  $('wbBaixar').onclick = () => { if (vendoCodigo && !ocupada){ dados.site = $('wbCodigo').value; guardar(); } dados.site ? baixar(dados.site, 'meu-site.html', 'text/html') : avisar('Ainda não há site para baixar.'); };
  $('apIr').onclick = planejarApp; $('apCopiar').onclick = () => copiar($('apSaida').dataset.texto);
  $('sgIr').onclick = analisarCodigo; $('sgCopiar').onclick = () => copiar($('sgSaida').dataset.texto);
  $('aqEscolher').onclick = () => { $('arqDoc').value = ''; $('arqDoc').click(); };
  $('arqDoc').onchange = async e => {
    const a = e.target.files[0]; if (!a) return;
    try { documento = { nome: a.name, texto: await lerDocumento(a) }; $('aqNome').textContent = `${a.name} · ${documento.texto.length.toLocaleString('pt-BR')} letras` + (notaDoArquivo ? ' · ' + notaDoArquivo : '') + (documento.texto.length > 32000 ? ' · Documento grande: eu leio as primeiras 32 mil letras.' : ''); }
    catch (er) { documento = null; $('aqNome').textContent = ''; erroDeArquivo(er); }
  };
  $('aqIr').onclick = lerArquivoInteiro; $('aqCopiar').onclick = () => copiar($('aqSaida').dataset.texto);
  $('aqPergunta').onkeydown = e => { if (e.key === 'Enter') lerArquivoInteiro(); };
  const verImagem = async e => {
    const a = e.target.files[0]; if (!a) return;
    try { imagemVista = await encolher(a, 768); $('vsImagem').src = imagemVista; $('vsImagem').hidden = false; } catch { avisar('Não consegui abrir esta imagem.'); }
  };
  $('vsEscolher').onclick = () => { $('arqFoto').dataset.para = 'vision'; $('arqFoto').value = ''; $('arqFoto').click(); };
  $('vsFoto').onclick = () => { $('arqCamera').dataset.para = 'vision'; $('arqCamera').value = ''; $('arqCamera').click(); };
  $('arqCamera').onchange = e => { if (e.target.dataset.para === 'vision'){ e.target.dataset.para = ''; verImagem(e); } else anexar(e.target.files[0]); };
  $('vsIr').onclick = analisarImagem; $('vsCopiar').onclick = () => copiar($('vsSaida').dataset.texto);
  $('vsPergunta').onkeydown = e => { if (e.key === 'Enter') analisarImagem(); };
  $('lvBotao').onclick = () => {
    if (liveLigado){ pararLive(); return; }
    if (semCerebro() || ocupada) return;
    liveLigado = true; cicloLive();
  };
  $('trDe').onchange = e => { dados.tr.de = e.target.value; guardar(); };
  $('trPara').onchange = e => { dados.tr.para = e.target.value; guardar(); };
  $('trTroca').onclick = () => {
    [dados.tr.de, dados.tr.para] = [dados.tr.para, dados.tr.de]; guardar();
    $('trDe').value = dados.tr.de; $('trPara').value = dados.tr.para;
    const s = $('trSaida').textContent; if (s){ $('trTexto').value = s; $('trSaida').textContent = ''; }
  };
  $('trIr').onclick = () => traduzir(false);
  $('trMic').onclick = () => ouvir(dados.tr.de, $('trMic'), t => { $('trTexto').value = t; }, t => { if (t) traduzir(true); });
  $('trOuvir').onclick = () => { const t = $('trSaida').textContent; if (t) falar(t, dados.tr.para); };
  $('trCopiar').onclick = () => copiar($('trSaida').textContent);
  $('pqIr').onclick = pesquisar; $('pqCopiar').onclick = () => copiar($('pqSaida').dataset.texto);

  // teste do começo
  $('teSeguir').onclick = seguirTeste;
  $('teVoltar').onclick = () => { if (passoTeste > 0){ passoTeste--; pintarTeste(); } };

  // memória
  $('meSozinha').onchange = e => { dados.lembrarSozinha = e.target.checked; guardar(); };
  const guardarNova = (campo, topico) => {
    const t = $(campo).value.trim(); if (!t) return;
    dados.memoria.push({ t: t.slice(0, 160), tipo: 'dito', topico: mesmoTopico(topico || I.TOPICO_GERAL), quando: Date.now() });
    if (dados.memoria.length > 120) dados.memoria.shift();
    guardar(); $(campo).value = ''; pintarMemoria();
  };
  $('btMemoria').onclick = () => { topicoAberto = ''; pintarMemoria(); $('dMemoria').showModal(); };
  $('meGuardar').onclick = () => { guardarNova('meNova', $('meNovoTopico').value); $('meNovoTopico').value = ''; };
  $('meNova').addEventListener('keydown', e => { if (e.key === 'Enter'){ e.preventDefault(); $('meGuardar').click(); } });
  $('meGuardarAqui').onclick = () => guardarNova('meNovaAqui', topicoAberto);
  $('meNovaAqui').addEventListener('keydown', e => { if (e.key === 'Enter'){ e.preventDefault(); $('meGuardarAqui').click(); } });
  $('meVoltar').onclick = () => { topicoAberto = ''; pintarMemoria(); };
  $('meApagarTopico').onclick = () => { if (confirm(`Apagar o tópico "${topicoAberto}" e tudo o que está nele?`)){ dados.memoria = dados.memoria.filter(m => m.topico !== topicoAberto); topicoAberto = ''; guardar(); pintarMemoria(); } };
  $('meEsquecer').onclick = () => { if (dados.memoria.length && confirm('Esquecer tudo o que a IA lembra de você?')){ dados.memoria = []; guardar(); pintarMemoria(); } };
  $('mePrivadaApagar').onclick = () => { if (dados.privada.length && confirm('Apagar todas as anotações particulares da IA?')){ dados.privada = []; guardar(); pintarMemoria(); } };

  // ajustes
  $('btAjustes').onclick = () => { pintarAjustes(); $('dAjustes').showModal(); };
  $('ajNomeEu').oninput = e => { dados.eu.nome = e.target.value; guardar(); };
  $('ajNomeIA').oninput = e => { dados.ia.nome = e.target.value; guardar(); };
  $('ajExtra').oninput = e => { dados.ia.extra = e.target.value; guardar(); };
  $('ajIdioma').onchange = e => { dados.ia.idioma = e.target.value; guardar(); pintarAjustes(); };
  $('ajTrabalho').onchange = e => { dados.trabalho = e.target.checked; guardar(); };
  $('ajFalar').onchange = e => { dados.falar = e.target.checked; guardar(); };
  $('ajRapidez').onchange = e => { dados.rapidez = +e.target.value; guardar(); };
  $('ajEscolherFoto').onclick = () => { $('arqFoto').dataset.para = 'perfil'; $('arqFoto').value = ''; $('arqFoto').click(); };
  $('arqFoto').onchange = async e => {
    if (e.target.dataset.para === 'vision') return verImagem(e);
    const a = e.target.files[0]; if (!a) return;
    try { dados.eu.foto = await encolher(a, 192, true); guardar(); pintarAjustes(); } catch { avisar('Não consegui abrir essa foto.'); }
  };
  $('ajTirarFoto').onclick = () => { dados.eu.foto = ''; guardar(); pintarAjustes(); };
  $('ajRefazer').onclick = () => { $('dAjustes').close(); abrirTeste(); };
  $('dAjustes').addEventListener('close', pintarConversa);
  $('ajTrocar').onclick = () => { if (ocupada || baixandoOutra) return avisar('Espere o que está em andamento terminar.'); $('dAjustes').close(); trocando = true; pintarLigar(); };
  $('ajApagar').onclick = async () => {
    if (ocupada || ligando || baixandoOutra || !confirm('Apagar os cérebros baixados deste aparelho? Para usar a Airon de novo será preciso baixar outra vez.')) return;
    await liberar();
    try {
      await pegarMotor();
      if (motor){ try { await motor.unload(); } catch {} motor = null; versaoLigada = ''; }
      for (const id of Object.keys(dados.baixados)){ try { await webllm.deleteModelAllInfoInCache(id, ajuste()); } catch {} }
    } catch {}
    dados.baixados = {}; guardar(); $('dAjustes').close(); pintarSelos(); pintarLigar(); pintarVision(); avisar('Cérebros apagados.');
  };
  if ('speechSynthesis' in window) speechSynthesis.onvoiceschanged = () => { if ($('dAjustes').open) pintarAjustes(); };

  addEventListener('online', pintarSelos); addEventListener('offline', pintarSelos);
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); convite = e; pintarInstalar(); });
  addEventListener('appinstalled', () => { convite = null; pintarInstalar(); });
  $('btInstalar').onclick = instalar; pintarInstalar();

  pintarSelos(); pintarModos(); pintarAnexo(); pintarConversa(); pintarBotoes(); abrirModulo('chat');
  if (!dados.pronto) abrirTeste();
  acordar();
}

/* Se o cérebro já está guardado, liga sozinho ao abrir. */
async function acordar(){
  await pintarLigar();
  if (dados.pronto && await verGPU() && VERSOES[dados.versao] && await jaBaixada(dados.versao)) ligar(dados.versao);
}

comecar();
