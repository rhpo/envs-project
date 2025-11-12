const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Booking = require('../models/Booking');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const { bookingValidators } = require('../middleware/validators');

/**
 * @desc    Créer une nouvelle réservation
 * @route   POST /api/bookings
 * @access  Private
 */
router.post('/', protect, bookingValidators.create, asyncHandler(async (req, res) => {
  const { trip, destination, transport, hotel, activities, costs, payment } = req.body;

  // Générer référence unique
  const bookingRef = Booking.generateBookingRef();

  // Créer la réservation
  const booking = await Booking.create({
    user: req.user._id,
    bookingRef,
    trip,
    destination,
    transport,
    hotel,
    activities: activities || [],
    costs,
    payment: {
      method: payment?.method || 'hand_delivery',
      status: 'completed' // Pour démo, en production ce serait 'pending'
    },
    status: 'confirmed'
  });

  res.status(201).json({
    success: true,
    message: 'Réservation créée avec succès',
    data: {
      booking,
      bookingRef
    }
  });
}));

/**
 * @desc    Récupérer toutes les réservations de l'utilisateur
 * @route   GET /api/bookings
 * @access  Private
 */
router.get('/', protect, asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .lean();

  res.json({
    success: true,
    data: {
      bookings,
      count: bookings.length
    }
  });
}));

/**
 * @desc    Récupérer une réservation spécifique
 * @route   GET /api/bookings/:id
 * @access  Private
 */
router.get('/:id', protect, asyncHandler(async (req, res, next) => {
  const booking = await Booking.findOne({
    _id: req.params.id,
    user: req.user._id
  });

  if (!booking) {
    return next(new AppError('Réservation non trouvée', 404));
  }

  res.json({
    success: true,
    data: booking
  });
}));

/**
 * @desc    Mettre à jour une réservation (statut)
 * @route   PUT /api/bookings/:id
 * @access  Private
 */
router.put('/:id', protect, asyncHandler(async (req, res, next) => {
  const booking = await Booking.findOne({
    _id: req.params.id,
    user: req.user._id
  });

  if (!booking) {
    return next(new AppError('Réservation non trouvée', 404));
  }

  // Permettre uniquement la mise à jour du statut
  if (req.body.status) {
    booking.status = req.body.status;
    
    // Si annulé, mettre à jour le paiement aussi
    if (req.body.status === 'cancelled') {
      booking.payment.status = 'cancelled';
    }
    
    await booking.save();
  }

  res.json({
    success: true,
    message: 'Réservation mise à jour avec succès',
    data: booking
  });
}));

/**
 * @desc    Annuler une réservation
 * @route   PUT /api/bookings/:id/cancel
 * @access  Private
 */
router.put('/:id/cancel', protect, asyncHandler(async (req, res, next) => {
  const booking = await Booking.findOne({
    _id: req.params.id,
    user: req.user._id
  });

  if (!booking) {
    return next(new AppError('Réservation non trouvée', 404));
  }

  if (booking.status === 'cancelled') {
    return next(new AppError('Cette réservation est déjà annulée', 400));
  }

  booking.status = 'cancelled';
  booking.payment.status = 'cancelled';
  await booking.save();

  res.json({
    success: true,
    message: 'Réservation annulée avec succès',
    data: {
      booking
    }
  });
}));

module.exports = router;
