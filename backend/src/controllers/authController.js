const { User } = require('../models');
const { generateToken } = require('../config/jwt');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const emailService = require('../services/emailService');

/**
 * @desc    Inscription d'un nouvel utilisateur
 * @route   POST /api/auth/signup
 * @access  Public
 */
const signup = asyncHandler(async (req, res, next) => {
  const { firstName, lastName, email, password, phone } = req.body;
  
  // Validation des champs requis
  if (!firstName || !lastName || !email || !password) {
    return next(new AppError('Tous les champs requis doivent être remplis', 400));
  }
  
  // Vérifier si l'email existe déjà
  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    return next(new AppError('Cet email est déjà utilisé', 400));
  }
  
  // Créer l'utilisateur
  const user = await User.create({
    firstName,
    lastName,
    email: email.toLowerCase(),
    password,
    phone
  });
  
  // Générer le token JWT
  const token = generateToken(user._id);
  
  // Mettre à jour la dernière connexion
  user.lastLogin = Date.now();
  await user.save({ validateBeforeSave: false });
  
  // Envoyer email de bienvenue (en arrière-plan, ne bloque pas la réponse)
  emailService.sendWelcomeEmail(user.email, user.firstName)
    .catch(err => console.error('Failed to send welcome email:', err));
  
  res.status(201).json({
    success: true,
    message: 'Compte créé avec succès',
    data: {
      user: user.getPublicProfile(),
      token
    }
  });
});

/**
 * @desc    Connexion d'un utilisateur
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;
  
  // Validation
  if (!email || !password) {
    return next(new AppError('Email et mot de passe requis', 400));
  }
  
  // Récupérer l'utilisateur avec le mot de passe (normalement exclu)
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  
  if (!user) {
    return next(new AppError('Email ou mot de passe incorrect', 401));
  }
  
  // Vérifier si le compte est actif
  if (!user.isActive) {
    return next(new AppError('Compte désactivé. Contactez le support', 403));
  }
  
  // Vérifier le mot de passe
  const isPasswordCorrect = await user.comparePassword(password);
  
  if (!isPasswordCorrect) {
    return next(new AppError('Email ou mot de passe incorrect', 401));
  }
  
  // Générer le token JWT
  const token = generateToken(user._id);
  
  // Mettre à jour la dernière connexion
  user.lastLogin = Date.now();
  await user.save({ validateBeforeSave: false });
  
  res.status(200).json({
    success: true,
    message: 'Connexion réussie',
    data: {
      user: user.getPublicProfile(),
      token
    }
  });
});

/**
 * @desc    Récupérer le profil de l'utilisateur connecté
 * @route   GET /api/auth/me
 * @access  Private
 */
const getMe = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id);
  
  if (!user) {
    return next(new AppError('Utilisateur non trouvé', 404));
  }
  
  res.status(200).json({
    success: true,
    data: {
      user: user.getPublicProfile()
    }
  });
});

/**
 * @desc    Mettre à jour le profil de l'utilisateur
 * @route   PUT /api/auth/profile
 * @access  Private
 */
const updateProfile = asyncHandler(async (req, res, next) => {
  // Champs autorisés à être mis à jour
  const allowedFields = ['firstName', 'lastName', 'phone', 'address', 'preferences', 'avatar'];
  
  // Filtrer les champs autorisés
  const updates = {};
  Object.keys(req.body).forEach(key => {
    if (allowedFields.includes(key)) {
      updates[key] = req.body[key];
    }
  });
  
  // Mettre à jour l'utilisateur
  const user = await User.findByIdAndUpdate(
    req.user.id,
    updates,
    {
      new: true,
      runValidators: true
    }
  );
  
  if (!user) {
    return next(new AppError('Utilisateur non trouvé', 404));
  }
  
  res.status(200).json({
    success: true,
    message: 'Profil mis à jour avec succès',
    data: {
      user: user.getPublicProfile()
    }
  });
});

/**
 * @desc    Changer le mot de passe
 * @route   PUT /api/auth/change-password
 * @access  Private
 */
const changePassword = asyncHandler(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;
  
  if (!currentPassword || !newPassword) {
    return next(new AppError('Mot de passe actuel et nouveau mot de passe requis', 400));
  }
  
  if (newPassword.length < 6) {
    return next(new AppError('Le nouveau mot de passe doit contenir au moins 6 caractères', 400));
  }
  
  // Récupérer l'utilisateur avec le mot de passe
  const user = await User.findById(req.user.id).select('+password');
  
  // Vérifier le mot de passe actuel
  const isPasswordCorrect = await user.comparePassword(currentPassword);
  
  if (!isPasswordCorrect) {
    return next(new AppError('Mot de passe actuel incorrect', 401));
  }
  
  // Mettre à jour le mot de passe
  user.password = newPassword;
  await user.save();
  
  res.status(200).json({
    success: true,
    message: 'Mot de passe changé avec succès'
  });
});

module.exports = {
  signup,
  login,
  getMe,
  updateProfile,
  changePassword
};
