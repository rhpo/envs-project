const express = require('express');
const router = express.Router();
const ContactMessage = require('../models/ContactMessage');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const { protect, restrictTo } = require('../middleware/auth');
const { contactValidators } = require('../middleware/validators');
const emailService = require('../services/emailService');

/**
 * @desc    Envoyer un message de contact
 * @route   POST /api/contact
 * @access  Public
 */
router.post('/', contactValidators.create, asyncHandler(async (req, res) => {
  const { name, email, phone, subject, message } = req.body;

  // Créer le message de contact
  const contactMessage = await ContactMessage.create({
    name: name.trim(),
    email: email.toLowerCase().trim(),
    phone: phone ? phone.trim() : undefined,
    subject: subject || 'Général',
    message: message.trim(),
    ipAddress: req.ip || req.connection.remoteAddress,
    userAgent: req.get('user-agent')
  });

  // Envoyer email de notification à l'admin (en arrière-plan)
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@envs-RahimTravel.com';
  emailService.sendAdminNotification(adminEmail, {
    name: contactMessage.name,
    email: contactMessage.email,
    subject: contactMessage.subject,
    message: contactMessage.message
  }).catch(err => console.error('Failed to send admin notification:', err));

  res.status(201).json({
    success: true,
    message: 'Message envoyé avec succès. Nous vous répondrons dans les plus brefs délais.',
    data: {
      id: contactMessage._id,
      subject: contactMessage.subject,
      createdAt: contactMessage.createdAt
    }
  });
}));

/**
 * @desc    Récupérer tous les messages de contact (admin uniquement)
 * @route   GET /api/contact
 * @access  Private/Admin
 */
router.get('/', protect, restrictTo('admin'), asyncHandler(async (req, res) => {
  const { status, subject, page = 1, limit = 20 } = req.query;

  const query = {};
  if (status) query.status = status;
  if (subject) query.subject = subject;

  const messages = await ContactMessage.find(query)
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit)
    .lean();

  const count = await ContactMessage.countDocuments(query);

  res.json({
    success: true,
    data: {
      messages,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      total: count
    }
  });
}));

/**
 * @desc    Récupérer un message de contact spécifique
 * @route   GET /api/contact/:id
 * @access  Private/Admin
 */
router.get('/:id', protect, restrictTo('admin'), asyncHandler(async (req, res, next) => {
  const message = await ContactMessage.findById(req.params.id);

  if (!message) {
    return next(new AppError('Message non trouvé', 404));
  }

  res.json({
    success: true,
    data: {
      message
    }
  });
}));

/**
 * @desc    Mettre à jour le statut d'un message
 * @route   PUT /api/contact/:id/status
 * @access  Private/Admin
 */
router.put('/:id/status', protect, restrictTo('admin'), contactValidators.updateStatus, asyncHandler(async (req, res, next) => {
  const { status } = req.body;

  const message = await ContactMessage.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true, runValidators: true }
  );

  if (!message) {
    return next(new AppError('Message non trouvé', 404));
  }

  res.json({
    success: true,
    message: 'Statut mis à jour',
    data: {
      message
    }
  });
}));

module.exports = router;
