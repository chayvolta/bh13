/* eslint-disable */
console.log('[Service Worker] Active Version: v3');
const CACHE_NAME = 'geoportal-acapulco-cache-v3';

// Recursos críticos a pre-cachear durante la instalación
const PRECACHE_ASSETS = [
  '/',
  '/index.html',
  '/vite.svg',
  '/data/sitios.geojson'
];

// Evento de instalación: guarda los recursos estáticos críticos
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[Service Worker] Pre-cacheando recursos críticos...');
      return cache.addAll(PRECACHE_ASSETS);
    }).then(() => self.skipWaiting())
  );
});

// Evento de activación: limpia cachés antiguos para liberar espacio
self.addEventListener('activate', (event) => {
  // Desregistrar inmediatamente en red local de desarrollo
  if (self.registration.scope.includes('127.0.0.1') || self.registration.scope.includes('localhost') || self.registration.scope.includes('10.20.39.237')) {
    event.waitUntil(
      self.registration.unregister().then(() => {
        console.log('[Service Worker] Unregistered local development service worker.');
        return caches.keys().then((keys) => {
          return Promise.all(keys.map(key => caches.delete(key)));
        });
      })
    );
    return;
  }

  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            console.log('[Service Worker] Borrando caché antigua:', cache);
            return caches.delete(cache);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Interceptor de peticiones de red (fetch)
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Solo manejar peticiones HTTP/HTTPS (ignorar extensiones del navegador, etc.)
  if (!request.url.startsWith('http')) return;

  // Estrategia: Network First (Primero Red) para datos dinámicos locales (ej. sitios.geojson)
  if (url.pathname.endsWith('sitios.geojson') || url.pathname.includes('/api/')) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          // Si la respuesta es válida, clonar y guardar en caché
          if (response.status === 200) {
            const responseClone = response.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(request, responseClone);
            });
          }
          return response;
        })
        .catch(() => {
          // Si falla la red, intentar leer de la caché local
          return caches.match(request);
        })
    );
    return;
  }

  // Evitar almacenamiento en caché durante el desarrollo en local
  if (url.hostname === 'localhost' || url.hostname === '127.0.0.1' || url.hostname === '10.20.39.237') {
    event.respondWith(fetch(request));
    return;
  }

  // Estrategia: Cache First (Primero Caché) para recursos estáticos del bundle (JS, CSS, Imágenes, SVG, fuentes)
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      if (cachedResponse) {
        // Devolver recurso desde caché inmediatamente
        return cachedResponse;
      }

      // Si no está en caché, buscar en la red
      return fetch(request).then((response) => {
        // No guardar respuestas inválidas o de terceros que no sean exitosas
        if (!response || response.status !== 200 || response.type === 'error') {
          return response;
        }

        // Clonar y guardar dinámicamente en caché para futuras visitas offline
        const responseClone = response.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(request, responseClone);
        });

        return response;
      });
    })
  );
});
