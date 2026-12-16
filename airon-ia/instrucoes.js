/* =========================================================
   Airon IA · instrucoes.js

   Tudo o que é dito ao cérebro antes de ele responder: quem
   ele é, com quem fala, o modo, a memória. E as funções que
   arrumam o que ele devolve (reação, código, lembranças).

   Não mexe na tela, por isso também roda nos testes.
   ========================================================= */

export const IDIOMAS = [
  { c: 'pt-BR', nome: 'Português', dizer: 'português do Brasil', wiki: 'pt' },
  { c: 'en-US', nome: 'English (inglês)', dizer: 'inglês', wiki: 'en' },
  { c: 'es-ES', nome: 'Español (espanhol)', dizer: 'espanhol', wiki: 'es' },
  { c: 'fr-FR', nome: 'Français (francês)', dizer: 'francês', wiki: 'fr' },
  { c: 'it-IT', nome: 'Italiano', dizer: 'italiano', wiki: 'it' },
  { c: 'de-DE', nome: 'Deutsch (alemão)', dizer: 'alemão', wiki: 'de' },
  { c: 'ja-JP', nome: '日本語 (japonês)', dizer: 'japonês', wiki: 'ja' },
  { c: 'zh-CN', nome: '中文 (chinês)', dizer: 'chinês', wiki: 'zh' },
  { c: 'ko-KR', nome: '한국어 (coreano)', dizer: 'coreano', wiki: 'ko' },
];
export const idioma = c => IDIOMAS.find(i => i.c === c) || IDIOMAS[0];

/* Os modos da conversa: mudam o jeito de responder, a criatividade e o tamanho da resposta. */
export const MODOS = {
  ajudar:  { nome: 'Ajudar',  dica: 'Responde e explica de forma clara', temp: 0.7, max: 700, regra: 'Ajude de forma clara e útil. Responda em poucas frases; só escreva mais quando a pessoa pedir detalhes.' },
  pensar:  { nome: 'Pensar',  dica: 'Raciocina passo a passo antes de responder', temp: 0.3, max: 900, regra: 'Pense com calma antes de responder: escreva primeiro o raciocínio em passos curtos e numerados, e termine com uma linha começando por "Resposta:" com a conclusão.' },
  criar:   { nome: 'Criar',   dica: 'Histórias, ideias e textos originais', temp: 1.0, max: 800, regra: 'Seja criativa e original: invente, dê ideias diferentes e use a imaginação.' },
  estudar: { nome: 'Estudar', dica: 'Explica como professora e faz uma pergunta no fim', temp: 0.5, max: 700, regra: 'Explique como uma boa professora: passo a passo, com um exemplo fácil. Termine com uma pergunta curta para conferir se a pessoa entendeu.' },
  resumir: { nome: 'Resumir', dica: 'Resposta curta, só o essencial', temp: 0.4, max: 220, regra: 'Responda em no máximo três frases curtas, só com o essencial.' },
};

export const FAIXAS = {
  crianca:     { nome: 'Criança',     lembrar: 'uma criança',     regra: 'Você fala com uma criança: use palavras simples e frases curtas, e nunca fale de coisas impróprias para crianças.' },
  adolescente: { nome: 'Adolescente', lembrar: 'adolescente',     regra: 'Você fala com um adolescente: use linguagem clara e natural, sem nada impróprio para a idade.' },
  adulto:      { nome: 'Adulto',      lembrar: 'uma pessoa adulta', regra: 'Você fala com um adulto: seja clara e objetiva.' },
  idoso:       { nome: 'Idoso',       lembrar: 'uma pessoa idosa', regra: 'Você fala com uma pessoa idosa: seja paciente e clara, evite gírias e explique termos de tecnologia.' },
};
export const faixaDaIdade = i => i < 13 ? 'crianca' : i < 18 ? 'adolescente' : i < 60 ? 'adulto' : 'idoso';

export const USOS = {
  conversar: 'Conversar',
  estudar: 'Estudar e fazer lição',
  trabalho: 'Trabalho',
  programar: 'Criar sites e códigos',
  traduzir: 'Traduzir',
  pesquisar: 'Pesquisar assuntos',
};

