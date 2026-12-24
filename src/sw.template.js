const CACHE = 'anchr-__VERSION__'
const FILES = __FILES__

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('anchr-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return
  // Pages come from the network first, so a new version shows as soon as there is one.
  if (request.mode === 'navigate') {
    const isApp = !url.pathname.includes('/landing')
    event.respondWith(fetch(request).catch(async () => (await caches.match(isApp ? 'index.html' : request, { ignoreVary: true })) ?? Response.error()))
    return
  }
  // The files are the same whoever asks, so a differing Vary header must not miss.
  event.respondWith(caches.match(request, { ignoreVary: true }).then((hit) => hit ?? fetch(request)))
})
