self.addEventListener('install', event => {
    console.log('Service Worker installiert');
    self.skipWaiting();
});

self.addEventListener('fetch', event => {
    // Offline-Fallback kann hier hinzugefügt werden
});
