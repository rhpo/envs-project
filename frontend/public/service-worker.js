/* eslint-disable no-restricted-globals */
/* eslint-disable no-console */
/**
 * Service Worker pour ENVS-RahimTravel PWA
 * Gère le cache des ressources statiques et des API pour le mode hors ligne
 * Console logs are intentionally kept for debugging PWA behavior
 */

const CACHE_VERSION = 'envs-RahimTravel-v1';
const CACHE_NAME = CACHE_VERSION; // Main cache name

// Ressources à mettre en cache immédiatement lors de l'installation
const STATIC_CACHE_URLS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/favicon.ico'
];

// Stratégie de cache pour différents types de ressources
const CACHE_STRATEGIES = {
  // Cache d'abord, puis réseau (pour les assets statiques)
  CACHE_FIRST: 'cache-first',
  // Réseau d'abord, puis cache (pour les API calls)
  NETWORK_FIRST: 'network-first',
  // Cache seulement (pour les assets avec hash)
  CACHE_ONLY: 'cache-only',
  // Réseau seulement (pour les requêtes sensibles)
  NETWORK_ONLY: 'network-only',
  // Stale-while-revalidate (retourne le cache pendant que le réseau se met à jour)
  STALE_WHILE_REVALIDATE: 'stale-while-revalidate'
};

// Installation du Service Worker
self.addEventListener('install', (event) => {
  console.log('[Service Worker] Installation en cours...');

  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('[Service Worker] Mise en cache des ressources statiques');
        return cache.addAll(STATIC_CACHE_URLS);
      })
      .then(() => {
        console.log('[Service Worker] Installation terminée');
        // Force l'activation immédiate
        return self.skipWaiting();
      })
      .catch((error) => {
        console.error('[Service Worker] Erreur lors de l\'installation:', error);
      })
  );
});

// Activation du Service Worker
self.addEventListener('activate', (event) => {
  console.log('[Service Worker] Activation en cours...');

  event.waitUntil(
    // Nettoyer les anciens caches
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName !== CACHE_NAME) {
              console.log('[Service Worker] Suppression de l\'ancien cache:', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      })
      .then(() => {
        console.log('[Service Worker] Activation terminée');
        // Prendre le contrôle de toutes les pages immédiatement
        return self.clients.claim();
      })
      .catch((error) => {
        console.error('[Service Worker] Erreur lors de l\'activation:', error);
      })
  );
});

// Intercepter les requêtes réseau
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Ignorer les requêtes non-HTTP
  if (!request.url.startsWith('http')) {
    return;
  }

  // Ignorer les requêtes Chrome extensions
  if (url.protocol === 'chrome-extension:') {
    return;
  }

  // Déterminer la stratégie de cache en fonction de la requête
  const strategy = getStrategyForRequest(request);

  event.respondWith(
    handleRequest(request, strategy)
      .catch((error) => {
        console.error('[Service Worker] Erreur lors de la gestion de la requête:', error);
        // Retourner une page d'erreur hors ligne si disponible
        return caches.match('/offline.html') || new Response('Offline', {
          status: 503,
          statusText: 'Service Unavailable'
        });
      })
  );
});

// Déterminer la stratégie de cache appropriée
function getStrategyForRequest(request) {
  const url = new URL(request.url);

  // API calls - Network first
  if (url.pathname.startsWith('/api/')) {
    return CACHE_STRATEGIES.NETWORK_FIRST;
  }

  // JavaScript et CSS avec hash - Cache first
  if (url.pathname.match(/\.(js|css)$/) && url.pathname.includes('-')) {
    return CACHE_STRATEGIES.CACHE_FIRST;
  }

  // Images - Stale while revalidate
  if (url.pathname.match(/\.(jpg|jpeg|png|gif|svg|webp|ico)$/)) {
    return CACHE_STRATEGIES.STALE_WHILE_REVALIDATE;
  }

  // Fonts - Cache first
  if (url.pathname.match(/\.(woff|woff2|ttf|eot)$/)) {
    return CACHE_STRATEGIES.CACHE_FIRST;
  }

  // Par défaut - Network first
  return CACHE_STRATEGIES.NETWORK_FIRST;
}

// Gérer la requête selon la stratégie choisie
async function handleRequest(request, strategy) {
  switch (strategy) {
    case CACHE_STRATEGIES.CACHE_FIRST:
      return cacheFirst(request);

    case CACHE_STRATEGIES.NETWORK_FIRST:
      return networkFirst(request);

    case CACHE_STRATEGIES.CACHE_ONLY:
      return cacheOnly(request);

    case CACHE_STRATEGIES.NETWORK_ONLY:
      return networkOnly(request);

    case CACHE_STRATEGIES.STALE_WHILE_REVALIDATE:
      return staleWhileRevalidate(request);

    default:
      return networkFirst(request);
  }
}

// Cache First - Cherche dans le cache, sinon réseau
async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) {
    return cached;
  }

  const response = await fetch(request);
  await cacheResponse(request, response.clone());
  return response;
}

// Network First - Réseau d'abord, puis cache en fallback
async function networkFirst(request) {
  try {
    const response = await fetch(request);

    // Mettre en cache uniquement les réponses réussies
    if (response.ok) {
      await cacheResponse(request, response.clone());
    }

    return response;
  } catch (error) {
    const cached = await caches.match(request);
    if (cached) {
      return cached;
    }
    throw error;
  }
}

// Cache Only - Utilise uniquement le cache
async function cacheOnly(request) {
  const cached = await caches.match(request);
  if (cached) {
    return cached;
  }
  throw new Error('No cache available');
}

// Network Only - Utilise uniquement le réseau
async function networkOnly(request) {
  return fetch(request);
}

// Stale While Revalidate - Retourne le cache, met à jour en arrière-plan
async function staleWhileRevalidate(request) {
  const cached = await caches.match(request);

  const fetchPromise = fetch(request).then((response) => {
    if (response.ok) {
      cacheResponse(request, response.clone());
    }
    return response;
  });

  return cached || fetchPromise;
}

// Mettre une réponse en cache
async function cacheResponse(request, response) {
  // Ne pas mettre en cache les réponses non-ok ou les méthodes autres que GET
  if (!response.ok || request.method !== 'GET') {
    return;
  }

  const cache = await caches.open(CACHE_NAME);
  await cache.put(request, response);
}

// Écouter les messages du client
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }

  if (event.data && event.data.type === 'CLEAR_CACHE') {
    event.waitUntil(
      caches.keys().then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => caches.delete(cacheName))
        );
      })
    );
  }
});

// Notification de mise à jour disponible
self.addEventListener('controllerchange', () => {
  console.log('[Service Worker] Nouvelle version du Service Worker activée');
});
