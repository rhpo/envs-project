const { ContactMessage, Booking, User } = require('../models');
const emailService = require('../services/emailService');

/**
 * @desc    Obtenir toutes les statistiques admin
 * @route   GET /api/admin/stats
 * @access  Private/Admin
 */
exports.getAdminStats = async (req, res) => {
  try {
    // Statistiques des messages de contact
    const [totalMessages, newMessages, pendingMessages, resolvedMessages] = await Promise.all([
      ContactMessage.countDocuments(),
      ContactMessage.countDocuments({ status: 'nouveau' }),
      ContactMessage.countDocuments({ status: 'en_cours' }),
      ContactMessage.countDocuments({ status: 'résolu' })
    ]);

    // Statistiques des réservations
    const [totalBookings, pendingBookings, confirmedBookings, cancelledBookings] = await Promise.all([
      Booking.countDocuments(),
      Booking.countDocuments({ status: 'pending' }),
      Booking.countDocuments({ status: 'confirmed' }),
      Booking.countDocuments({ status: 'cancelled' })
    ]);

    // Statistiques des utilisateurs
    const [totalUsers, activeUsers, adminUsers] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ isActive: true }),
      User.countDocuments({ role: 'admin' })
    ]);

    // Revenus totaux (approximatif)
    const revenueData = await Booking.aggregate([
      { $match: { status: 'confirmed' } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } }
    ]);
    const totalRevenue = revenueData.length > 0 ? revenueData[0].total : 0;

    // Messages récents
    const recentMessages = await ContactMessage.find()
      .sort('-createdAt')
      .limit(5)
      .select('name email subject status createdAt');

    // Réservations récentes
    const recentBookings = await Booking.find()
      .populate('user', 'name email')
      .populate('destination', 'name')
      .sort('-createdAt')
      .limit(5)
      .select('user destination status totalPrice startDate');

    res.json({
      success: true,
      data: {
        messages: {
          total: totalMessages,
          new: newMessages,
          pending: pendingMessages,
          resolved: resolvedMessages,
          recent: recentMessages
        },
        bookings: {
          total: totalBookings,
          pending: pendingBookings,
          confirmed: confirmedBookings,
          cancelled: cancelledBookings,
          totalRevenue,
          recent: recentBookings
        },
        users: {
          total: totalUsers,
          active: activeUsers,
          admins: adminUsers
        }
      }
    });
  } catch (error) {
    console.error('Erreur récupération stats admin:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des statistiques',
      error: error.message
    });
  }
};

/**
 * @desc    Obtenir tous les messages de contact (Admin)
 * @route   GET /api/admin/messages
 * @access  Private/Admin
 */
exports.getAllMessages = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, subject, search } = req.query;

    const query = {};
    if (status) query.status = status;
    if (subject) query.subject = subject;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { message: { $regex: search, $options: 'i' } }
      ];
    }

    const messages = await ContactMessage.find(query)
      .select('+adminNotes')
      .sort('-createdAt')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();

    const total = await ContactMessage.countDocuments(query);

    res.json({
      success: true,
      data: messages,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit),
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Erreur récupération messages:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des messages',
      error: error.message
    });
  }
};

/**
 * @desc    Mettre à jour le statut d'un message
 * @route   PATCH /api/admin/messages/:id/status
 * @access  Private/Admin
 */
exports.updateMessageStatus = async (req, res) => {
  try {
    const { status, adminNotes } = req.body;

    const message = await ContactMessage.findById(req.params.id);
    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message non trouvé'
      });
    }

    message.status = status || message.status;
    if (adminNotes !== undefined) {
      message.adminNotes = adminNotes;
    }

    await message.save();

    res.json({
      success: true,
      message: 'Statut mis à jour avec succès',
      data: message
    });
  } catch (error) {
    console.error('Erreur mise à jour statut:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour du statut',
      error: error.message
    });
  }
};

/**
 * @desc    Répondre à un message
 * @route   POST /api/admin/messages/:id/reply
 * @access  Private/Admin
 */
exports.replyToMessage = async (req, res) => {
  try {
    const { responseMessage } = req.body;

    const message = await ContactMessage.findById(req.params.id);
    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message non trouvé'
      });
    }

    message.response = {
      message: responseMessage,
      respondedBy: req.user._id,
      respondedAt: new Date()
    };
    message.status = 'résolu';

    await message.save();
    await message.populate('response.respondedBy', 'name email');

    // Envoyer email de réponse au client (en arrière-plan)
    emailService.sendContactReply(
      message.email,
      responseMessage,
      {
        name: message.name,
        subject: message.subject,
        message: message.message
      }
    ).catch(err => console.error('Failed to send contact reply:', err));

    res.json({
      success: true,
      message: 'Réponse envoyée avec succès',
      data: message
    });
  } catch (error) {
    console.error('Erreur envoi réponse:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'envoi de la réponse',
      error: error.message
    });
  }
};

