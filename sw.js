const CACHE = "hatakeneko-v1.5.3";
const ASSETS = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./icon-512-maskable.png"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS))); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  if(e.request.method !== "GET") return;
  // ページ本体はネット優先(常に最新版を表示)。圏外の時だけキャッシュで動く
  if(e.request.mode === "navigate"){
    e.respondWith(
      fetch(e.request, {cache: "no-store"}).then(res => {
        if(res.ok){ const cp = res.clone(); caches.open(CACHE).then(c => c.put("./index.html", cp)); }
        return res;
      }).catch(() => caches.match("./index.html"))
    );
    return;
  }
  // アイコン等の部品はキャッシュ優先(高速)
  e.respondWith(
    caches.match(e.request, {ignoreSearch: true}).then(hit => {
      const net = fetch(e.request).then(res => {
        if(res.ok){ const cp = res.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); }
        return res;
      }).catch(() => hit || caches.match("./index.html"));
      return hit || net;
    })
  );
});
