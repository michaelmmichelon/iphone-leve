// Service worker: guarda os arquivos do app no aparelho para abrir sem internet.
// Ao mudar qualquer arquivo, troque a VERSAO: o celular baixa tudo de novo.
const VERSAO = 'iphone-leve-v1';
const ARQUIVOS = [
  './', 'index.html', 'app.css', 'tema.css', 'ui.js', 'conteudo.js', 'app.js', 'manifest.webmanifest',
  'icones/icone-180.png', 'icones/icone-192.png', 'icones/icone-512.png',
];

self.addEventListener('install', (ev) => {
  ev.waitUntil(caches.open(VERSAO).then((c) => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (ev) => {
  ev.waitUntil(
    caches.keys()
      .then((nomes) => Promise.all(nomes.filter((n) => n !== VERSAO).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

// Cache primeiro (abre na hora) e, em paralelo, busca a versão nova para a próxima abertura.
self.addEventListener('fetch', (ev) => {
  const url = new URL(ev.request.url);
  if (ev.request.method !== 'GET' || url.origin !== location.origin) return;
  ev.respondWith(
    caches.open(VERSAO).then(async (cache) => {
      const salvo = await cache.match(ev.request, { ignoreSearch: true });
      const daRede = fetch(ev.request)
        .then((resp) => { if (resp.ok) cache.put(ev.request, resp.clone()); return resp; })
        .catch(() => salvo);
      return salvo || daRede;
    }),
  );
});
