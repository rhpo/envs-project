/**
 * useAnalytics Hook - DÉSACTIVÉ
 * Retourne des fonctions vides
 */

// Hook pour le tracking automatique des pages (DÉSACTIVÉ)
export const useAutoTrackPageView = () => {
  // Ne rien faire
};

// Hook pour fournir les fonctions d'analytics (DÉSACTIVÉ)
export const useAnalytics = () => {
  return {
    trackSearch: () => {},
    trackDestinationView: () => {},
    trackHotelSelection: () => {},
    trackBookingStart: () => {},
    trackBookingComplete: () => {},
    trackFavorite: () => {},
    trackAffiliateClick: () => {},
    trackReviewSubmit: () => {},
    trackSignup: () => {},
    trackLogin: () => {},
    trackContactFormSubmit: () => {},
    trackNewsletterSignup: () => {},
    trackSocialShare: () => {},
    trackDownload: () => {},
    trackError: () => {}
  };
};
