// Service worker simples: deixa o NikleX ser instalado como app.
// Não guarda nada: o jogo sempre vem da internet, então nunca fica desatualizado.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
