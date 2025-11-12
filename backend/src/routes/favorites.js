const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { User, Destination } = require('../models');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const { favoriteValidators } = require('../middleware/validators');

// GET /api/favorites - Récupérer les favoris de l'utilisateur
router.get('/', protect, asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id).populate('favorites');
  
  if (!user) {
    return next(new AppError('Utilisateur non trouvé', 404));
  }

  res.json({ 
    success: true,
    data: {
      favorites: user.favorites || []
    }
  });
}));

// POST /api/favorites - Ajouter un favori
router.post('/', protect, favoriteValidators.add, asyncHandler(async (req, res, next) => {
  const { destinationId } = req.body;
  
  // Vérifier que la destination existe
  const destination = await Destination.findById(destinationId);
  if (!destination) {
    return next(new AppError('Destination non trouvée', 404));
  }

  // Ajouter aux favoris (éviter les doublons)
  const user = await User.findById(req.user.id);
  if (!user.favorites.includes(destinationId)) {
    user.favorites.push(destinationId);
    await user.save();
  }

  const updatedUser = await User.findById(req.user.id).populate('favorites');
  res.json({ 
    success: true,
    message: 'Destination ajoutée aux favoris',
    data: {
      favorites: updatedUser.favorites
    }
  });
}));

// DELETE /api/favorites/:id - Retirer un favori
router.delete('/:id', protect, favoriteValidators.remove, asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  
  const user = await User.findById(req.user.id);
  
  if (!user) {
    return next(new AppError('Utilisateur non trouvé', 404));
  }

  // Retirer des favoris
  user.favorites = user.favorites.filter(fav => fav.toString() !== id);
  await user.save();

  const updatedUser = await User.findById(req.user.id).populate('favorites');
  res.json({ 
    success: true,
    message: 'Destination retirée des favoris',
    data: {
      favorites: updatedUser.favorites
    }
  });
}));

module.exports = router;
