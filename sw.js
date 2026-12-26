// Hands the unlocked game back from the phone's own storage, so it opens with no signal.
const DOOR = 'billin-door', BOX = 'billin-app', FILES = ['./', 'index.html', 'app.webmanifest', 'lib/icon-180.png', 'lib/icon-192.png', 'lib/icon-512.png'];
addEventListener('install', e => e.waitUntil(caches.open(DOOR).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(clients.claim()));
addEventListener('fetch', e => {
  const u = new URL(e.request.url), root = new URL('./', location.href); if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(root.pathname)) return;
  const name = u.pathname.slice(root.pathname.length); u.hash = u.search = '';
  if (name.startsWith('app/')) return e.respondWith(caches.open(BOX).then(c => c.match(u.href)).then(r => r || (e.request.mode === 'navigate' ? Response.redirect(root.href) : new Response('', { status: 404 }))));
  if (name === 'game.bin' || name === 'version.txt') return;
  e.respondWith((async () => { const c = await caches.open(DOOR), old = await c.match(u.href), net = fetch(e.request).then(r => { if (r.ok) c.put(u.href, r.clone()); return r; }); if (!old) return net; net.catch(() => {}); return Promise.race([net.catch(() => old), new Promise(r => setTimeout(() => r(old), 2500))]); })());
});