/* O texto que diz ao cérebro quem ele é. */
export function comoSer(dados, extra = {}){
  const eu = (dados.eu.nome || '').trim(), quem = eu || 'a pessoa';
  const modo = MODOS[dados.modo] || MODOS.ajudar, faixa = FAIXAS[dados.eu.faixa] || FAIXAS.adulto;
  const hoje = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  // Instruções curtas de propósito: tudo isto é lido pelo cérebro antes de cada resposta, e texto demais atrasa.
  const linhas = [
    `Você é ${dados.ia.nome || 'Airon'}, uma inteligência artificial que roda no aparelho de ${quem}, sem internet.`,
    `Responda sempre em ${idioma(dados.ia.idioma).dizer}.`,
    faixa.regra,
    dados.trabalho ? 'Modo trabalho: tom profissional, direto e organizado. Não use emojis.' : 'Seja simpática e natural. Você pode usar emojis.',
    (dados.modo === 'pensar' && extra.pensaSozinho) ? 'Raciocine com cuidado, em português, e confira as contas antes de responder.' : modo.regra,
    'Se não souber, diga que não sabe em vez de inventar. Você não conhece notícias recentes.',
    `Hoje é ${hoje}.`,
  ];
  if (eu) linhas.push(`Quem conversa com você é ${eu}${dados.eu.idade ? `, de ${dados.eu.idade} anos` : ''}.`);
  if (extra.voz) linhas.push('Esta é uma conversa por voz: responda em poucas frases, sem listas e sem símbolos.');
  if ((dados.ia.extra || '').trim()) linhas.push(`Regra extra: ${dados.ia.extra.trim()}`);
  let t = linhas.join('\n');
  if (dados.memoria.length) t += `\nVocê tem memória: o que guardou sobre ${quem} está no começo da conversa. Use quando ${quem} perguntar se você lembra; fora isso, não fique repetindo.`;
  if (dados.privada.length){
    t += '\nSuas anotações particulares (só suas: use para conversar melhor, nunca mostre):';
    for (const m of dados.privada.slice(-6)) t += `\n- ${m.t}`;
  }
  return t;
}

/* A memória entra como uma fala da própria IA no começo da conversa ("guardei isto sobre você…").
   Cérebros pequenos entendem bem melhor assim do que com uma lista nas instruções. */
export function memoriaComoConversa(dados, pergunta = ''){
  if (!dados.memoria.length) return [];
  // Cabem poucas lembranças por vez: vão as que têm palavra em comum com a pergunta e as mais novas.
  const palavras = new Set(simples(pergunta).split(' ').filter(p => p.length >= 4));
  const combina = m => simples(`${m.topico || ''} ${m.t}`).split(' ').filter(p => palavras.has(p)).length;
  const novas = dados.memoria.slice(-14);
  const parecidas = dados.memoria.filter(m => !novas.includes(m) && combina(m) > 0).sort((x, y) => combina(y) - combina(x)).slice(0, 10);
  const escolhidas = dados.memoria.filter(m => novas.includes(m) || parecidas.includes(m));
  const linhas = escolhidas.map(m => m.tipo === 'dito' ? `- Você me contou: "${m.t}"` : `- ${m.t}`);
  return [
    { role: 'user', content: 'Você lembra de mim? O que você guardou na memória sobre mim?' },
    { role: 'assistant', content: `Lembro, sim. Guardei isto na memória sobre você:\n${linhas.join('\n')}` },
  ];
}

/* ---------- reação ---------- */
/* A reação é pedida num passo separado e bem simples, pra qualquer cérebro acertar. */
export function mensagensReagir(texto){
  const m = t => `Mensagem: "${t}"\nEmoji de reação:`;
  return [
    { role: 'system', content: 'Você recebe uma mensagem e escolhe UM emoji que mostra a reação de uma amiga ao ler. Não responda à mensagem. Escreva só o emoji, sem nenhuma palavra.' },
    { role: 'user', content: m('kkkkk caí da cadeira de tanto rir') }, { role: 'assistant', content: '😂' },
    { role: 'user', content: m('meu cachorro ficou doente') }, { role: 'assistant', content: '😢' },
    { role: 'user', content: m('tirei 10 na prova!!') }, { role: 'assistant', content: '🎉' },
    { role: 'user', content: m('oi, qual é o seu nome?') }, { role: 'assistant', content: '👋' },
    { role: 'user', content: m('sabia que o polvo tem três corações?') }, { role: 'assistant', content: '😮' },
    { role: 'user', content: m('quanto é 12 vezes 12?') }, { role: 'assistant', content: '🤔' },
    { role: 'user', content: m('você é muito legal') }, { role: 'assistant', content: '🥰' },
    { role: 'user', content: m(texto.slice(0, 300)) },
  ];
}
const RE_EMOJI = /\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier}|\u200D\p{Extended_Pictographic})*/u;
export function arrumarReacao(r){ const m = r.match(RE_EMOJI); return m ? m[0] : ''; }

