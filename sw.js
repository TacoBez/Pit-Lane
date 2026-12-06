var CACHE = "pitlane-v53";
var FILES = ["./", "./index.html", "./manifest.json", "./icon.svg",
  "./apple-touch-icon.png", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).catch(function () {}));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.map(function (k) { return k === CACHE ? null : caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function fresh(req) {
  return fetch(req).then(function (res) {
    if (res && res.ok) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(req, copy); });
    }
    return res;
  });
}

self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  if (e.request.url.indexOf("__chk=") > -1) return;
  // Never touch the API: /api/connect answers with a cross-origin redirect,
  // which a service worker cannot hand back to a navigation request.
  if (new URL(e.request.url).pathname.indexOf("/api/") === 0) return;
  var isPage = e.request.mode === "navigate" ||
    (e.request.headers.get("accept") || "").indexOf("text/html") > -1;

  if (isPage) {
    e.respondWith(
      fresh(e.request).catch(function () {
        return caches.match(e.request).then(function (hit) {
          return hit || caches.match("./index.html");
        });
      })
    );
    return;
  }

  e.respondWith(
    caches.match(e.request).then(function (hit) {
      if (hit) { fresh(e.request).catch(function () {}); return hit; }
      return fresh(e.request).catch(function () { return hit; });
    })
  );
});
