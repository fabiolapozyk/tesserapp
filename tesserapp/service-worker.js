const CACHE_NAME = 'tesserapp-cache-v1';
const URLS_TO_CACHE = [
    '/',
    '/tesserapp/',
    '/tesserapp/index.html',
    '/tesserapp/css/styles.css',
    '/tesserapp/css/themes.css',
    '/tesserapp/js/app.js',
    '/tesserapp/js/storage.js',
    '/tesserapp/js/scanner.js',
    '/tesserapp/js/pwa.js',
    '/tesserapp/manifest.json',
    'https://cdn.jsdelivr.net/npm/@zxing/library@latest/umd/zxing-library.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/jsbarcode/3.11.5/JsBarcode.all.min.js'
];

// Install the service worker and cache the app shell
self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                console.log('Opened cache');
                return cache.addAll(URLS_TO_CACHE);
            })
    );
});

// Serve cached content when offline
self.addEventListener('fetch', event => {
    event.respondWith(
        caches.match(event.request)
            .then(response => {
                // Cache hit - return response
                if (response) {
                    return response;
                }
                // Not in cache - fetch from network
                return fetch(event.request);
            })
    );
});

// Optional: Clean up old caches on activation
self.addEventListener('activate', event => {
    const cacheWhitelist = [CACHE_NAME];
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cacheName => {
                    if (cacheWhitelist.indexOf(cacheName) === -1) {
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
});
