// Hält die App-Dateien offline bereit. Bei Änderungen an der App die Nummer erhöhen.
const CACHE = "einkaufszettel-v16";
const FILES = ["./", "index.html", "style.css?v=16", "app.js?v=16", "config.js?v=16", "manifest.webmanifest?v=16", "icon-192.png?v=16", "icon-512.png?v=16", "apple-touch-icon.png?v=16", "favicon.png?v=16", "logo.jpg?v=16"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Zuerst aus dem Netz (damit Updates sofort ankommen), offline aus dem Speicher.
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request, { cache: "no-cache" }).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match("index.html")))
  );
});
