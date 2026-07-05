/* 希望の讃美歌 プレーヤー — Service Worker
   アプリ本体（シェル）をキャッシュしてホーム画面アプリとして起動できるようにする。
   YouTube の再生自体はインターネット接続が必要。 */
var CACHE = "kibou-hymn-v1";
var SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icon-180.png",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) { return c.addAll(SHELL); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k !== CACHE) return caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  var url = new URL(e.request.url);
  /* YouTube などの外部リソースには関与しない */
  if (url.origin !== location.origin) return;
  /* アプリ本体はネットワーク優先（更新を反映）、オフライン時はキャッシュ */
  e.respondWith(
    fetch(e.request).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
      return res;
    }).catch(function () {
      return caches.match(e.request);
    })
  );
});
