const { Review, Destination, Booking } = require('../models');

/**
 * @desc    Créer un nouvel avis
 * @route   POST /api/reviews
 * @access  Private
 */
exports.createReview = async (req, res) => {
  try {
    const { destination, booking, rating, title, comment, pros, cons, tripType, travelDate } = req.body;

    // Vérifier que la destination existe
    const destinationExists = await Destination.findById(destination);
    if (!destinationExists) {
      return res.status(404).json({
        success: false,
        message: 'Destination non trouvée'
      });
    }

    // Vérifier si la réservation existe et appartient à l'utilisateur
    if (booking) {
      const bookingExists = await Booking.findOne({
        _id: booking,
        user: req.user._id
      });
      if (!bookingExists) {
        return res.status(404).json({
          success: false,
          message: 'Réservation non trouvée ou non autorisée'
        });
      }
    }

    // Vérifier si l'utilisateur a déjà laissé un avis pour cette destination
    const existingReview = await Review.findOne({
      user: req.user._id,
      destination
    });

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: 'Vous avez déjà laissé un avis pour cette destination'
      });
    }

    // Créer l'avis
    const review = await Review.create({
      user: req.user._id,
      destination,
      booking: booking || null,
      rating,
      title,
      comment,
      pros,
      cons,
      tripType,
      travelDate
    });

    // Peupler les informations de l'utilisateur
    await review.populate('user', 'name email');

    // Mettre à jour les statistiques de la destination
    const stats = await Review.calcAverageRatings(destination);
    await Destination.findByIdAndUpdate(destination, {
      averageRating: stats.averageRating,
      totalReviews: stats.totalReviews
    });

    res.status(201).json({
      success: true,
      message: 'Avis créé avec succès. Il sera visible après modération.',
      data: review
    });
  } catch (error) {
    console.error('Erreur création avis:', error);
    
    // Gérer l'erreur d'unicité (avis déjà existant)
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Vous avez déjà laissé un avis pour cette destination'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création de l\'avis',
      error: error.message
    });
  }
};

/**
 * @desc    Obtenir tous les avis d'une destination
 * @route   GET /api/reviews/destination/:destinationId
 * @access  Public
 */
exports.getDestinationReviews = async (req, res) => {
  try {
    const { destinationId } = req.params;
    const { page = 1, limit = 10, sort = '-createdAt', status = 'approved' } = req.query;

    const query = {
      destination: destinationId,
      status
    };

    const reviews = await Review.find(query)
      .populate('user', 'name email')
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();

    const total = await Review.countDocuments(query);

    // Obtenir les statistiques de notation
    const stats = await Review.calcAverageRatings(destinationId);

    res.json({
      success: true,
      data: reviews,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit),
        limit: parseInt(limit)
      },
      stats
    });
  } catch (error) {
    console.error('Erreur récupération avis:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des avis',
      error: error.message
    });
  }
};

/**
 * @desc    Obtenir un avis par ID
 * @route   GET /api/reviews/:id
 * @access  Public
 */
exports.getReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id)
      .populate('user', 'name email')
      .populate('destination', 'name city region');

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Avis non trouvé'
      });
    }

    res.json({
      success: true,
      data: review
    });
  } catch (error) {
    console.error('Erreur récupération avis:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération de l\'avis',
      error: error.message
    });
  }
};

/**
 * @desc    Obtenir les avis d'un utilisateur
 * @route   GET /api/reviews/user/:userId
 * @access  Private
 */
exports.getUserReviews = async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    // Vérifier que l'utilisateur demande ses propres avis ou est admin
    if (req.user._id.toString() !== userId && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Non autorisé à voir ces avis'
      });
    }

    const reviews = await Review.find({ user: userId })
      .populate('destination', 'name city region image')
      .sort('-createdAt')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();

    const total = await Review.countDocuments({ user: userId });

    res.json({
      success: true,
      data: reviews,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit),
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Erreur récupération avis utilisateur:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des avis',
      error: error.message
    });
  }
};

/**
 * @desc    Mettre à jour un avis
 * @route   PUT /api/reviews/:id
 * @access  Private
 */
