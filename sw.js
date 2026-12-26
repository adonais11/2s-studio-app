// L'app si apre anche senza rete: i suoi file stanno in una copia sul telefono. I dati non passano di qui.
const VERSIONE = '2s-studio-' + "5729afb7f067"
const FILE = ["./","assets/index-B4jZIiGY.js","assets/Editor-CUtVADN5.js","assets/geist-mono-cyrillic-ext-wght-normal-X_5orZeX.woff2","assets/geist-mono-cyrillic-wght-normal-DiZS0aHC.woff2","assets/geist-mono-latin-ext-wght-normal-Bwz-egvJ.woff2","assets/geist-mono-latin-wght-normal-XN7g48iV.woff2","assets/geist-mono-symbols2-wght-normal-CO5SzqOn.woff2","assets/geist-mono-vietnamese-wght-normal-DadHysG0.woff2","assets/index-9SlD8Ve7.css","assets/inter-cyrillic-ext-wght-normal-msQlbvh4.woff2","assets/inter-cyrillic-wght-normal-2agz58b6.woff2","assets/inter-greek-ext-wght-normal-B3KD7d9_.woff2","assets/inter-greek-wght-normal-Cya7PFu9.woff2","assets/inter-latin-ext-wght-normal-D1UEuuI2.woff2","assets/inter-latin-wght-normal-B-_oQOMI.woff2","assets/inter-vietnamese-wght-normal-DhWuCktV.woff2","assets/sigla-Xl0YLiRX.mp4","assets/sigla-posa-Uy-6f83T.webp","manifest.webmanifest","icone/icona-180.png","icone/icona-192.png","icone/icona-512.png"]

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSIONE).then((c) => c.addAll(FILE.map((f) => new Request(f, { cache: 'reload' })))))
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((nomi) => Promise.all(nomi.filter((n) => n.startsWith('2s-studio-') && n !== VERSIONE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  )
})

self.addEventListener('message', (e) => {
  if (e.data === 'aggiorna') self.skipWaiting()
})

self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url)
  if (e.request.method !== 'GET' || u.origin !== location.origin) return
  const cerca = e.request.mode === 'navigate' ? './' : e.request
  // ignoreVary: con «Vary: Origin» Chrome non riconosce il file salvato e la pagina resta vuota
  e.respondWith(caches.open(VERSIONE).then((c) => c.match(cerca, { ignoreVary: true })).then((r) => (r ? aPezzi(r, e.request.headers.get('range')) : fetch(e.request))))
})

/** Safari chiede i video a pezzi e non accetta il file intero: la sigla salvata si serve come farebbe un server. */
async function aPezzi(r, range) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(range ?? '')
  if (!m || (!m[1] && !m[2])) return r
  const b = await r.blob()
  const da = m[1] ? Number(m[1]) : Math.max(0, b.size - Number(m[2]))
  const a = m[1] && m[2] ? Math.min(Number(m[2]), b.size - 1) : b.size - 1
  if (da > a) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${b.size}` } })
  return new Response(b.slice(da, a + 1), {
    status: 206,
    headers: { 'Content-Type': r.headers.get('Content-Type') ?? 'application/octet-stream', 'Content-Length': String(a - da + 1), 'Content-Range': `bytes ${da}-${a}/${b.size}`, 'Accept-Ranges': 'bytes' }
  })
}
