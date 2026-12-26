// L'app si apre anche senza rete: i suoi file stanno in una copia sul telefono. I dati non passano di qui.
const VERSIONE = '2s-studio-' + "41037e966556"
const FILE = ["./","assets/index-DN8f9QTG.js","assets/Editor-Cc6TpmMo.js","assets/geist-mono-cyrillic-ext-wght-normal-X_5orZeX.woff2","assets/geist-mono-cyrillic-wght-normal-DiZS0aHC.woff2","assets/geist-mono-latin-ext-wght-normal-Bwz-egvJ.woff2","assets/geist-mono-latin-wght-normal-XN7g48iV.woff2","assets/geist-mono-symbols2-wght-normal-CO5SzqOn.woff2","assets/geist-mono-vietnamese-wght-normal-DadHysG0.woff2","assets/index-Di6bdYDz.css","assets/inter-cyrillic-ext-wght-normal-msQlbvh4.woff2","assets/inter-cyrillic-wght-normal-2agz58b6.woff2","assets/inter-greek-ext-wght-normal-B3KD7d9_.woff2","assets/inter-greek-wght-normal-Cya7PFu9.woff2","assets/inter-latin-ext-wght-normal-D1UEuuI2.woff2","assets/inter-latin-wght-normal-B-_oQOMI.woff2","assets/inter-vietnamese-wght-normal-DhWuCktV.woff2","manifest.webmanifest","icone/icona-180.png","icone/icona-192.png","icone/icona-512.png"]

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
  e.respondWith(caches.open(VERSIONE).then((c) => c.match(cerca, { ignoreVary: true })).then((r) => r ?? fetch(e.request)))
})