/**
 * @desc    Supprimer un message
 * @route   DELETE /api/admin/messages/:id
 * @access  Private/Admin
 */
exports.deleteMessage = async (req, res) => {
  try {
    const message = await ContactMessage.findById(req.params.id);
    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message non trouvé'
      });
    }

    await message.deleteOne();

    res.json({
      success: true,
      message: 'Message supprimé avec succès'
    });
  } catch (error) {
    console.error('Erreur suppression message:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression du message',
      error: error.message
    });
  }
};

/**
 * @desc    Obtenir toutes les réservations (Admin)
 * @route   GET /api/admin/bookings
 * @access  Private/Admin
 */
exports.getAllBookings = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, destination, startDate, endDate } = req.query;

    const query = {};
    if (status) query.status = status;
    if (destination) query.destination = destination;
    if (startDate || endDate) {
      query.startDate = {};
      if (startDate) query.startDate.$gte = new Date(startDate);
      if (endDate) query.startDate.$lte = new Date(endDate);
    }

    const bookings = await Booking.find(query)
      .populate('user', 'name email phone')
      .populate('destination', 'name city region')
      .sort('-createdAt')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();

    const total = await Booking.countDocuments(query);

    res.json({
      success: true,
      data: bookings,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit),
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Erreur récupération réservations:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des réservations',
      error: error.message
    });
  }
};

/**
 * @desc    Mettre à jour le statut d'une réservation
 * @route   PATCH /api/admin/bookings/:id/status
 * @access  Private/Admin
 */
exports.updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const booking = await Booking.findById(req.params.id)
      .populate('user', 'name email')
      .populate('destination', 'name');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Réservation non trouvée'
      });
    }

    booking.status = status;
    await booking.save();

    res.json({
      success: true,
      message: 'Statut de la réservation mis à jour avec succès',
      data: booking
    });
  } catch (error) {
    console.error('Erreur mise à jour réservation:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour de la réservation',
      error: error.message
    });
  }
};

/**
 * @desc    Obtenir tous les utilisateurs (Admin)
 * @route   GET /api/admin/users
 * @access  Private/Admin
 */
exports.getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, role, isActive, search } = req.query;

    const query = {};
    if (role) query.role = role;
    if (isActive !== undefined) query.isActive = isActive === 'true';
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(query)
      .select('-password')
      .sort('-createdAt')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();

    const total = await User.countDocuments(query);

    res.json({
      success: true,
      data: users,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit),
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Erreur récupération utilisateurs:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des utilisateurs',
      error: error.message
    });
  }
};

/**
 * @desc    Mettre à jour le rôle d'un utilisateur
 * @route   PATCH /api/admin/users/:id/role
 * @access  Private/Admin
 */
exports.updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;

    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Rôle invalide. Utilisez "user" ou "admin"'
      });
    }

    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé'
      });
    }

    // Empêcher un admin de se retirer le rôle admin
    if (user._id.toString() === req.user._id.toString() && role === 'user') {
      return res.status(400).json({
        success: false,
        message: 'Vous ne pouvez pas retirer votre propre rôle admin'
      });
    }

    user.role = role;
    await user.save();

    res.json({
      success: true,
      message: 'Rôle mis à jour avec succès',
      data: user
    });
  } catch (error) {
    console.error('Erreur mise à jour rôle:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour du rôle',
      error: error.message
    });
  }
};

/**
 * @desc    Activer/Désactiver un utilisateur
 * @route   PATCH /api/admin/users/:id/active
 * @access  Private/Admin
 */
exports.toggleUserActive = async (req, res) => {
  try {
    const { isActive } = req.body;

    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé'
      });
    }

    // Empêcher un admin de se désactiver lui-même
    if (user._id.toString() === req.user._id.toString() && isActive === false) {
      return res.status(400).json({
        success: false,
        message: 'Vous ne pouvez pas désactiver votre propre compte'
      });
    }

    user.isActive = isActive;
    await user.save();

    res.json({
      success: true,
      message: `Utilisateur ${isActive ? 'activé' : 'désactivé'} avec succès`,
      data: user
    });
  } catch (error) {
    console.error('Erreur activation/désactivation:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la modification du statut',
      error: error.message
    });
  }
};
