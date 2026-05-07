// ===== Service Worker para soporte offline básico (PWA) =====

const CACHE = "sabor-ecuatoriano-v1";
const RECURSOS = [
  "./",
  "./index.html",
  "./assets/styles.css",
  "./js/app.js",
  "./js/repo.js",
  "./js/cart.js",
  "./js/view.js",
  "./js/validation.js",
  "./data/productos.json",
  "./manifest.json"
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(RECURSOS))
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
});

self.addEventListener("fetch", (e) => {
  e.respondWith(
    caches.match(e.request).then(resp => resp || fetch(e.request))
  );
});