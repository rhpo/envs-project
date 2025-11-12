const express = require('express');
const router = express.Router();
const {
  getAllDestinations,
  getDestinationById,
  getDestinationBySlug,
  getDestinationsByRegion,
  getPopularDestinations,
  createDestination,
  updateDestination,
  deleteDestination
} = require('../controllers/destinationController');
const { protect, restrictTo } = require('../middleware/auth');
const { destinationValidators } = require('../middleware/validators');

// Routes publiques
router.get('/', getAllDestinations);
router.get('/featured/popular', getPopularDestinations);
router.get('/region/:region', getDestinationsByRegion);
router.get('/slug/:slug', getDestinationBySlug);
router.get('/:id', getDestinationById);

// Routes protégées (Admin seulement)
router.post('/', protect, restrictTo('admin'), destinationValidators.create, createDestination);
router.put('/:id', protect, restrictTo('admin'), destinationValidators.update, updateDestination);
router.delete('/:id', protect, restrictTo('admin'), deleteDestination);

module.exports = router;
