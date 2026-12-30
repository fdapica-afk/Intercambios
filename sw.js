'use strict';
// Guarda la app entera para que se abra sin internet. VERSION cambia con cada publicación (node version.js) y es lo que hace que llegue la nueva.
// Las listas y las partidas están en localStorage: aquí no se tocan.
const VERSION = '3b2a66ebc6';
const FILES = ['./', 'style.css', 'engine.js', 'cuento.js', 'juegos.js', 'app.js', 'gabarito.woff2', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
const NAME = 'intercambios-' + VERSION;
// O se guardan todos los archivos o ninguno: si falla la descarga, sigue la versión anterior completa.
addEventListener('install', e => e.waitUntil((async () => {
  const got = await Promise.all(FILES.map(async f => { const r = await fetch(`${f}?v=${VERSION}`, { cache: 'reload' }); if (!r.ok) throw new Error(f); return [f, r]; }));
  const c = await caches.open(NAME); await Promise.all(got.map(([f, r]) => c.put(f, r))); await skipWaiting();
})()));
addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('intercambios-') && k != NAME) await caches.delete(k);
  await clients.claim();
})()));
addEventListener('fetch', e => {
  const u = new URL(e.request.url), root = new URL('./', location).pathname; if (e.request.method != 'GET' || u.origin != location.origin || !u.pathname.startsWith(root)) return;
  const f = u.pathname.slice(root.length).replace(/^(index\.html)?$/, './'); if (!FILES.includes(f)) return;
  e.respondWith((async () => (await (await caches.open(NAME)).match(f)) || fetch(e.request))());
});
