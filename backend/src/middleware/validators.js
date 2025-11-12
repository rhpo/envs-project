const { body, param, validationResult } = require('express-validator');
const { AppError } = require('./errorHandler');

/**
 * Middleware pour vérifier les résultats de validation
 */
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map(err => err.msg).join(', ');
    return next(new AppError(errorMessages, 400));
  }
  next();
};

/**
 * Validations pour l'authentification
 */
const authValidators = {
  signup: [
    body('firstName')
      .trim()
      .notEmpty().withMessage('Le prénom est requis')
      .isLength({ min: 2 }).withMessage('Le prénom doit contenir au moins 2 caractères'),
    body('lastName')
      .trim()
      .notEmpty().withMessage('Le nom est requis')
      .isLength({ min: 2 }).withMessage('Le nom doit contenir au moins 2 caractères'),
    body('email')
      .trim()
      .notEmpty().withMessage('L\'email est requis')
      .isEmail().withMessage('Email invalide')
      .normalizeEmail(),
    body('password')
      .notEmpty().withMessage('Le mot de passe est requis')
      .isLength({ min: 6 }).withMessage('Le mot de passe doit contenir au moins 6 caractères'),
    body('phone')
      .optional()
      .matches(/^(\+213|0)[5-7][0-9]{8}$/).withMessage('Numéro de téléphone algérien invalide'),
    handleValidationErrors
  ],
  
  login: [
    body('email')
      .trim()
      .notEmpty().withMessage('L\'email est requis')
      .isEmail().withMessage('Email invalide')
      .normalizeEmail(),
    body('password')
      .notEmpty().withMessage('Le mot de passe est requis'),
    handleValidationErrors
  ],
  
  changePassword: [
    body('currentPassword')
      .notEmpty().withMessage('Le mot de passe actuel est requis'),
    body('newPassword')
      .notEmpty().withMessage('Le nouveau mot de passe est requis')
      .isLength({ min: 6 }).withMessage('Le nouveau mot de passe doit contenir au moins 6 caractères'),
    handleValidationErrors
  ]
};

/**
 * Validations pour les réservations
 */
const bookingValidators = {
  create: [
    body('trip.startDate')
      .notEmpty().withMessage('La date de départ est requise')
      .isISO8601().withMessage('Format de date invalide'),
    body('trip.endDate')
      .notEmpty().withMessage('La date de retour est requise')
      .isISO8601().withMessage('Format de date invalide'),
    body('destination.name')
      .trim()
      .notEmpty().withMessage('Le nom de la destination est requis'),
    body('transport.type')
      .notEmpty().withMessage('Le type de transport est requis')
      .isIn(['flight', 'train', 'bus', 'car', 'ferry']).withMessage('Type de transport invalide'),
    body('hotel.name')
      .trim()
      .notEmpty().withMessage('Le nom de l\'hôtel est requis'),
    body('costs.total')
      .notEmpty().withMessage('Le montant total est requis')
      .isNumeric().withMessage('Le montant total doit être un nombre'),
    body('payment.method')
      .notEmpty().withMessage('La méthode de paiement est requise')
      .isIn(['hand_delivery', 'redirect_booking', 'redirect_airalgerie', 'ccp', 'cib', 'edahabia'])
      .withMessage('Méthode de paiement invalide'),
    handleValidationErrors
  ]
};

/**
 * Validations pour les messages de contact
 */
const contactValidators = {
  create: [
    body('name')
      .trim()
      .notEmpty().withMessage('Le nom est requis')
      .isLength({ min: 2 }).withMessage('Le nom doit contenir au moins 2 caractères'),
    body('email')
      .trim()
      .notEmpty().withMessage('L\'email est requis')
      .isEmail().withMessage('Email invalide')
      .normalizeEmail(),
    body('message')
      .trim()
      .notEmpty().withMessage('Le message est requis')
      .isLength({ min: 10 }).withMessage('Le message doit contenir au moins 10 caractères'),
    body('phone')
      .optional()
      .matches(/^(\+213|0)[5-7][0-9]{8}$/).withMessage('Numéro de téléphone algérien invalide'),
    handleValidationErrors
  ],
  
  updateStatus: [
    body('status')
      .notEmpty().withMessage('Le statut est requis')
      .isIn(['nouveau', 'en_cours', 'résolu', 'fermé']).withMessage('Statut invalide'),
    handleValidationErrors
  ]
};

/**
 * Validations pour les favoris
 */
const favoriteValidators = {
  add: [
    body('destinationId')
      .notEmpty().withMessage('L\'ID de la destination est requis')
      .isMongoId().withMessage('ID de destination invalide'),
    handleValidationErrors
  ],
  
  remove: [
    param('id')
      .notEmpty().withMessage('L\'ID de la destination est requis')
      .isMongoId().withMessage('ID de destination invalide'),
    handleValidationErrors
  ]
};

/**
 * Validations pour les destinations
 */
const destinationValidators = {
  create: [
    body('name')
      .trim()
      .notEmpty().withMessage('Le nom de la destination est requis'),
    body('description')
      .trim()
      .notEmpty().withMessage('La description est requise')
      .isLength({ min: 50 }).withMessage('La description doit contenir au moins 50 caractères'),
    body('region')
      .notEmpty().withMessage('La région est requise')
      .isIn(['Nord', 'Sud', 'Est', 'Ouest', 'Centre', 'Hauts Plateaux'])
      .withMessage('Région invalide'),
    body('wilaya')
      .trim()
      .notEmpty().withMessage('La wilaya est requise'),
    handleValidationErrors
  ],
  
  update: [
    param('id')
      .isMongoId().withMessage('ID de destination invalide'),
    body('name')
      .optional()
      .trim()
      .notEmpty().withMessage('Le nom ne peut pas être vide'),
    body('description')
      .optional()
      .trim()
      .isLength({ min: 50 }).withMessage('La description doit contenir au moins 50 caractères'),
    handleValidationErrors
  ]
};

module.exports = {
  authValidators,
  bookingValidators,
  contactValidators,
  favoriteValidators,
  destinationValidators,
  handleValidationErrors
};
