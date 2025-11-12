/**
 * Helper Functions - Formatage et Utilitaires
 * 
 * Fonctions réutilisables pour le formatage de dates, prix, etc.
 * Consolidation des helpers dispersés dans le projet
 */

// ===================================
// DATE FORMATTING
// ===================================

/**
 * Formater une date pour l'affichage (format français)
 * @param {string|Date} date - Date à formater
 * @returns {string} Date formatée (ex: "15 janvier 2025")
 */
export const formatDate = (date) => {
  if (!date) return '';
  
  try {
    const d = new Date(date);
    return new Intl.DateTimeFormat('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(d);
  } catch (error) {
    console.error('Error formatting date:', error);
    return '';
  }
};

/**
 * Formater une date pour les formulaires (format: YYYY-MM-DD)
 * @param {string|Date} date - Date à formater
 * @returns {string} Date au format YYYY-MM-DD
 */
export const formatDateInput = (date) => {
  if (!date) return '';
  
  try {
    const d = new Date(date);
    return d.toISOString().split('T')[0];
  } catch (error) {
    console.error('Error formatting date for input:', error);
    return '';
  }
};

/**
 * Formater un intervalle de dates
 * @param {string|Date} startDate - Date de début
 * @param {string|Date} endDate - Date de fin
 * @returns {string} Intervalle formaté (ex: "15-20 janvier 2025")
 */
export const formatDateRange = (startDate, endDate) => {
  if (!startDate || !endDate) return '';
  
  try {
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    const sameMonth = start.getMonth() === end.getMonth();
    const sameYear = start.getFullYear() === end.getFullYear();
    
    if (sameMonth && sameYear) {
      return `${start.getDate()}-${end.getDate()} ${start.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}`;
    }
    
    return `${formatDate(start)} - ${formatDate(end)}`;
  } catch (error) {
    console.error('Error formatting date range:', error);
    return '';
  }
};

// ===================================
// PRICE FORMATTING
// ===================================

/**
 * Taux de change EUR → DZD
 * À mettre à jour régulièrement selon le taux officiel
 */
export const EXCHANGE_RATE_EUR_TO_DZD = 145; // 1 EUR ≈ 145 DZD

/**
 * Convertir un montant EUR en DZD
 * @param {number} amountEUR - Montant en EUR
 * @returns {number} Montant en DZD (arrondi)
 */
export const convertEURtoDZD = (amountEUR) => {
  return Math.round(amountEUR * EXCHANGE_RATE_EUR_TO_DZD);
};

/**
 * Convertir un montant DZD en EUR (arrondi à 2 décimales)
 * @param {number} amountDZD - Montant en DZD
 * @returns {number} Montant en EUR
 */
export const convertDZDToEUR = (amountDZD) => {
  if (!amountDZD || isNaN(amountDZD)) return 0;
  return Math.round((amountDZD / EXCHANGE_RATE_EUR_TO_DZD) * 100) / 100;
};

/**
 * Formater un prix en DZD
 * @param {number} amountDZD - Montant en DZD
 * @returns {string} Prix formaté (ex: "14 500 DZD")
 */
export const formatPriceDZD = (amountDZD) => {
  if (amountDZD === null || amountDZD === undefined || isNaN(amountDZD)) {
    return '0 DZD';
  }
  
  return new Intl.NumberFormat('fr-DZ', {
    style: 'currency',
    currency: 'DZD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amountDZD);
};

/**
 * Formater un prix en EUR
 * @param {number} amountEUR - Montant en EUR
 * @returns {string} Prix formaté (ex: "100,00 €")
 */
export const formatPriceEUR = (amountEUR) => {
  if (amountEUR === null || amountEUR === undefined || isNaN(amountEUR)) {
    return '0,00 €';
  }
  
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amountEUR);
};

/**
 * Formater un prix avec conversion EUR → DZD
 * @param {number} amountEUR - Montant en EUR
 * @returns {string} Prix formaté avec conversion (ex: "100,00 € (≈ 14 500 DZD)")
 */
export const formatPriceWithConversion = (amountEUR) => {
  const dzd = convertEURtoDZD(amountEUR);
  return `${formatPriceEUR(amountEUR)} (≈ ${formatPriceDZD(dzd)})`;
};

/**
 * Formater un prix (détecte automatiquement la devise)
 * @param {number} price - Montant
 * @param {string} currency - Code devise ('EUR' ou 'DZD', défaut: 'DZD')
 * @returns {string} Prix formaté
 */
export const formatPrice = (price, currency = 'DZD') => {
  if (currency === 'EUR') {
    return formatPriceEUR(price);
  }
  return formatPriceDZD(price);
};

/**
 * Obtenir les deux devises (principale et secondaire)
 * @param {number} price - Montant en EUR
 * @returns {Object} { primary: string, secondary: string }
 */
export const getBothCurrencies = (price) => {
  const eur = price;
  const dzd = convertEURtoDZD(eur);
  
  return {
    primary: formatPriceDZD(dzd),
    secondary: formatPriceEUR(eur)
  };
};

// ===================================
// NUMBER FORMATTING
// ===================================

/**
 * Formater un nombre avec séparateurs de milliers
 * @param {number} num - Nombre à formater
 * @returns {string} Nombre formaté (ex: "1 000")
 */
export const formatNumber = (num) => {
  if (num === null || num === undefined || isNaN(num)) return '0';
  return new Intl.NumberFormat('fr-FR').format(num);
};

/**
 * Calculer un pourcentage
 * @param {number} value - Valeur
 * @param {number} total - Total
 * @returns {number} Pourcentage arrondi à 2 décimales
 */
export const calculatePercentage = (value, total) => {
  if (!total || total === 0) return 0;
  return Math.round((value / total) * 10000) / 100;
};

// ===================================
// STRING FORMATTING
// ===================================

/**
 * Tronquer un texte avec ellipsis
 * @param {string} text - Texte à tronquer
 * @param {number} maxLength - Longueur maximale
 * @returns {string} Texte tronqué
 */
export const truncateText = (text, maxLength = 100) => {
  if (!text || text.length <= maxLength) return text || '';
  return text.substring(0, maxLength).trim() + '...';
};

/**
 * Capitaliser la première lettre
 * @param {string} str - Chaîne à capitaliser
 * @returns {string} Chaîne capitalisée
 */
export const capitalize = (str) => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

/**
 * Slugify un texte (pour URLs)
 * @param {string} text - Texte à slugifier
 * @returns {string} Slug (ex: "mon-super-titre")
 */
export const slugify = (text) => {
  if (!text) return '';
  
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[\s_]+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '');
};

// ===================================
// VALIDATION HELPERS
// ===================================

/**
 * Valider un email
 * @param {string} email - Email à valider
 * @returns {boolean} true si valide
 */
export const isValidEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

/**
 * Valider un numéro de téléphone algérien
 * @param {string} phone - Numéro à valider
 * @returns {boolean} true si valide (format: 05/06/07XXXXXXXX)
 */
export const isValidPhone = (phone) => {
  const regex = /^(05|06|07)\d{8}$/;
  return regex.test(phone);
};

/**
 * Valider un mot de passe (minimum 8 caractères)
 * @param {string} password - Mot de passe à valider
 * @returns {boolean} true si valide
 */
export const isValidPassword = (password) => {
  return password && password.length >= 8;
};
