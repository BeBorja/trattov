// trattoV: lavora anche senza internet e scarica da sola le nuove versioni.
// Questo file lo genera build.py: la versione cambia a ogni rilascio e il browser se ne accorge.
const VERSION = '1.1.0';
const SHELL = 'trattov-app-' + VERSION, RUNTIME = 'trattov-risorse-1';
const ASSETS = ['./', './index.html', './installa.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png', './icons/favicon-32.png'];

const LIBS = ["https://cdn.jsdelivr.net/npm/paper@0.12.18/dist/paper-core.min.js", "https://cdn.jsdelivr.net/npm/jspdf@4.2.1/dist/jspdf.umd.min.js", "https://cdn.jsdelivr.net/npm/svg2pdf.js@2.9.0/dist/svg2pdf.umd.min.js", "https://cdn.jsdelivr.net/npm/ag-psd@34.2.6/dist/bundle.js", "https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/build/pdf.min.mjs", "https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/build/pdf.worker.min.mjs"];
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    await caches.open(SHELL).then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' }))));
    // le librerie (PDF, PSD, esportazione) subito in copia: funzionano offline anche se non le hai ancora usate
    const rc = await caches.open(RUNTIME);
    await Promise.allSettled(LIBS.map(async u => { if (await rc.match(u)) return; const r = await fetch(new Request(u, { mode: 'cors', credentials: 'omit' })); if (r.ok) await rc.put(u, r); }));
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('trattov-app-') && k !== SHELL) await caches.delete(k);
    await self.clients.claim();
  })());
});
// la nuova versione parte solo quando lo chiedi tu dall'avviso «Aggiorna»
self.addEventListener('message', e => { if (e.data === 'skipWaiting') self.skipWaiting(); });

self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin === location.origin) {
    if (r.mode === 'navigate') {
      const app = /\/$|\/index\.html$/.test(u.pathname);
      // l'app: subito dalla copia (funziona offline); le altre pagine (come Installa): dalla rete, con la copia come riserva
      e.respondWith(app ? caches.open(SHELL).then(c => c.match('./index.html')).then(m => m || fetch(r)) : fetch(r).catch(() => caches.open(SHELL).then(c => c.match(r, { ignoreSearch: true })).then(m => m || Response.error())));
      return;
    }
    e.respondWith(caches.open(SHELL).then(c => c.match(r, { ignoreSearch: true })).then(m => m || fetch(r)));
    return;
  }
  // librerie con versione fissa e file dei font: una volta scaricati restano
  if (u.hostname === 'cdn.jsdelivr.net' || u.hostname === 'fonts.gstatic.com') { e.respondWith(cacheFirst(r)); return; }
  // elenchi dei font: subito dalla copia, poi aggiornati in sottofondo
  if (u.hostname === 'fonts.googleapis.com') { e.respondWith(freshLater(r)); return; }
});
async function cacheFirst(r) {
  const c = await caches.open(RUNTIME), m = await c.match(r); if (m) return m;
  const res = await fetch(r); if (res.ok) c.put(r, res.clone()); return res;
}
async function freshLater(r) {
  // chiesti in modalità CORS si possono tenere in copia (servono per i caratteri dell'interfaccia senza internet)
  const c = await caches.open(RUNTIME), m = await c.match(r.url);
  const net = fetch(new Request(r.url, { mode: 'cors', credentials: 'omit' }))
    .then(res => { if (!res.ok) throw new Error(String(res.status)); c.put(r.url, res.clone()); return res; })
    .catch(() => fetch(r)).catch(() => m || Response.error());
  return m || net;
}
