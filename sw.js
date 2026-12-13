// outbndr. – App auch ohne Netz öffnen (Wunsch Lars 13.12.2026)
// Seite: immer zuerst aus dem Netz (so kommt jede neue Fassung sofort an), ohne Netz oder nach 4 s die zuletzt gemerkte.
// Firebase-Dateien und Symbole: gemerkte Fassung (ihre Namen ändern sich mit jeder Version). Alles andere (Datenbank, Karte, Wetter) läuft am Speicher vorbei.
// Firebase-Fassung wie in index.html (bei neuer Fassung hier mit ändern)
const FB = ['app', 'auth', 'firestore'].map(n => 'https://www.gstatic.com/firebasejs/10.12.2/firebase-' + n + '.js');
const C = 'outbndr-1', PAGE = new URL('./', self.registration.scope).href;
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(['./', 'manifest.webmanifest', 'outbndr-r-180.png', 'outbndr-r-32.png', ...FB])).catch(() => {})); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
const keep = (key, res) => { if (res && res.ok) { const cp = res.clone(); caches.open(C).then(c => c.put(key, cp)).catch(() => {}); } return res; };
self.addEventListener('fetch', e => { const r = e.request; if (r.method !== 'GET') return; const u = new URL(r.url);
  if (r.mode === 'navigate' && u.origin === location.origin) {
    e.respondWith(new Promise(done => { let over = false; const end = x => { if (!over && x) { over = true; done(x); } };
      const old = () => caches.match(PAGE);
      const t = setTimeout(() => old().then(end), 4000);
      fetch(r).then(res => { clearTimeout(t); end(keep(PAGE, res)); }, () => { clearTimeout(t); old().then(m => end(m || Response.error())); }); }));
    return; }
  if ((u.origin === 'https://www.gstatic.com' && u.pathname.startsWith('/firebasejs/')) || (u.origin === location.origin && /\.(png|webmanifest)$/.test(u.pathname)))
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => keep(r, res)))); });
