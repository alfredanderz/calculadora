const STATIC_CACHE_NAME = 'app-shell-v1';
const ASSETS = [
    '/calculadora-cache-pwa/',
    '/calculadora-cache-pwa/index.html',
    '/calculadora-cache-pwa/style.css',
    '/calculadora-cache-pwa/app.js',
    '/calculadora-cache-pwa/manifest.json',
    '/calculadora-cache-pwa/icons/calculadora.png'
];

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(STATIC_CACHE_NAME).then(cache => cache.addAll(ASSETS))
    );
    console.log('[Service Worker] Instalado y App Shell precacheado.');
});

self.addEventListener('fetch', event => {
    const urlPath = new URL(event.request.url).pathname;
    if (ASSETS.some(asset => urlPath.endsWith(asset))) {
        const cachedAsset = ASSETS.find(asset => urlPath.endsWith(asset));
        event.respondWith(
            caches.match(cachedAsset)
        );
    }
});