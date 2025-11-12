const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middleware/auth');
const adminController = require('../controllers/adminController');
const { body } = require('express-validator');
const { handleValidationErrors } = require('../middleware/validators');

// Toutes les routes admin nécessitent une authentification et le rôle admin
router.use(protect);
router.use(restrictTo('admin'));

// ===== STATISTIQUES =====
router.get('/stats', adminController.getAdminStats);

// ===== GESTION DES MESSAGES =====
router.get('/messages', adminController.getAllMessages);

router.patch('/messages/:id/status', [
  body('status')
    .notEmpty().withMessage('Le statut est requis')
    .isIn(['nouveau', 'en_cours', 'résolu', 'fermé']).withMessage('Statut invalide'),
  body('adminNotes')
    .optional()
    .trim()
    .isLength({ max: 1000 }).withMessage('Les notes ne peuvent pas dépasser 1000 caractères'),
  handleValidationErrors
], adminController.updateMessageStatus);

router.post('/messages/:id/reply', [
  body('responseMessage')
    .notEmpty().withMessage('Le message de réponse est requis')
    .trim()
    .isLength({ min: 10, max: 2000 }).withMessage('Le message doit contenir entre 10 et 2000 caractères'),
  handleValidationErrors
], adminController.replyToMessage);

router.delete('/messages/:id', adminController.deleteMessage);

// ===== GESTION DES RÉSERVATIONS =====
router.get('/bookings', adminController.getAllBookings);

router.patch('/bookings/:id/status', [
  body('status')
    .notEmpty().withMessage('Le statut est requis')
    .isIn(['pending', 'confirmed', 'cancelled', 'completed']).withMessage('Statut invalide'),
  handleValidationErrors
], adminController.updateBookingStatus);

// ===== GESTION DES UTILISATEURS =====
router.get('/users', adminController.getAllUsers);

router.patch('/users/:id/role', [
  body('role')
    .notEmpty().withMessage('Le rôle est requis')
    .isIn(['user', 'admin']).withMessage('Rôle invalide'),
  handleValidationErrors
], adminController.updateUserRole);

router.patch('/users/:id/active', [
  body('isActive')
    .notEmpty().withMessage('Le statut est requis')
    .isBoolean().withMessage('Le statut doit être un booléen'),
  handleValidationErrors
], adminController.toggleUserActive);

module.exports = router;
