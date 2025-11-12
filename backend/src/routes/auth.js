const express = require('express');
const router = express.Router();
const {
  signup,
  login,
  getMe,
  updateProfile,
  changePassword
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { authValidators } = require('../middleware/validators');

// Routes publiques
router.post('/signup', authValidators.signup, signup);
router.post('/login', authValidators.login, login);

// Routes protégées (authentification requise)
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.put('/change-password', protect, authValidators.changePassword, changePassword);

module.exports = router;
