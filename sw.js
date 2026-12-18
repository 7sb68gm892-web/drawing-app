// Keeps a copy of the app on the iPad so it works without internet.
// With internet, the newest version is always fetched first, so updates
// show up right away. Without internet, the saved copy is used.
// Change VERSION whenever the app's files change.
const VERSION = "rhyan-v17";
const FILES = [
  "./",
  "./index.html",
  "./style.css",
  "./app.js",
  "./pages.js",
  "./trace.js",
  "./games.js",
  "./play.js",
  "./learn.js",
  "./art.js",
  "./manifest.webmanifest",
  "./icons/icon-180.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(VERSION)
      .then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Network first (gives up after 4 seconds, e.g. on a plane), then the saved copy.
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  const key = req.mode === "navigate" ? "./index.html" : req;
  event.respondWith(
    caches.open(VERSION).then((cache) => {
      const network = fetch(req, { cache: "no-cache" }).then((res) => {
        if (res && res.ok) cache.put(key, res.clone());
        return res;
      });
      const timeout = new Promise((resolve) => setTimeout(resolve, 4000));
      return Promise.race([network, timeout])
        .catch(() => null)
        .then((res) => res || cache.match(key, { ignoreSearch: true }))
        .then((res) => res || network);
    })
  );
});
