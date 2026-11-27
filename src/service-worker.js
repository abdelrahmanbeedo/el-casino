"use strict";
const CACHE_NAME = 'el-casino-v1';
const PRECACHE_URLS = [
    '/',
    '/index.html',
    '/offline.html',
];
self.addEventListener('install', (event) => {
    event.waitUntil(caches.open(CACHE_NAME).then((cache) => {
        return cache.addAll(PRECACHE_URLS);
    }));
    self.skipWaiting();
});
self.addEventListener('activate', (event) => {
    const currentCaches = [CACHE_NAME];
    event.waitUntil(caches.keys().then((cacheNames) => {
        return Promise.all(cacheNames.map((cacheName) => {
            if (!currentCaches.includes(cacheName)) {
                return caches.delete(cacheName);
            }
        }));
    }));
    self.clients.claim();
});
self.addEventListener('fetch', (event) => {
    if (event.request.method !== 'GET')
        return;
    if (event.request.url.includes('/api/') || event.request.url.includes('__/')) {
        event.respondWith(fetch(event.request).catch(() => {
            return caches.match('/offline.html');
        }));
        return;
    }
    event.respondWith(caches.match(event.request).then((cachedResponse) => {
        if (cachedResponse) {
            return cachedResponse;
        }
        return fetch(event.request).then((networkResponse) => {
            // Don't cache certain types
            if (event.request.url.includes('/api/') || event.request.url.includes('__/')) {
                return networkResponse;
            }
            // Clone the response
            const responseToCache = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
                cache.put(event.request, responseToCache);
            });
            return networkResponse;
        }).catch(() => {
            return caches.match('/offline.html');
        });
    }));
});