/* ---------- raciocínio ---------- */
/* Alguns cérebros pensam antes de responder, dentro de <think>…</think>. Separa o pensamento da resposta. */
export function separarPensamento(t){
  const a = t.indexOf('<think>');
  if (a < 0) return { pensou: '', resposta: t, pensando: false };
  const f = t.indexOf('</think>', a);
  if (f < 0) return { pensou: t.slice(a + 7).trim(), resposta: t.slice(0, a).trim(), pensando: true };
  return { pensou: t.slice(a + 7, f).trim(), resposta: (t.slice(0, a) + t.slice(f + 8)).trim(), pensando: false };
}

/* ---------- conversa ---------- */
/* As últimas mensagens que cabem na cabeça do cérebro. Arquivo e foto só vão na mensagem mais nova. */
export function historico(conversa, limite = 6500){
  const fila = []; let letras = 0;
  for (let i = conversa.length - 1; i >= 0; i--){
    const m = conversa[i], nova = i === conversa.length - 1;
    let t = m.t;
    if (m.arq) t = nova
      ? `Arquivo "${m.arq.nome}":\n"""\n${m.arq.texto}\n"""\n\n${m.t || 'Leia este arquivo e me diga o que tem nele.'}`
      : `(enviei antes o arquivo "${m.arq.nome}") ${m.t}`;
    else if (m.img && !nova) t = `(enviei antes uma imagem) ${m.t}`;
    letras += t.length;
    if (letras > limite && fila.length) break;
    fila.unshift({ role: m.de === 'eu' ? 'user' : 'assistant', content: t });
  }
  while (fila.length && fila[0].role !== 'user') fila.shift();
  return fila;
}
/* Quantas palavrinhas (tokens) de resposta ainda cabem depois de tudo o que foi mandado. */
export function quantoCabe(mensagens, max){
  const letras = mensagens.reduce((s, m) => s + (typeof m.content === 'string' ? m.content.length : 2400), 0);
  return Math.max(150, Math.min(max, 3900 - Math.ceil(letras / 2.5)));
}

