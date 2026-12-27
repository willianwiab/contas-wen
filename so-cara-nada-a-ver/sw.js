/* Só cara nada a ver: abre mesmo sem internet. Sempre tenta a versão nova primeiro;
   a cópia guardada só entra quando a internet falha. */
const CACHE = 'so-cara-v5', ARQUIVOS = ['./', 'three.min.js', 'online.js', 'conquistas.js', 'desafio.js', 'surpresas.js', 'perfis.js', 'manifest.webmanifest', 'icone-64.png', 'icone-180.png', 'icone-512.png'];
importScripts('turmas-novas.js');
ARQUIVOS.push('turmas-novas.js', 'mais-falas.js', ...TURMAS_NOVAS.flatMap(t => t.nomes.map((_, i) => 'baloes/' + t.arq + '-' + i + '.webp')));
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('so-cara-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || r.headers.has('range') || u.pathname.endsWith('.mp3')) return;
  const chave = r.mode === 'navigate' ? './' : r;
  e.respondWith(fetch(r).then(x => { if (x.ok && x.type === 'basic') { const y = x.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(chave, y))); } return x; }).catch(async () => (await caches.match(chave, { ignoreSearch: true })) || Response.error()));
});
