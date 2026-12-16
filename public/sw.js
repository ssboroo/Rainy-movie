const offlineCache = "kinomon-offline-v1";
const offlinePage = "/offline.html";
const assets = [offlinePage, "/icon-192.png", "/icon-512.png"];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(offlineCache).then(cache => cache.addAll(assets)));
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(Promise.all([
    caches.keys().then(keys => Promise.all(keys
      .filter(key => key.startsWith("kinomon-offline-") && key !== offlineCache)
      .map(key => caches.delete(key)))),
    self.clients.claim()
  ]));
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (request.mode === "navigate") {
    if (["/admin", "/auth", "/login", "/my-list"].some(path => url.pathname === path || url.pathname.startsWith(path + "/"))) return;
    event.respondWith(fetch(request).catch(async () => (await caches.match(offlinePage)) ?? Response.error()));
    return;
  }
  if (assets.includes(url.pathname)) {
    event.respondWith(caches.match(url.pathname).then(response => response ?? fetch(request)));
  }
});
