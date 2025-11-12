const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middleware/auth');
const reviewController = require('../controllers/reviewController');
const { body } = require('express-validator');
const { handleValidationErrors } = require('../middleware/validators');

// Validation pour création d'avis
const createReviewValidation = [
  body('destination')
    .notEmpty().withMessage('L\'ID de la destination est requis')
    .isMongoId().withMessage('ID de destination invalide'),
  body('rating')
    .notEmpty().withMessage('La note est requise')
    .isInt({ min: 1, max: 5 }).withMessage('La note doit être entre 1 et 5'),
  body('title')
    .notEmpty().withMessage('Le titre est requis')
    .trim()
    .isLength({ max: 100 }).withMessage('Le titre ne peut pas dépasser 100 caractères'),
  body('comment')
    .notEmpty().withMessage('Le commentaire est requis')
    .trim()
    .isLength({ min: 10, max: 1000 }).withMessage('Le commentaire doit contenir entre 10 et 1000 caractères'),
  body('pros')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Les points positifs ne peuvent pas dépasser 500 caractères'),
  body('cons')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Les points négatifs ne peuvent pas dépasser 500 caractères'),
  body('tripType')
    .optional()
    .isIn(['solo', 'couple', 'family', 'friends', 'business']).withMessage('Type de voyage invalide'),
  body('travelDate')
    .notEmpty().withMessage('La date du voyage est requise')
    .isISO8601().withMessage('Date invalide'),
  body('booking')
    .optional()
    .isMongoId().withMessage('ID de réservation invalide'),
  handleValidationErrors
];

// Validation pour mise à jour d'avis
const updateReviewValidation = [
  body('rating')
    .optional()
    .isInt({ min: 1, max: 5 }).withMessage('La note doit être entre 1 et 5'),
  body('title')
    .optional()
    .trim()
    .isLength({ max: 100 }).withMessage('Le titre ne peut pas dépasser 100 caractères'),
  body('comment')
    .optional()
    .trim()
    .isLength({ min: 10, max: 1000 }).withMessage('Le commentaire doit contenir entre 10 et 1000 caractères'),
  body('pros')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Les points positifs ne peuvent pas dépasser 500 caractères'),
  body('cons')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Les points négatifs ne peuvent pas dépasser 500 caractères'),
  body('tripType')
    .optional()
    .isIn(['solo', 'couple', 'family', 'friends', 'business']).withMessage('Type de voyage invalide'),
  body('travelDate')
    .optional()
    .isISO8601().withMessage('Date invalide'),
  handleValidationErrors
];

// Validation pour modération
const moderateReviewValidation = [
  body('status')
    .notEmpty().withMessage('Le statut est requis')
    .isIn(['approved', 'rejected']).withMessage('Statut invalide'),
  body('moderationNote')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('La note de modération ne peut pas dépasser 500 caractères'),
  handleValidationErrors
];

// Routes publiques
router.get('/destination/:destinationId', reviewController.getDestinationReviews);
router.get('/:id', reviewController.getReview);

// Routes protégées (utilisateur connecté)
router.post('/', protect, createReviewValidation, reviewController.createReview);
router.get('/user/:userId', protect, reviewController.getUserReviews);
router.put('/:id', protect, updateReviewValidation, reviewController.updateReview);
router.delete('/:id', protect, reviewController.deleteReview);
router.post('/:id/helpful', protect, reviewController.markHelpful);
router.delete('/:id/helpful', protect, reviewController.unmarkHelpful);

// Routes admin
router.get('/admin/pending', protect, restrictTo('admin'), reviewController.getPendingReviews);
router.patch('/:id/moderate', protect, restrictTo('admin'), moderateReviewValidation, reviewController.moderateReview);

module.exports = router;
