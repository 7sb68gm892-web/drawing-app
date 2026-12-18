// Keeps a copy of the app on the iPad so it works without internet.
// With internet, the newest version is always fetched first, so updates
// show up right away. Without internet, the saved copy is used.
// Change VERSION whenever the app's files change.
const VERSION = "rhyan-v32";
// Voice recordings never change (a new recording gets a new name), so they
// are kept in their own store that survives updates.
const VOICE = "rhyan-voice";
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
  "./voice/index.json",
  "./manifest.webmanifest",
  "./icons/icon-180.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(VERSION)
      .then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" }))))
      .then(saveVoices)
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION && k !== VOICE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Download any voice recordings not saved yet (a few at a time).
async function saveVoices() {
  try {
    const index = await (await caches.open(VERSION)).match("./voice/index.json").then((r) => r.json());
    const wanted = [...new Set(Object.values(index))].map((id) => "./voice/" + id + ".mp3");
    const store = await caches.open(VOICE);
    const have = new Set((await store.keys()).map((r) => new URL(r.url).pathname.split("/").pop()));
    const missing = wanted.filter((f) => !have.has(f.split("/").pop()));
    for (let i = 0; i < missing.length; i += 40) {
      await Promise.all(missing.slice(i, i + 40).map((f) => store.add(f).catch(() => null)));
    }
  } catch (e) { /* the voice is a nice extra: the app still works without it */ }
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  // voice recordings: the saved copy first
  if (new URL(req.url).pathname.includes("/voice/") && req.url.endsWith(".mp3")) {
    event.respondWith(caches.open(VOICE).then((store) => store.match(req).then((hit) => hit ||
      fetch(req).then((res) => { if (res && res.ok) store.put(req, res.clone()); return res; }))));
    return;
  }
  // everything else: network first (gives up after 4 seconds, e.g. on a plane), then the saved copy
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
