const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const app = express();

// ===== MIDDLEWARE DE SÉCURITÉ =====

// Helmet - Sécurise les headers HTTP
app.use(helmet());

// CORS - Autorise les requêtes du frontend
const allowedOrigins = [
  process.env.FRONTEND_URL,
  'http://localhost:3000',
  'http://localhost:5173'
].filter(Boolean);

const corsOptions = {
  origin: (origin, callback) => {
    // Autoriser les requêtes sans origin (ex. curl, Postman)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('CORS non autorisé pour cette origine: ' + origin), false);
  },
  credentials: true,
  optionsSuccessStatus: 200
};
app.use(cors(corsOptions));

// Rate limiting - Limite le nombre de requêtes
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limite à 100 requêtes par fenêtre
  message: 'Trop de requêtes depuis cette IP, veuillez réessayer plus tard.'
});
app.use('/api/', limiter);

// ===== MIDDLEWARE DE PARSING =====

// Body parser pour JSON
app.use(express.json());

// Body parser pour URL-encoded
app.use(express.urlencoded({ extended: true }));

// ===== LOGGING =====

// Morgan - Logs des requêtes HTTP (seulement en développement)
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// ===== ROUTES =====

// Route de santé (health check)
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'API RahimTravel est opérationnelle',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV
  });
});

// Route de bienvenue
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Bienvenue sur l\'API RahimTravel - Voyages en Algérie',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      auth: '/api/auth',
      destinations: '/api/destinations',
      favorites: '/api/favorites',
      bookings: '/api/bookings',
      contact: '/api/contact',
      reviews: '/api/reviews',
      admin: '/api/admin'
    }
  });
});

// Import des routes
const authRoutes = require('./routes/auth');
const destinationRoutes = require('./routes/destinations');
const favoritesRoutes = require('./routes/favorites');
const bookingsRoutes = require('./routes/bookings');
const contactRoutes = require('./routes/contact');
const reviewRoutes = require('./routes/reviews');
const adminRoutes = require('./routes/admin');

// Utilisation des routes
app.use('/api/auth', authRoutes);
app.use('/api/destinations', destinationRoutes);
app.use('/api/favorites', favoritesRoutes);
app.use('/api/bookings', bookingsRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/admin', adminRoutes);

// ===== GESTION DES ERREURS =====

// Import du middleware de gestion d'erreurs
const { notFound, errorHandler } = require('./middleware/errorHandler');

// Route 404 - Non trouvée
app.use(notFound);

// Gestionnaire d'erreurs global
app.use(errorHandler);

module.exports = app;
