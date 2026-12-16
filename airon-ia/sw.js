/* =========================================================
   Airon IA · sw.js — o que deixa o app abrir sem internet.

   Os arquivos do app ficam guardados no IndexedDB, e não no
   cache comum. Motivo: os outros jogos do site limpam o cache
   comum inteiro quando atualizam, e isso apagaria a Airon.

   Internet primeiro (pra versão nova aparecer na hora), e o
   que está guardado entra quando não tem internet. O motor da
   IA é grande e nunca muda de nome, então ele vem do guardado.
   ========================================================= */
const BANCO = 'airon-ia-app', LOJA = 'arquivos';
const MOTOR = 'web-llm-0.2.84.js';
const ARQUIVOS = ['./index.html', './app.js', './instrucoes.js', './manifest.webmanifest', './logo.webp', './avatar.svg',
  './icone-192.png', './icone-512.png', './pdf.min.mjs', './pdf.worker.min.mjs', './' + MOTOR];
const PASTA = new URL('./', self.location).pathname;

function chave(url){
  let p = new URL(url, self.location).pathname;
  if (p.endsWith('/')) p += 'index.html';
  return p;
}
function abrir(){
  return new Promise((ok, erro) => {
    const p = indexedDB.open(BANCO, 1);
    p.onupgradeneeded = () => p.result.createObjectStore(LOJA);
    p.onsuccess = () => ok(p.result);
    p.onerror = () => erro(p.error);
  });
}
async function guardar(k, resposta){
  const corpo = await resposta.arrayBuffer(), tipo = resposta.headers.get('content-type') || '';
  const banco = await abrir();
  await new Promise((ok, erro) => {
    const t = banco.transaction(LOJA, 'readwrite');
    t.objectStore(LOJA).put({ corpo, tipo }, k);
    t.oncomplete = ok; t.onerror = () => erro(t.error);
  });
  banco.close();
}
async function pegar(k){
  const banco = await abrir();
  const r = await new Promise((ok, erro) => {
    const p = banco.transaction(LOJA).objectStore(LOJA).get(k);
    p.onsuccess = () => ok(p.result); p.onerror = () => erro(p.error);
  });
  banco.close();
  return r ? new Response(r.corpo, { headers: { 'Content-Type': r.tipo } }) : null;
}

self.addEventListener('install', ev => {
  self.skipWaiting();
  ev.waitUntil(Promise.all(ARQUIVOS.map(async a => {
    const r = await fetch(a, { cache: 'no-cache' });
    if (r.ok) await guardar(chave(a), r);
  })).catch(() => {}));
});
self.addEventListener('activate', ev => ev.waitUntil(self.clients.claim()));

self.addEventListener('fetch', ev => {
  const pedido = ev.request, url = new URL(pedido.url);
  if (pedido.method !== 'GET' || url.origin !== self.location.origin || !url.pathname.startsWith(PASTA)) return;
  const k = chave(pedido.url);
  const daRede = () => fetch(pedido).then(r => {
    if (r.ok) guardar(k, r.clone()).catch(() => {});
    return r;
  });
  if (k.endsWith('/' + MOTOR)){
    ev.respondWith(pegar(k).catch(() => null).then(r => r || daRede()));
    return;
  }
  ev.respondWith(daRede().catch(async () =>
    (await pegar(k).catch(() => null))
    || (pedido.mode === 'navigate' && await pegar(chave('./index.html')).catch(() => null))
    || Response.error()));
});
