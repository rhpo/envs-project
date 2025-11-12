const { Destination } = require('../models');
const { asyncHandler, AppError } = require('../middleware/errorHandler');

/**
 * @desc    Récupérer toutes les destinations
 * @route   GET /api/destinations
 * @access  Public
 */
const getAllDestinations = asyncHandler(async (req, res, _next) => {
  // Paramètres de filtrage et pagination
  const { region, search, sort, page = 1, limit = 20 } = req.query;
  
  // Construction de la requête
  const query = { isActive: true };
  
  // Filtre par région
  if (region) {
    query.region = region;
  }
  
  // Recherche textuelle
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { wilaya: { $regex: search, $options: 'i' } }
    ];
  }
  
  // Options de tri
  let sortOptions = {};
  if (sort === 'name') {
    sortOptions = { name: 1 };
  } else if (sort === 'popularity') {
    sortOptions = { popularity: -1 };
  } else if (sort === 'rating') {
    sortOptions = { averageRating: -1 };
  } else {
    sortOptions = { createdAt: -1 };
  }
  
  // Pagination
  const skip = (page - 1) * limit;
  
  // Exécution de la requête
  const destinations = await Destination.find(query)
    .sort(sortOptions)
    .skip(skip)
    .limit(parseInt(limit));
  
  // Compter le total pour la pagination
  const total = await Destination.countDocuments(query);
  
  res.status(200).json({
    success: true,
    count: destinations.length,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / limit),
    data: {
      destinations
    }
  });
});

/**
 * @desc    Récupérer une destination par ID
 * @route   GET /api/destinations/:id
 * @access  Public
 */
const getDestinationById = asyncHandler(async (req, res, next) => {
  const destination = await Destination.findById(req.params.id)
    .populate('hotels')
    .populate('activities');
  
  if (!destination) {
    return next(new AppError('Destination non trouvée', 404));
  }
  
  // Incrémenter le compteur de visites
  destination.visitCount += 1;
  await destination.save({ validateBeforeSave: false });
  
  res.status(200).json({
    success: true,
    data: {
      destination
    }
  });
});

/**
 * @desc    Récupérer une destination par slug
 * @route   GET /api/destinations/slug/:slug
 * @access  Public
 */
const getDestinationBySlug = asyncHandler(async (req, res, next) => {
  const destination = await Destination.findOne({ slug: req.params.slug })
    .populate('hotels')
    .populate('activities');
  
  if (!destination) {
    return next(new AppError('Destination non trouvée', 404));
  }
  
  // Incrémenter le compteur de visites
  destination.visitCount += 1;
  await destination.save({ validateBeforeSave: false });
  
  res.status(200).json({
    success: true,
    data: {
      destination
    }
  });
});

/**
 * @desc    Récupérer les destinations par région
 * @route   GET /api/destinations/region/:region
 * @access  Public
 */
const getDestinationsByRegion = asyncHandler(async (req, res, _next) => {
  const destinations = await Destination.find({
    region: req.params.region,
    isActive: true
  }).sort({ popularity: -1 });
  
  res.status(200).json({
    success: true,
    count: destinations.length,
    data: {
      destinations
    }
  });
});

/**
 * @desc    Récupérer les destinations populaires
 * @route   GET /api/destinations/featured/popular
 * @access  Public
 */
const getPopularDestinations = asyncHandler(async (req, res, _next) => {
  const limit = parseInt(req.query.limit) || 6;
  
  const destinations = await Destination.find({ isActive: true })
    .sort({ popularity: -1, averageRating: -1 })
    .limit(limit);
  
  res.status(200).json({
    success: true,
    count: destinations.length,
    data: {
      destinations
    }
  });
});

/**
 * @desc    Créer une nouvelle destination (Admin)
 * @route   POST /api/destinations
 * @access  Private/Admin
 */
const createDestination = asyncHandler(async (req, res, _next) => {
  const destination = await Destination.create(req.body);
  
  res.status(201).json({
    success: true,
    message: 'Destination créée avec succès',
    data: {
      destination
    }
  });
});

/**
 * @desc    Mettre à jour une destination (Admin)
 * @route   PUT /api/destinations/:id
 * @access  Private/Admin
 */
const updateDestination = asyncHandler(async (req, res, _next) => {
  const destination = await Destination.findByIdAndUpdate(
    req.params.id,
    req.body,
    {
      new: true,
      runValidators: true
    }
  );
  
  if (!destination) {
    return _next(new AppError('Destination non trouvée', 404));
  }
  
  res.status(200).json({
    success: true,
    message: 'Destination mise à jour avec succès',
    data: {
      destination
    }
  });
});

/**
 * @desc    Supprimer une destination (Admin)
 * @route   DELETE /api/destinations/:id
 * @access  Private/Admin
 */
const deleteDestination = asyncHandler(async (req, res, _next) => {
  const destination = await Destination.findById(req.params.id);
  
  if (!destination) {
    return _next(new AppError('Destination non trouvée', 404));
  }
  
  // Soft delete - désactiver plutôt que supprimer
  destination.isActive = false;
  await destination.save();
  
  res.status(200).json({
    success: true,
    message: 'Destination supprimée avec succès'
  });
});

module.exports = {
  getAllDestinations,
  getDestinationById,
  getDestinationBySlug,
  getDestinationsByRegion,
  getPopularDestinations,
  createDestination,
  updateDestination,
  deleteDestination
};
