/* Tatka Bazar sw.js | v11 — SEPARATED ROLES: Admin / Accounts / HR / Rep */
/* কাজ: পুরানো ক্যাশ মুছে নতুন ফাইল দেখানো। index + app বদলালেই এই ফাইলের v11 বদলাতে হবে। */
const CACHE_NAME = 'tatka-bazar-v11';
const FILES_TO_CACHE = [
  './',
  './index.html',
  './app.js',
  './locations.js',
  './style.css',
  './logo.svg'
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(FILES_TO_CACHE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.map((k) => { if (k !== CACHE_NAME) return caches.delete(k); }))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then((res) => {
      const copy = res.clone();
      caches.open(CACHE_NAME).then((c) => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request))
  );
});
