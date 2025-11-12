/**
 * Affiliate Service - Génération de Liens Affiliés
 * 
 * Génère des liens de redirection vers les sites partenaires
 * avec les IDs d'affiliation pour tracker les commissions.
 * 
 * Partenaires supportés :
 * - Booking.com (4% commission)
 * - Expedia (3-6% commission)
 * - GetYourGuide (8% commission)
 */

import { formatDateInput } from '../utils/helpers';

// Re-export formatDateInput as formatDate for backwards compatibility
export const formatDate = formatDateInput;

// ===================================
// BOOKING.COM AFFILIATE LINKS
// ===================================

/**
 * Générer un lien affilié Booking.com pour un hôtel
 * 
 * @param {string|number} hotelId - ID de l'hôtel sur Booking.com
 * @param {string} checkIn - Date d'arrivée (format: YYYY-MM-DD)
 * @param {string} checkOut - Date de départ (format: YYYY-MM-DD)
 * @param {number} adults - Nombre d'adultes (défaut: 2)
 * @param {number} rooms - Nombre de chambres (défaut: 1)
 * @returns {string} URL affiliée
 */
export const generateBookingLink = (hotelId, checkIn, checkOut, adults = 2, rooms = 1) => {
  const affiliateId = import.meta.env.VITE_BOOKING_AFFILIATE_ID;
  
  if (!affiliateId) {
    if (import.meta.env.DEV) {
      console.warn('[Affiliate] VITE_BOOKING_AFFILIATE_ID not configured');
    }
    // Retourner lien sans affiliation si ID manquant (dev mode)
    return `https://www.booking.com/hotel/dz/hotel-${hotelId}.html`;
  }

  const params = new URLSearchParams({
    aid: affiliateId,              // Affiliate ID
    hotel_id: hotelId.toString(),
    checkin: checkIn,              // Format: YYYY-MM-DD
    checkout: checkOut,
    group_adults: adults.toString(),
    no_rooms: rooms.toString(),
    selected_currency: 'DZD'
  });

  return `https://www.booking.com/hotel/dz/hotel-${hotelId}.html?${params}`;
};

/**
 * Générer un lien de recherche Booking.com pour une destination
 * 
 * @param {string} destinationId - ID de la destination (ex: '-394363' pour Alger)
 * @param {string} checkIn - Date d'arrivée
 * @param {string} checkOut - Date de départ
 * @returns {string} URL affiliée
 */
export const generateBookingSearchLink = (destinationId, checkIn, checkOut) => {
  const affiliateId = import.meta.env.VITE_BOOKING_AFFILIATE_ID;
  
  const params = new URLSearchParams({
    aid: affiliateId || '',
    dest_id: destinationId,
    dest_type: 'city',
    checkin: checkIn,
    checkout: checkOut,
    selected_currency: 'DZD'
  });

  return `https://www.booking.com/searchresults.html?${params}`;
};

// ===================================
// EXPEDIA AFFILIATE LINKS
// ===================================

/**
 * Générer un lien affilié Expedia pour un hôtel
 * 
 * @param {string|number} hotelId - ID de l'hôtel sur Expedia
 * @param {string} checkIn - Date d'arrivée (format: MM/DD/YYYY)
 * @param {string} checkOut - Date de départ (format: MM/DD/YYYY)
 * @param {number} adults - Nombre d'adultes (défaut: 2)
 * @returns {string} URL affiliée
 */
export const generateExpediaLink = (hotelId, checkIn, checkOut, adults = 2, rooms = 1) => {
  const affiliateId = import.meta.env.VITE_EXPEDIA_AFFILIATE_ID;
  
  if (!affiliateId) {
    if (import.meta.env.DEV) {
      console.warn('[Affiliate] VITE_EXPEDIA_AFFILIATE_ID not configured');
    }
    // Retourner lien sans affiliation si ID manquant (dev mode)
    return `https://www.expedia.dz/hotels`;
  }

  const params = new URLSearchParams({
    AFFILIATE: affiliateId,
    hotelId: hotelId.toString(),
    checkIn,           // Format: MM/DD/YYYY
    checkOut,
    adults: adults.toString(),
    rooms: rooms.toString()
  });

  return `https://www.expedia.dz/h${hotelId}.Hotel-Information?${params}`;
};

// ===================================
// GETYOURGUIDE AFFILIATE LINKS
// ===================================

/**
 * Générer un lien affilié GetYourGuide pour une activité
 * 
 * @param {string|number} activityId - ID de l'activité
 * @param {string} partnerCode - Code partenaire GetYourGuide (optionnel)
 * @returns {string} URL affiliée
 */
