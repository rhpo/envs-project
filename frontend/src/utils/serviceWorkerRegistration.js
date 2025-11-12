/* eslint-disable no-console */
/**
 * Service Worker Registration pour ENVS-RahimTravel PWA
 * Console logs are intentionally kept for debugging PWA behavior
 */

export const registerServiceWorker = () => {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      const swUrl = `${import.meta.env.BASE_URL}service-worker.js`;

      navigator.serviceWorker
        .register(swUrl)
        .then((registration) => {
          console.log('✅ Service Worker enregistré avec succès:', registration.scope);

          // Vérifier les mises à jour toutes les heures
          setInterval(() => {
            registration.update();
          }, 60 * 60 * 1000);

          // Écouter les mises à jour
          registration.addEventListener('updatefound', () => {
            const newWorker = registration.installing;

            if (newWorker) {
              newWorker.addEventListener('statechange', () => {
                if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                  // Nouvelle version disponible
                  if (window.confirm('Une nouvelle version est disponible. Voulez-vous actualiser ?')) {
                    newWorker.postMessage({ type: 'SKIP_WAITING' });
                    window.location.reload();
                  }
                }
              });
            }
          });
        })
        .catch((error) => {
          console.error('❌ Échec de l\'enregistrement du Service Worker:', error);
        });

      // Recharger la page lorsqu'un nouveau Service Worker prend le contrôle
      let refreshing = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!refreshing) {
          refreshing = true;
          window.location.reload();
        }
      });
    });
  } else {
    console.warn('⚠️ Service Workers ne sont pas supportés par ce navigateur');
  }
};

export const unregisterServiceWorker = () => {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.ready
      .then((registration) => {
        registration.unregister();
        console.log('Service Worker désinscrit');
      })
      .catch((error) => {
        console.error('Erreur lors de la désinscription du Service Worker:', error);
      });
  }
};

export const clearCache = () => {
  if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
    navigator.serviceWorker.controller.postMessage({ type: 'CLEAR_CACHE' });
    console.log('Cache vidé');
  }
};

// Vérifier si l'application peut être installée (PWA)
export const checkPWAInstallable = (callback) => {
  let deferredPrompt;

  window.addEventListener('beforeinstallprompt', (e) => {
    // Empêcher l'affichage automatique du prompt
    e.preventDefault();
    deferredPrompt = e;

    if (callback) {
      callback(true, deferredPrompt);
    }
  });

  window.addEventListener('appinstalled', () => {
    console.log('✅ PWA installée avec succès');
    deferredPrompt = null;
  });
};

// Demander à l'utilisateur d'installer la PWA
export const promptPWAInstall = async (deferredPrompt) => {
  if (!deferredPrompt) {
    console.warn('Prompt d\'installation non disponible');
    return false;
  }

  // Afficher le prompt d'installation
  deferredPrompt.prompt();

  // Attendre la réponse de l'utilisateur
  const { outcome } = await deferredPrompt.userChoice;
  console.log(`Installation PWA: ${outcome}`);

  return outcome === 'accepted';
};

// Vérifier si l'app tourne en mode standalone (installée)
export const isRunningStandalone = () => {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  );
};

export default {
  registerServiceWorker,
  unregisterServiceWorker,
  clearCache,
  checkPWAInstallable,
  promptPWAInstall,
  isRunningStandalone
};
