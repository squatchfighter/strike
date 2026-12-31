// Strike offline: keeps the game (one page) and the HD sheets on the device so the home-screen app starts with no signal.
//  - the page: from the network when there is one (so updates arrive), else the copy kept here (3 s grace on a bad signal)
//  - hd/ sheets: kept per build (?v=<build>), served from here first; sheets of older builds are cleared out
//  - a sound or music file the network drops: an earlier build's copy kept here, if there is one, else the network once more
//    (the game tries again, its last try with ?direct, which this leaves alone)
//  - a buy picture (hd/icons/, hd/icons2/) the network drops or refuses: an earlier build's copy kept here (#3414). Only these: each is a picture by itself. Every other folder's sheets go with tables in the
//    page (cells, outlines, hubs, muzzles) that change with the build, so another build's sheet is never given there
//  - version.txt and anything else: straight to the network (the game copes when it fails)
const PAGE = 'strike-page', HD = 'strike-hd', STAGE = 'strike-stage';
// An update fetched in the background before the game offers it (2026-12-20, Jake's iPhone, Astra round 16: on slow 3G the
// 8.6 MB page took 94-108 s, so the reload the banner started came back as the kept old page). The game asks ('stage', v)
// when version.txt names a newer build; this downloads that page while the old one keeps playing, checks it is whole and
// is build v (its BUILD), and keeps it (the cache write inside waitUntil) before it answers ('staged', v, 'ok'); only then
// does the game show the banner. The reload's ?v= is answered from that copy. A cut download or another build: 'cut' /
// 'other', nothing kept, the old page stays (the game asks again at its next check): swupdate.
const stageKey = (v) => './?v=' + v;
const staging = new Map();
function stage(v) {
  if (!staging.has(v)) staging.set(v, (async () => {
    const c = await caches.open(STAGE);
    if (await c.match(stageKey(v))) return 'ok';
    const res = await fetch(stageKey(v), { cache: 'no-store' });
    if (!res.ok) return 'http ' + res.status;
    const txt = await res.text();
    if (txt.indexOf("const BUILD = '" + v + "'") < 0) return 'other';
    if (!/<\/html>\s*$/.test(txt)) return 'cut';
    await c.put(stageKey(v), new Response(txt, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }));
    for (const k of await c.keys()) if (new URL(k.url).searchParams.get('v') !== v) await c.delete(k);
    return 'ok';
  })().catch(() => 'cut').then((r) => { if (r !== 'ok') staging.delete(v); return r; }));
  return staging.get(v);
}
self.addEventListener('message', (ev) => {
  const m = ev.data || {};
  if (m.t !== 'stage' || !/^[0-9a-f]{6,}$/.test(m.v || '')) return;
  ev.waitUntil(stage(m.v).then((r) => self.clients.matchAll({ includeUncontrolled: true }).then((cs) => cs.forEach((cl) => cl.postMessage({ t: 'staged', v: m.v, r })))));
});
self.addEventListener('install', (ev) => { self.skipWaiting(); ev.waitUntil(fetch('./').then((res) => (res.ok ? keepPage(res) : 0)).catch(() => {})); });
self.addEventListener('activate', (ev) => { ev.waitUntil(self.clients.claim()); });
// Is it the game's page? By its first piece alone (its title), so 8 MB are not read a second time: a sign-in page given in the page's place is shown, never kept (#3715, signedout)
const isGame = async (res) => { try { const r = res.body.getReader(), q = await r.read(); r.cancel().catch(() => {}); return /<title>Joint Fires<\/title>/.test(new TextDecoder().decode((q.value || new Uint8Array(0)).subarray(0, 4096))); } catch (e) { return false; } };
const keepPage = (res) => { const copy = res.clone(); return isGame(res.clone()).then((y) => (y ? caches.open(PAGE).then((c) => c.put('./', copy)) : (copy.body && copy.body.cancel().catch(() => {})))); };
const timeout = (ms) => new Promise((_, no) => setTimeout(() => no(new Error('slow')), ms));
// The page from the network when it comes within the grace, else the kept copy.
// (2026-12-19, Jake's iPhone: the page is 8.6 MB, over 3 s on his signal, so the update the game asked for came back as
// the kept old page, and the new one, arriving later, was never kept: he stayed on a days-old build. Now the network's
// copy is kept whenever it arrives, and an update the game asks for (?v=) that was not staged waits for it: swupdate)
const keep = (ev, p) => { try { ev.waitUntil(p); } catch (e) { /* (past the event: the write goes on unheld) */ } };
function navPage(ev, req, url) {
  const net = fetch(req).then((res) => { if (res && res.ok) keep(ev, keepPage(res).catch(() => {})); return res; });
  keep(ev, net.catch(() => {}));
  return Promise.race([net, timeout(url.searchParams.has('v') ? 30000 : 3000)]).catch(() => caches.open(PAGE).then((c) => c.match('./')).then((hit) => hit || net));
}
// A part of a kept file (2026-12-24, #2213): an <audio> element (a phone's streamed music) asks for ranges, and Safari plays
// nothing answered with the whole file and 200. A kept copy is cut to the part asked for; the network's own part (206) goes
// through as it is and is never kept. Guard: swrange.
async function part(req, res) {
  const r = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range') || '');
  if (!r || !res || res.status !== 200 || (!r[1] && !r[2])) return res;
  const b = await res.blob(), n = b.size, a = r[1] ? +r[1] : Math.max(0, n - r[2]), z = r[1] && r[2] ? Math.min(+r[2], n - 1) : n - 1;
  if (a > z) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + n } });
  return new Response(b.slice(a, z + 1), { status: 206, statusText: 'Partial Content', headers: { 'Content-Type': res.headers.get('content-type') || 'audio/mp4', 'Content-Range': 'bytes ' + a + '-' + z + '/' + n, 'Content-Length': String(z - a + 1), 'Accept-Ranges': 'bytes' } });
}
self.addEventListener('fetch', (ev) => {
  const req = ev.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (url.searchParams.has('direct')) return;                    // (the game's last try at a sound or music file: straight to the network, not through here)
  if (req.mode === 'navigate') {
    const sv = url.searchParams.get('v');
    if (sv) {                                                    // (the update's reload: the staged copy, kept as the page too)
      ev.respondWith(caches.open(STAGE).then((c) => c.match(stageKey(sv))).then((hit) => {
        if (!hit) return navPage(ev, req, url);
        const copy = hit.clone(); keep(ev, caches.open(PAGE).then((c) => c.put('./', copy)));
        return hit;
      }));
      return;
    }
    ev.respondWith(navPage(ev, req, url));
    return;
  }
  if (url.pathname.includes('/hd/')) {
    const pic = /\/hd\/icons2?\//.test(url.pathname), older = (c) => c.match(req, { ignoreSearch: true });
    ev.respondWith(caches.open(HD).then((c) => c.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (/text\/html/.test(res.headers.get('content-type') || '')) throw new Error('a page');      // (no sheet is a page: a sign-in page given in a file's place counts as a file that did not come, for whoever asked: never kept, nor lets an older copy go. #3715)
      if (res.status === 200) {
        c.put(req, res.clone());
        const v = url.searchParams.get('v');
        if (v) c.keys().then((ks) => ks.forEach((k) => { const u = new URL(k.url); if (u.pathname === url.pathname && u.searchParams.get('v') !== v) c.delete(k); }));
      }
      return pic && !res.ok ? older(c).then((old) => old || res) : res;
    }).catch((e) => pic ? older(c).then((old) => old || Promise.reject(e)) : (/\/hd\/(snd|mus)\//.test(url.pathname)
      ? c.match(req, { ignoreSearch: true }).then((old) => old || new Promise((ok) => setTimeout(ok, 800)).then(() => fetch(req)))     // (no copy kept: once more from the network, 2026-12-15: jungle_calm.m4a "Load failed" here on an iPad)
      : Promise.reject(e)))).then((res) => part(req, res))));
  }
});
