// Strike offline: keeps the game (one page) and the HD sheets on the device so the home-screen app starts with no signal.
//  - the page: from the network when there is one (so updates arrive), else the copy kept here (3 s grace on a bad signal)
//  - hd/ sheets: kept per build (?v=<build>), served from here first; sheets of older builds are cleared out
//  - a sound or music file the network drops: an earlier build's copy kept here, if there is one, else the network once more
//    (the game tries again, its last try with ?direct, which this leaves alone)
//  - version.txt and anything else: straight to the network (the game copes when it fails)
const PAGE = 'strike-page', HD = 'strike-hd';
self.addEventListener('install', (ev) => { self.skipWaiting(); ev.waitUntil(caches.open(PAGE).then((c) => c.add('./').catch(() => {}))); });
self.addEventListener('activate', (ev) => { ev.waitUntil(self.clients.claim()); });
const timeout = (ms) => new Promise((_, no) => setTimeout(() => no(new Error('slow')), ms));
self.addEventListener('fetch', (ev) => {
  const req = ev.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (url.searchParams.has('direct')) return;                    // (the game's last try at a sound or music file: straight to the network, not through here)
  if (req.mode === 'navigate') {
    // (2026-12-19, Jake's iPhone: the page is 8.6 MB, over 3 s on his signal, so the update the game asked for came back as
    // the kept old page, and the new one, arriving later, was never kept: he stayed on a days-old build. Now the network's
    // copy is kept whenever it arrives, and an update the game asks for (?v=) waits for it: swupdate)
    const net = fetch(req).then((res) => { if (res && res.ok) { const copy = res.clone(); caches.open(PAGE).then((c) => c.put('./', copy)); } return res; });
    ev.waitUntil(net.catch(() => {}));
    ev.respondWith(Promise.race([net, timeout(url.searchParams.has('v') ? 30000 : 3000)]).catch(() => caches.open(PAGE).then((c) => c.match('./')).then((hit) => hit || net)));
    return;
  }
  if (url.pathname.includes('/hd/')) {
    ev.respondWith(caches.open(HD).then((c) => c.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok) {
        c.put(req, res.clone());
        const v = url.searchParams.get('v');
        if (v) c.keys().then((ks) => ks.forEach((k) => { const u = new URL(k.url); if (u.pathname === url.pathname && u.searchParams.get('v') !== v) c.delete(k); }));
      }
      return res;
    }).catch((e) => (/\/hd\/(snd|mus)\//.test(url.pathname)
      ? c.match(req, { ignoreSearch: true }).then((old) => old || new Promise((ok) => setTimeout(ok, 800)).then(() => fetch(req)))     // (no copy kept: once more from the network, 2026-12-15: jungle_calm.m4a "Load failed" here on an iPad)
      : Promise.reject(e))))));
  }
});
