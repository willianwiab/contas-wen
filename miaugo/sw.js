// MiauGo instalado como app: guarda os arquivos do jogo para abrir rápido e funcionar com internet ruim.
// A página sempre tenta a versão nova primeiro; o resto (bibliotecas e o farejador de gatos) vem do que já foi guardado.
var CAIXA = "miaugo-app-v14";
var BASE = ["./", "index.html", "tf.min.js", "coco-ssd.min.js", "peerjs-1.5.5.min.js", "manifest.webmanifest", "icone-192.png", "icone-512.png"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CAIXA).then(function (c) { return c.addAll(BASE); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf("miaugo-app-") === 0 && k !== CAIXA; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  var meu = url.origin === location.origin;
  var guardavel = meu || url.hostname === "storage.googleapis.com" || url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com";
  if (!guardavel) return;
  var pagina = req.mode === "navigate" || (meu && /(\/|index\.html)$/.test(url.pathname));
  e.respondWith(caches.open(CAIXA).then(function (c) {
    function busca() {
      return fetch(req).then(function (r) {
        if (r && (r.ok || r.type === "opaque")) c.put(req, r.clone());
        return r;
      });
    }
    if (pagina) return busca().catch(function () { return c.match(req, { ignoreSearch: true }).then(function (r) { return r || c.match("index.html"); }); });
    return c.match(req).then(function (r) { return r || busca(); });
  }));
});