exports.updateReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Avis non trouvé'
      });
    }

    // Vérifier que l'utilisateur est le propriétaire de l'avis
    if (review.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Non autorisé à modifier cet avis'
      });
    }

    const { rating, title, comment, pros, cons, tripType, travelDate } = req.body;

    // Mettre à jour les champs
    review.rating = rating || review.rating;
    review.title = title || review.title;
    review.comment = comment || review.comment;
    review.pros = pros !== undefined ? pros : review.pros;
    review.cons = cons !== undefined ? cons : review.cons;
    review.tripType = tripType || review.tripType;
    review.travelDate = travelDate || review.travelDate;

    // Remettre en attente de modération si modifié
    if (req.user.role !== 'admin') {
      review.status = 'pending';
    }

    await review.save();
    await review.populate('user', 'name email');

    // Mettre à jour les statistiques de la destination
    const stats = await Review.calcAverageRatings(review.destination);
    await Destination.findByIdAndUpdate(review.destination, {
      averageRating: stats.averageRating,
      totalReviews: stats.totalReviews
    });

    res.json({
      success: true,
      message: 'Avis mis à jour avec succès',
      data: review
    });
  } catch (error) {
    console.error('Erreur mise à jour avis:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour de l\'avis',
      error: error.message
    });
  }
};

/**
 * @desc    Supprimer un avis
 * @route   DELETE /api/reviews/:id
 * @access  Private
 */
exports.deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Avis non trouvé'
      });
    }

    // Vérifier que l'utilisateur est le propriétaire de l'avis ou admin
    if (review.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Non autorisé à supprimer cet avis'
      });
    }

    const destinationId = review.destination;
    await review.deleteOne();

    // Mettre à jour les statistiques de la destination
    const stats = await Review.calcAverageRatings(destinationId);
    await Destination.findByIdAndUpdate(destinationId, {
      averageRating: stats.averageRating,
      totalReviews: stats.totalReviews
    });

    res.json({
      success: true,
      message: 'Avis supprimé avec succès'
    });
  } catch (error) {
    console.error('Erreur suppression avis:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression de l\'avis',
      error: error.message
    });
  }
};

/**
 * @desc    Marquer un avis comme utile
 * @route   POST /api/reviews/:id/helpful
 * @access  Private
 */
exports.markHelpful = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Avis non trouvé'
      });
    }

    const success = await review.markHelpful(req.user._id);

    if (!success) {
      return res.status(400).json({
        success: false,
        message: 'Vous avez déjà marqué cet avis comme utile'
      });
    }

    res.json({
      success: true,
      message: 'Avis marqué comme utile',
      data: {
        helpfulCount: review.helpfulCount
      }
    });
  } catch (error) {
    console.error('Erreur marquage utile:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors du marquage de l\'avis',
      error: error.message
    });
  }
};

/**
 * @desc    Retirer le marquage utile d'un avis
 * @route   DELETE /api/reviews/:id/helpful
 * @access  Private
 */
exports.unmarkHelpful = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Avis non trouvé'
      });
    }

    const success = await review.unmarkHelpful(req.user._id);

    if (!success) {
      return res.status(400).json({
        success: false,
        message: 'Vous n\'avez pas marqué cet avis comme utile'
      });
    }

    res.json({
      success: true,
      message: 'Marquage utile retiré',
      data: {
        helpfulCount: review.helpfulCount
      }
    });
  } catch (error) {
    console.error('Erreur retrait marquage:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors du retrait du marquage',
      error: error.message
    });
  }
};

/**
 * @desc    Modérer un avis (Admin uniquement)
 * @route   PATCH /api/reviews/:id/moderate
 * @access  Private/Admin
 */
exports.moderateReview = async (req, res) => {
  try {
    const { status, moderationNote } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Statut invalide. Utilisez "approved" ou "rejected"'
      });
    }

    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Avis non trouvé'
      });
    }

    review.status = status;
    if (moderationNote) {
      review.moderationNote = moderationNote;
    }

    await review.save();

    // Mettre à jour les statistiques de la destination
    const stats = await Review.calcAverageRatings(review.destination);
    await Destination.findByIdAndUpdate(review.destination, {
      averageRating: stats.averageRating,
      totalReviews: stats.totalReviews
    });

    res.json({
      success: true,
      message: `Avis ${status === 'approved' ? 'approuvé' : 'rejeté'} avec succès`,
      data: review
    });
  } catch (error) {
    console.error('Erreur modération avis:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la modération de l\'avis',
      error: error.message
    });
  }
};

/**
 * @desc    Obtenir tous les avis en attente (Admin)
 * @route   GET /api/reviews/pending
 * @access  Private/Admin
 */
exports.getPendingReviews = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const reviews = await Review.find({ status: 'pending' })
      .populate('user', 'name email')
      .populate('destination', 'name city region')
      .sort('-createdAt')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();

    const total = await Review.countDocuments({ status: 'pending' });

    res.json({
      success: true,
      data: reviews,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit),
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Erreur récupération avis en attente:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des avis en attente',
      error: error.message
    });
  }
};
