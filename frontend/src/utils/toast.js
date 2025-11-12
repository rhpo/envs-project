/**
 * Utilitaires pour les messages (remplace les toast notifications)
 * Les messages sont maintenant affichés dans la console uniquement
 */

export const showSuccess = (message) => {
  console.log('✅ SUCCESS:', message);
};

export const showError = (message) => {
  console.error('❌ ERROR:', message);
};

export const showInfo = (message) => {
  console.info('ℹ️ INFO:', message);
};

export const showWarning = (message) => {
  console.warn('⚠️ WARNING:', message);
};

export const showLoading = (message) => {
  console.log('⏳ LOADING:', message);
  return Date.now(); // Retourner un ID simple
};

export const dismissToast = (toastId) => {
  console.log('Dismiss toast:', toastId);
};

export const showPromise = (promise, messages) => {
  console.log('⏳', messages.loading || 'Chargement...');
  return promise
    .then(result => {
      console.log('✅', messages.success || 'Succès!');
      return result;
    })
    .catch(error => {
      console.error('❌', messages.error || 'Erreur');
      throw error;
    });
};