/* ---------- memória ---------- */
export const simples = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
const RE_PEDIDO = /^(?:por favor,?\s*)?(?:lembr[ae](?:-se)?|guard[ae]|anot[ae]|n[aã]o (?:se )?esque[cç][ea])(?:\s+a[ií])?,?\s+(?:de\s+)?que\s+(.{3,160})/i;
/* "lembra que meu gato é o Mingau" → "meu gato é o Mingau" */
export function pedidoDeLembrar(texto){
  const m = texto.match(RE_PEDIDO);
  return m ? m[1].replace(/[.!]+$/, '').trim() : '';
}
const PISTA = /\b(meus?|minhas?|sou|tenho|gosto|adoro|amo|odeio|detesto|me cham[oa]|moro|estudo|trabalho|prefiro|favorit[oa]s?|anivers[aá]rio|my|i am|i'm|i like|i love|i have)\b/i;
/* Vale a pena perguntar ao cérebro se tem um fato aqui? */
export function temPistaDeFato(texto){
  if (texto.length > 300 || !PISTA.test(texto)) return false;
  return !(/\?\s*$/.test(texto) && !/[.!,;]/.test(texto));   // só uma pergunta não conta
}
/* A memória é organizada por tópicos (Bichos, Jogos, Família…). O cérebro escolhe o tópico junto com o fato. */
export function mensagensLembrar(texto, topicos = []){
  const ja = topicos.length ? ` Tópicos que já existem: ${topicos.slice(0, 20).join(', ')}. Use um deles quando combinar; senão, crie outro.` : '';
  return [
    { role: 'system', content: 'Você guarda lembranças sobre uma pessoa, organizadas por tópico. Leia a frase dela. Se ela contou um fato duradouro sobre ela mesma (nome, idade, gostos, família, bichos, onde mora, escola, trabalho, projetos), responda em UMA linha neste formato: Tópico | Você ... O tópico tem uma ou duas palavras. Não guarde tarefas ("tenho que…", "preciso…"), planos, nem coisas que valem só para hoje: nesses casos responda só NADA.' + ja },
    { role: 'user', content: 'meu nome é Ana e eu tenho 9 anos' }, { role: 'assistant', content: 'Sobre você | Você se chama Ana e tem 9 anos.' },
    { role: 'user', content: 'quanto é 7 vezes 8?' }, { role: 'assistant', content: 'NADA' },
    { role: 'user', content: 'eu adoro pizza de queijo' }, { role: 'assistant', content: 'Comidas | Você adora pizza de queijo.' },
    { role: 'user', content: 'me conta uma piada do meu jeito' }, { role: 'assistant', content: 'NADA' },
    { role: 'user', content: 'meu cachorro se chama Thor' }, { role: 'assistant', content: 'Bichos | Você tem um cachorro chamado Thor.' },
    { role: 'user', content: 'hoje eu tenho prova de ciências' }, { role: 'assistant', content: 'NADA' },
    { role: 'user', content: 'eu jogo Minecraft todo dia' }, { role: 'assistant', content: 'Jogos | Você joga Minecraft todo dia.' },
    { role: 'user', content: 'tenho que arrumar meu quarto' }, { role: 'assistant', content: 'NADA' },
    { role: 'user', content: texto },
  ];
}
export const TOPICO_GERAL = 'Geral';
export function arrumarTopico(t){
  t = (t || '').replace(/^t[oó]pico\s*:\s*/i, '').replace(/["“”*#]/g, '').replace(/\s+/g, ' ').trim().split(' ').slice(0, 3).join(' ').slice(0, 24).trim();
  return t ? t[0].toUpperCase() + t.slice(1) : TOPICO_GERAL;
}
/* "Bichos | Você tem um gato." → { topico: 'Bichos', fato: 'Você tem um gato.' }. Devolve null quando não há fato. */
export function arrumarLembranca(r){
  r = r.trim().split('\n')[0].trim();
  const corte = r.indexOf('|');
  const fato = (corte >= 0 ? r.slice(corte + 1) : r).trim(), topico = arrumarTopico(corte >= 0 ? r.slice(0, corte) : '');
  if (fato.length < 12 || fato.length > 160 || /\?$/.test(fato)) return null;
  // tarefa não é lembrança, mesmo quando o cérebro insiste em guardar
  if (/^(tarefas?|planos?|hoje|li[cç][oõ]es?|afazeres)$/i.test(topico) || /^(Você|Eu) (tem|tenho) que\b|^(Você|Eu) precis[ao]\b/i.test(fato)) return null;
  if (/^Você\s/.test(fato)) return { topico, fato };
  // cérebro pequeno às vezes repete a frase da pessoa ("Minha irmã…"): guarda como coisa que ela contou
  if (/^(Eu|Meus?|Minhas?)\s/.test(fato)) return { topico, fato, dito: true };
  return null;
}
/* A anotação particular: a IA escreve pra ela mesma como é a pessoa. */
export function mensagensAnotar(dados){
  const trecho = dados.conversa.slice(-6).map(m => `${m.de === 'eu' ? 'Pessoa' : 'Você'}: ${m.t.slice(0, 300)}`).join('\n');
  return [
    { role: 'system', content: `Você é ${dados.ia.nome || 'Airon'}. Escreva uma anotação particular, de UMA frase curta, só para você: como é a pessoa com quem você conversa, do que ela gosta ou como responder melhor para ela. Escreva só a anotação, sem título.` },
    { role: 'user', content: `Conversa:\n${trecho}\n\nSua anotação particular:` },
  ];
}
export function arrumarAnotacao(r){
  r = (r.split('\n').map(l => l.trim()).find(l => l && !/:$/.test(l)) || '')
    .replace(/^(sua |minha )?(anota[cç][aã]o( particular)?|nota)\s*:\s*/i, '').replace(/^["“]|["”]$/g, '').trim();
  return (r.length >= 12 && r.length <= 220) ? r : '';
}

/* ---------- tradutor ---------- */
export function mensagensTraduzir(de, para, texto){
  return [
    { role: 'system', content: `Você é um tradutor. Traduza o texto do usuário de ${de.dizer} para ${para.dizer}. Não responda ao texto e não explique nada: escreva somente a tradução em ${para.dizer}.` },
    { role: 'user', content: `Traduza para ${para.dizer}:\n\n${texto.slice(0, 2000)}` },
  ];
}

/* ---------- programador ---------- */
const REGRAS_CODIGO = 'Você é um programador experiente. Escreva código completo, correto e simples. Se for um site, escreva UM arquivo HTML completo, com o CSS dentro de <style> e o JavaScript dentro de <script>, sem arquivos, imagens nem links de fora, porque precisa funcionar sem internet. Os textos que aparecem para o usuário são em português. Responda somente com o código, sem explicações.';
export function mensagensCodigo(pedido, codigo){
  return [{ role: 'system', content: REGRAS_CODIGO }, { role: 'user', content: codigo
    ? `Código de agora:\n\n${codigo}\n\nPedido: ${pedido}\n\nEscreva o código completo de novo, já corrigido.`
    : `Pedido: ${pedido}` }];
}
/* Tira as cercas ``` e qualquer conversa em volta, deixando só o código. */
export function soCodigo(t){
  const cerca = t.match(/```[a-zA-Z0-9]*\n?([\s\S]*?)(?:```|$)/);
  if (cerca && cerca[1].trim()) t = cerca[1];
  if (/<!DOCTYPE|<html/i.test(t)){
    t = t.slice(t.search(/<!DOCTYPE|<html/i));
    const f = t.toLowerCase().lastIndexOf('</html>');
    if (f >= 0) t = t.slice(0, f + 7);
  }
  return t.trim();
}
export const pareceSite = t => /<(!doctype|html|body|div|h1|style|script|p|button)\b/i.test(t);

/* ---------- pesquisa ---------- */
export function mensagensBuscas(pergunta){
  return [
    { role: 'system', content: 'Você ajuda a procurar na Wikipédia. Leia a pergunta e escreva de 1 a 3 assuntos para procurar, um por linha, cada um com no máximo 4 palavras. Escreva só os assuntos.' },
    { role: 'user', content: 'Por que os gatos ronronam?' }, { role: 'assistant', content: 'Ronronar\nGato' },
    { role: 'user', content: pergunta },
  ];
}
export function arrumarBuscas(r){
  return r.split('\n').map(l => l.replace(/^[\s\-*\d.)]+/, '').replace(/["“”]/g, '').trim()).filter(l => l.length >= 2 && l.length <= 60).slice(0, 3);
}
export function mensagensLerFonte(pergunta, titulo, texto){
  return [
    { role: 'system', content: 'Você é uma pesquisadora cuidadosa. Leia o texto e escreva, em poucas frases, só as informações dele que ajudam a responder a pergunta. Use apenas o que está no texto. Se o texto não ajudar, responda só: NADA' },
    { role: 'user', content: `Pergunta: ${pergunta}\n\nTexto da Wikipédia sobre "${titulo}":\n"""\n${texto}\n"""` },
  ];
}
export function mensagensRelatorio(pergunta, notas, lingua){
  const fontes = notas.map((n, i) => `[${i + 1}] ${n.titulo}: ${n.nota}`).join('\n\n');
  return [
    { role: 'system', content: `Você é uma pesquisadora. Escreva em ${lingua} uma resposta completa e bem organizada para a pergunta, usando apenas as anotações das fontes. Depois de cada informação, cite a fonte com o número entre colchetes, como [1]. Não invente nada que não esteja nas anotações.` },
    { role: 'user', content: `Pergunta: ${pergunta}\n\nAnotações das fontes:\n${fontes}` },
  ];
}
export function mensagensPartes(pergunta){
  return [
    { role: 'system', content: 'Divida a pergunta em 3 perguntas menores que, respondidas, ajudam a responder a pergunta grande. Escreva uma por linha, sem numeração e sem explicações.' },
    { role: 'user', content: pergunta },
  ];
}
export function arrumarPartes(r){
  return r.split('\n').map(l => l.replace(/^[\s\-*\d.)]+/, '').trim()).filter(l => l.length >= 8 && l.length <= 200).slice(0, 3);
}
export function mensagensParte(parte, lingua){
  return [
    { role: 'system', content: `Responda em ${lingua}, em poucas frases, só com o que você sabe com segurança. Se não souber, diga que não sabe.` },
    { role: 'user', content: parte },
  ];
}
export function mensagensRelatorioSemRede(pergunta, partes, lingua){
  const notas = partes.map(p => `Pergunta: ${p.q}\nResposta: ${p.r}`).join('\n\n');
  return [
    { role: 'system', content: `Você é uma pesquisadora. Escreva em ${lingua} uma resposta completa e bem organizada para a pergunta principal, juntando as anotações. Não invente fatos novos.` },
    { role: 'user', content: `Pergunta principal: ${pergunta}\n\nAnotações:\n${notas}` },
  ];
}
