// Service Worker para PWA
// Versão: 1.0.0

const CACHE_NAME = 'deliroute-v1';
const urlsToCache = [
    '/',
    '/index.html',
    '/style.css',
    '/script.js',
    '/manifest.json'
];

// Instalação
self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => {
            console.log('Cache aberto');
            return cache.addAll(urlsToCache);
        })
    );
    self.skipWaiting();
});

// Ativação
self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cacheName => {
                    if (cacheName !== CACHE_NAME) {
                        console.log('Cache antigo removido:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
    self.clients.claim();
});

// Requisições - Strategy: Cache first, fallback to network
self.addEventListener('fetch', event => {
    // Skip non-GET requests
    if (event.request.method !== 'GET') {
        return;
    }

    // API requests - network first, fallback to cache
    if (event.request.url.includes('127.0.0.1:8000')) {
        event.respondWith(
            fetch(event.request)
                .then(response => {
                    // Não cachear respostas de erro
                    if (!response || response.status !== 200 || response.type === 'error') {
                        return response;
                    }
                    // Clone a resposta
                    const responseToCache = response.clone();
                    caches.open(CACHE_NAME).then(cache => {
                        cache.put(event.request, responseToCache);
                    });
                    return response;
                })
                .catch(() => {
                    // Tentar cache como fallback
                    return caches.match(event.request);
                })
        );
        return;
    }

    // Assets - Cache first, fallback to network
    event.respondWith(
        caches.match(event.request).then(response => {
            if (response) {
                return response;
            }
            return fetch(event.request).then(response => {
                // Não cachear respostas inválidas
                if (!response || response.status !== 200 || response.type === 'error') {
                    return response;
                }
                const responseToCache = response.clone();
                caches.open(CACHE_NAME).then(cache => {
                    cache.put(event.request, responseToCache);
                });
                return response;
            }).catch(() => {
                // Retornar uma página offline se houver
                return caches.match('/');
            });
        })
    );
});

// Background Sync (opcional - para futuro)
self.addEventListener('sync', event => {
    if (event.tag === 'sync-rotas') {
        event.waitUntil(syncRoutas());
    }
});

async function syncRoutas() {
    console.log('Sincronizando rotas...');
    // Implementar sincronização em background
}

// Push Notifications (opcional - para futuro)
self.addEventListener('push', event => {
    if (event.data) {
        const options = {
            body: event.data.text(),
            icon: '/icon-192.png',
            badge: '/badge-72.png'
        };
        event.waitUntil(
            self.registration.showNotification('DeliRoute', options)
        );
    }
});
