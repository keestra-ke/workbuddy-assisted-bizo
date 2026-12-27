/* BIZO preview service worker — fast static shell, live API */
const CACHE = "bizo-preview-v1";
const SHELL = [
  "/", "/index.html", "/styles.css", "/app.js", "/manifest.json",
  "/icon-192.png", "/icon-512.png", "/assets/bizo-mark.png",
  "/assets/nairobi_market.jpg", "/assets/smart_tv.jpg", "/assets/oak_sofa.jpg",
  "/assets/washing_machine.jpg", "/assets/audio_gear.jpg", "/assets/kilimani_room.jpg",
  "/assets/master_room.jpg", "/assets/fundi_portrait.jpg"
];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL).catch(() => {})).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) {
    event.respondWith(fetch(req).catch(() => new Response(JSON.stringify({ error: "Offline — try again when connected" }), { status: 503, headers: { "Content-Type": "application/json" } })));
    return;
  }
  event.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok && res.type === "basic") {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
      }
      return res;
    }).catch(() => caches.match("/index.html")))
  );
});