export const generateGetYourGuideLink = (activityId, partnerCode = '') => {
  // GetYourGuide utilise un système de partner_id dans l'URL
  const baseUrl = `https://www.getyourguide.com/activity/t_${activityId}`;
  
  if (partnerCode) {
    return `${baseUrl}?partner_id=${partnerCode}`;
  }
  
  return baseUrl;
};

// ===================================
// TRACKING & ANALYTICS
// ===================================

/**
 * Tracker un clic sur un lien affilié
 * 
 * Sauvegarde l'événement dans MongoDB pour analytics
 * (optionnel - nécessite backend)
 * 
 * @param {string} platform - 'booking', 'expedia', 'getyourguide'
 * @param {string|number} externalId - ID de l'hôtel/vol/activité
 * @param {Object} metadata - Données supplémentaires (prix, destination, etc.)
 * @returns {Promise<void>}
 */
export const trackClick = async (platform, externalId, metadata = {}) => {
  try {
    const apiUrl = import.meta.env.VITE_API_URL;
    
    if (!apiUrl) {
      // Pas de backend configuré, juste logger localement
      if (import.meta.env.DEV) {
        // eslint-disable-next-line no-console
        console.log('[Affiliate Click]', { platform, externalId, metadata });
      }
      return;
    }

    await fetch(`${apiUrl}/analytics/click`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        platform,
        externalId: externalId.toString(),
        metadata,
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent,
        referrer: document.referrer
      })
    });

    if (import.meta.env.DEV) {
      // eslint-disable-next-line no-console
      console.log('[Affiliate Click] Tracked:', platform, externalId);
    }
  } catch (error) {
    if (import.meta.env.DEV) {
      // eslint-disable-next-line no-console
      console.error('[trackClick] Error:', error);
    }
    // Ne pas bloquer l'utilisateur si le tracking échoue
  }
};

/**
 * Tracker une conversion (réservation confirmée)
 * 
 * Appeler cette fonction sur la page de confirmation externe
 * si possible (via callback ou pixel de tracking)
 * 
 * @param {string} platform - 'booking', 'expedia', 'getyourguide'
 * @param {string} bookingId - ID de la réservation
 * @param {number} amount - Montant de la réservation (DZD)
 * @returns {Promise<void>}
 */
export const trackConversion = async (platform, bookingId, amount) => {
  try {
    const apiUrl = import.meta.env.VITE_API_URL;
    
    if (!apiUrl) {
      if (import.meta.env.DEV) {
        // eslint-disable-next-line no-console
        console.log('[Affiliate Conversion]', { platform, bookingId, amount });
      }
      return;
    }

    await fetch(`${apiUrl}/analytics/conversion`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        platform,
        bookingId,
        amount,
        timestamp: new Date().toISOString()
      })
    });

    if (import.meta.env.DEV) {
      // eslint-disable-next-line no-console
      console.log('[Affiliate Conversion] Tracked:', platform, bookingId, amount);
    }
  } catch (error) {
    if (import.meta.env.DEV) {
      // eslint-disable-next-line no-console
      console.error('[trackConversion] Error:', error);
    }
  }
};

// ===================================
// UTILITIES
// ===================================

/**
 * Obtenir le nom de la plateforme depuis une URL
 * 
 * @param {string} url - URL du lien affilié
 * @returns {string} 'booking', 'expedia', 'getyourguide', ou 'unknown'
 */
export const getPlatformFromUrl = (url) => {
  if (url.includes('booking.com')) return 'booking';
  if (url.includes('expedia.com')) return 'expedia';
  if (url.includes('getyourguide.com')) return 'getyourguide';
  return 'unknown';
};

/**
 * Vérifier si les IDs d'affiliation sont configurés
 * 
 * @returns {Object} { booking: boolean, expedia: boolean }
 */
export const checkAffiliateConfig = () => {
  return {
    booking: !!import.meta.env.VITE_BOOKING_AFFILIATE_ID,
    expedia: !!import.meta.env.VITE_EXPEDIA_AFFILIATE_ID,
    rapidapi: !!import.meta.env.VITE_RAPIDAPI_KEY,
    amadeus: !!(import.meta.env.VITE_AMADEUS_KEY && import.meta.env.VITE_AMADEUS_SECRET)
  };
};

/**
 * Calculer le nombre de nuits entre deux dates
 * 
 * @param {string} checkIn - Date d'arrivée (YYYY-MM-DD)
 * @param {string} checkOut - Date de départ (YYYY-MM-DD)
 * @returns {number} Nombre de nuits
 */
export const calculateNights = (checkIn, checkOut) => {
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  const diffTime = Math.abs(end - start);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};
