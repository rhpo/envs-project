const { Booking } = require('../models');
const emailService = require('../services/emailService');
const { asyncHandler, AppError } = require('../middleware/errorHandler');

/**
 * @desc    Créer une nouvelle réservation
 * @route   POST /api/bookings
 * @access  Private
 */
const createBooking = asyncHandler(async (req, res, _next) => {
  // Ajouter l'utilisateur à la réservation
  const bookingData = {
    ...req.body,
    user: req.user.id
  };
  
  // Validation des dates
  const startDate = new Date(bookingData.trip?.startDate);
  const endDate = new Date(bookingData.trip?.endDate);
  
  if (!bookingData.trip?.startDate || !bookingData.trip?.endDate) {
    return _next(new AppError('Les dates de voyage sont requises', 400));
  }
  
  if (startDate >= endDate) {
    return _next(new AppError('La date de retour doit être après la date de départ', 400));
  }
  
  if (startDate < new Date()) {
    return _next(new AppError('La date de départ ne peut pas être dans le passé', 400));
  }
  
  // Créer la réservation
  const booking = await Booking.create(bookingData);
  
  // Peupler les données pour la réponse
  await booking.populate('destination');
  await booking.populate('user', 'firstName lastName email');
  
  // Envoyer email de confirmation (en arrière-plan)
  if (booking.status === 'confirmed' || booking.status === 'pending') {
    emailService.sendBookingConfirmation(
      booking.user.email,
      {
        bookingNumber: booking._id.toString(),
        destination: booking.destination,
        startDate: booking.trip?.startDate,
        endDate: booking.trip?.endDate,
        travelers: booking.trip?.travelers || 1,
        totalPrice: booking.totalPrice
      }
    ).catch(err => console.error('Failed to send booking confirmation:', err));
  }
  
  res.status(201).json({
    success: true,
    message: 'Réservation créée avec succès',
    data: {
      booking
    }
  });
});

/**
 * @desc    Récupérer toutes les réservations de l'utilisateur connecté
 * @route   GET /api/bookings/my-bookings
 * @access  Private
 */
const getMyBookings = asyncHandler(async (req, res, _next) => {
  const { status, sort = '-createdAt' } = req.query;
  
  // Construction de la requête
  const query = { user: req.user.id };
  
  // Filtre par statut
  if (status) {
    query.status = status;
  }
  
  // Récupérer les réservations
  const bookings = await Booking.find(query)
    .populate('destination', 'name images region')
    .sort(sort);
  
  res.status(200).json({
    success: true,
    count: bookings.length,
    data: {
      bookings
    }
  });
});

/**
 * @desc    Récupérer une réservation par ID
 * @route   GET /api/bookings/:id
 * @access  Private
 */
const getBookingById = asyncHandler(async (req, res, next) => {
  const booking = await Booking.findById(req.params.id)
    .populate('destination')
    .populate('user', 'firstName lastName email phone');
  
  if (!booking) {
    return next(new AppError('Réservation non trouvée', 404));
  }
  
  // Vérifier que l'utilisateur est propriétaire de la réservation (ou admin)
  if (booking.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new AppError('Accès non autorisé à cette réservation', 403));
  }
  
  res.status(200).json({
    success: true,
    data: {
      booking
    }
  });
});

/**
 * @desc    Récupérer une réservation par numéro
 * @route   GET /api/bookings/number/:bookingNumber
 * @access  Private
 */
const getBookingByNumber = asyncHandler(async (req, res, next) => {
  const booking = await Booking.findOne({ bookingNumber: req.params.bookingNumber })
    .populate('destination')
    .populate('user', 'firstName lastName email phone');
  
  if (!booking) {
    return next(new AppError('Réservation non trouvée', 404));
  }
  
  // Vérifier que l'utilisateur est propriétaire de la réservation (ou admin)
  if (booking.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new AppError('Accès non autorisé à cette réservation', 403));
  }
  
  res.status(200).json({
    success: true,
    data: {
      booking
    }
  });
});

/**
 * @desc    Mettre à jour une réservation
 * @route   PUT /api/bookings/:id
 * @access  Private
 */
