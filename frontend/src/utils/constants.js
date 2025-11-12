// Import centralized formatting functions
import {
  EXCHANGE_RATE_EUR_TO_DZD,
  convertEURtoDZD,
  convertDZDToEUR,
  formatPriceDZD,
  formatPriceEUR,
  formatPriceWithConversion,
  getBothCurrencies
} from './helpers';

// Re-export for backwards compatibility
export {
  EXCHANGE_RATE_EUR_TO_DZD,
  convertEURtoDZD,
  convertDZDToEUR,
  formatPriceDZD,
  formatPriceEUR,
  formatPriceWithConversion,
  getBothCurrencies
};

// API Configuration
export const API_CONFIG = {
  // URL de base du backend (sans le préfixe /api)
  // Utilise VITE_API_URL depuis .env ou fallback localhost:5000
  BASE_URL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  ENDPOINTS: {
    AUTH: {
      LOGIN: '/auth/login',
      SIGNUP: '/auth/signup',
      LOGOUT: '/auth/logout'
    },
    USERS: {
      PROFILE: '/users/profile',
      UPDATE: '/users/update'
    }
  },
  TIMEOUT: 10000
};

// Storage Keys
export const STORAGE_KEYS = {
  TOKEN: 'token',
  USER: 'user'
};

// UI Constants
export const UI_CONSTANTS = {
  NAVBAR_POLL_INTERVAL: 5000 // 5 secondes
};

// Booking Steps
export const BOOKING_STEPS = {
  DESTINATION: 1,
  TRANSPORT: 2,
  HOTEL: 3,
  ACTIVITIES: 4,
  REVIEW: 5
};

// Wilayas algériennes (58 wilayas)
export const WILAYAS = [
  "Adrar", "Chlef", "Laghouat", "Oum El Bouaghi", "Batna", "Béjaïa", "Biskra", 
  "Béchar", "Blida", "Bouira", "Tamanrasset", "Tébessa", "Tlemcen", "Tiaret", 
  "Tizi Ouzou", "Alger", "Djelfa", "Jijel", "Sétif", "Saïda", "Skikda", 
  "Sidi Bel Abbès", "Annaba", "Guelma", "Constantine", "Médéa", "Mostaganem", 
  "M'Sila", "Mascara", "Ouargla", "Oran", "El Bayadh", "Illizi", "Bordj Bou Arréridj", 
  "Boumerdès", "El Tarf", "Tindouf", "Tissemsilt", "El Oued", "Khenchela", 
  "Souk Ahras", "Tipaza", "Mila", "Aïn Defla", "Naâma", "Aïn Témouchent", 
  "Ghardaïa", "Relizane", "Timimoun", "Bordj Badji Mokhtar", "Ouled Djellal", 
  "Béni Abbès", "In Salah", "In Guezzam", "Touggourt", "Djanet", "El M'Ghair", "El Menia"
];

// Validation Messages
export const VALIDATION_MESSAGES = {
  REQUIRED_FIELD: 'Ce champ est requis',
  INVALID_EMAIL: 'Adresse email invalide',
  INVALID_PHONE: 'Numéro de téléphone invalide (format: 05/06/07XXXXXXXX)',
  PASSWORD_TOO_SHORT: 'Le mot de passe doit contenir au moins 8 caractères',
  PASSWORDS_DONT_MATCH: 'Les mots de passe ne correspondent pas',
  NAME_TOO_SHORT: 'Le nom doit contenir au moins 2 caractères',
  MESSAGE_TOO_SHORT: 'Le message doit contenir au moins 10 caractères',
  EMAIL_REQUIRED: 'L\'email est requis',
  EMAIL_INVALID: 'Adresse email invalide',
  PHONE_INVALID: 'Numéro de téléphone invalide (format: 05/06/07XXXXXXXX)'
};

// Regex Patterns
export const REGEX_PATTERNS = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE: /^(05|06|07)\d{8}$/
};

// ===================================
// Currency Conversion EUR → DZD
// ===================================
// Now consolidated in helpers.js - re-exported above for compatibility

/**
 * Normalizer un montant vers DZD selon sa devise d'origine
 * @param {number} amount - Montant source
 * @param {('EUR'|'DZD')} currency - Devise du montant source
 * @returns {number} Montant en DZD
 */
export const toDZD = (amount, currency = 'DZD') => {
  if (!amount || isNaN(amount)) return 0;
  return currency === 'EUR' ? convertEURtoDZD(amount) : Math.round(amount);
};

/**
 * Normaliser un montant vers EUR selon sa devise d'origine
 * @param {number} amount - Montant source
 * @param {('EUR'|'DZD')} currency - Devise du montant source
 * @returns {number} Montant en EUR
 */
export const toEUR = (amount, currency = 'DZD') => {
  if (!amount || isNaN(amount)) return 0;
  return currency === 'DZD' ? convertDZDToEUR(amount) : Math.round(amount * 100) / 100;
};

/**
 * Préparer l'affichage double devises (DZD en principal, EUR en secondaire)
 * @param {object} params
 * @param {number} params.amount - Montant source
 * @param {('EUR'|'DZD')} params.currency - Devise du montant source
 * @returns {{dzd:number, eur:number, primary:string, secondary:string}}
 */
export const formatDualPrice = ({ amount, currency = 'DZD' }) => {
  const dzd = toDZD(amount, currency);
  const eur = toEUR(amount, currency);
  return {
    dzd,
    eur,
    primary: formatPriceDZD(dzd),
    secondary: formatPriceEUR(eur)
  };
};

// ===================================
// Payment Methods (DEMO)
// ===================================

/**
 * Méthodes de paiement disponibles (pour démo MVP)
 */
export const PAYMENT_METHODS = [
  {
    id: 'hand_delivery',
    name: 'Paiement en main propre',
    description: 'Payez directement auprès de l\'établissement ou du guide',
    icon: '🤝',
    enabled: true,
    demo: true
  },
  {
    id: 'redirect_booking',
    name: 'Réserver sur Booking.com',
    description: 'Redirection vers Booking.com pour paiement sécurisé',
    icon: '🔗',
    enabled: true,
    demo: false
  },
  {
    id: 'redirect_airalgerie',
    name: 'Réserver sur Air Algérie',
    description: 'Redirection vers airalgerie.dz (accepte Edahabia)',
    icon: '✈️',
    enabled: true,
    demo: false
  },
  {
    id: 'ccp',
    name: 'Paiement CCP/Barid',
    description: 'Paiement par CCP ou BaridiMob (À venir)',
    icon: '🏦',
    enabled: false,
    demo: true
  }
];