const updateBooking = asyncHandler(async (req, res, _next) => {
  let booking = await Booking.findById(req.params.id);
  
  if (!booking) {
    return _next(new AppError('Réservation non trouvée', 404));
  }
  
  // Vérifier que l'utilisateur est propriétaire de la réservation
  if (booking.user.toString() !== req.user.id && req.user.role !== 'admin') {
    return _next(new AppError('Accès non autorisé à cette réservation', 403));
  }
  
  // Ne pas permettre la modification si la réservation est annulée ou terminée
  if (booking.status === 'Annulée' || booking.status === 'Terminée') {
    return _next(new AppError('Cette réservation ne peut plus être modifiée', 400));
  }
  
  // Mettre à jour
  booking = await Booking.findByIdAndUpdate(
    req.params.id,
    req.body,
    {
      new: true,
      runValidators: true
    }
  ).populate('destination');
  
  res.status(200).json({
    success: true,
    message: 'Réservation mise à jour avec succès',
    data: {
      booking
    }
  });
});

/**
 * @desc    Annuler une réservation
 * @route   PUT /api/bookings/:id/cancel
 * @access  Private
 */
const cancelBooking = asyncHandler(async (req, res, next) => {
  const booking = await Booking.findById(req.params.id);
  
  if (!booking) {
    return next(new AppError('Réservation non trouvée', 404));
  }
  
  // Vérifier que l'utilisateur est propriétaire de la réservation
  if (booking.user.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new AppError('Accès non autorisé à cette réservation', 403));
  }
  
  // Vérifier si déjà annulée
  if (booking.status === 'Annulée') {
    return next(new AppError('Cette réservation est déjà annulée', 400));
  }
  
  // Vérifier si terminée
  if (booking.status === 'Terminée') {
    return next(new AppError('Une réservation terminée ne peut pas être annulée', 400));
  }
  
  // Annuler la réservation
  booking.status = 'Annulée';
  booking.cancellation = {
    isCancelled: true,
    cancelledAt: Date.now(),
    reason: req.body.reason || 'Annulation par l\'utilisateur',
    refundStatus: 'En cours'
  };
  
  await booking.save();
  
  // Peupler les données pour l'email
  await booking.populate('destination');
  await booking.populate('user', 'firstName lastName email');
  
  // Envoyer email d'annulation (en arrière-plan)
  emailService.sendBookingCancellation(
    booking.user.email,
    {
      bookingNumber: booking._id.toString(),
      destination: booking.destination
    }
  ).catch(err => console.error('Failed to send cancellation email:', err));
  
  res.status(200).json({
    success: true,
    message: 'Réservation annulée avec succès',
    data: {
      booking
    }
  });
});

/**
 * @desc    Confirmer le paiement d'une réservation
 * @route   PUT /api/bookings/:id/confirm-payment
 * @access  Private
 */
const confirmPayment = asyncHandler(async (req, res, next) => {
  const booking = await Booking.findById(req.params.id);
  
  if (!booking) {
    return next(new AppError('Réservation non trouvée', 404));
  }
  
  // Vérifier que l'utilisateur est propriétaire de la réservation
  if (booking.user.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new AppError('Accès non autorisé à cette réservation', 403));
  }
  
  // Mettre à jour le statut de paiement
  booking.payment.status = 'Payé';
  booking.payment.paidAt = Date.now();
  booking.payment.transactionId = req.body.transactionId || `TXN${Date.now()}`;
  booking.status = 'Confirmée';
  
  // Envoyer email de confirmation (à implémenter plus tard)
  booking.confirmationEmail.sent = true;
  booking.confirmationEmail.sentAt = Date.now();
  
  await booking.save();
  
  res.status(200).json({
    success: true,
    message: 'Paiement confirmé avec succès',
    data: {
      booking
    }
  });
});

/**
 * @desc    Récupérer toutes les réservations (Admin)
 * @route   GET /api/bookings/admin/all
 * @access  Private/Admin
 */
const getAllBookings = asyncHandler(async (req, res, _next) => {
  const { status, page = 1, limit = 20, sort = '-createdAt' } = req.query;
  
  // Construction de la requête
  const query = {};
  
  if (status) {
    query.status = status;
  }
  
  // Pagination
  const skip = (page - 1) * limit;
  
  // Récupérer les réservations
  const bookings = await Booking.find(query)
    .populate('destination', 'name region')
    .populate('user', 'firstName lastName email')
    .sort(sort)
    .skip(skip)
    .limit(parseInt(limit));
  
  // Compter le total
  const total = await Booking.countDocuments(query);
  
  res.status(200).json({
    success: true,
    count: bookings.length,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / limit),
    data: {
      bookings
    }
  });
});

module.exports = {
  createBooking,
  getMyBookings,
  getBookingById,
  getBookingByNumber,
  updateBooking,
  cancelBooking,
  confirmPayment,
  getAllBookings
};
