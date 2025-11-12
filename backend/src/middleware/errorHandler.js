/**
 * Middleware de gestion centralisée des erreurs
 */

/**
 * Classe d'erreur personnalisée
 */
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Gestionnaire d'erreurs global
 */
const errorHandler = (err, req, res, _next) => {
  err.statusCode = err.statusCode || 500;
  err.message = err.message || 'Erreur serveur interne';
  
  // Log de l'erreur (en développement)
  if (process.env.NODE_ENV === 'development') {
    console.error('❌ Erreur:', err);
  }
  
  // Erreurs spécifiques
  let error = { ...err };
  error.message = err.message;
  
  // Erreur MongoDB - ID invalide
  if (err.name === 'CastError') {
    const message = 'Ressource non trouvée. ID invalide.';
    error = new AppError(message, 404);
  }
  
  // Erreur MongoDB - Duplication (champ unique)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    const message = `Ce ${field} existe déjà. Veuillez en choisir un autre.`;
    error = new AppError(message, 400);
  }
  
  // Erreur MongoDB - Validation
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(e => e.message);
    const message = `Validation échouée: ${messages.join(', ')}`;
    error = new AppError(message, 400);
  }
  
  // Erreur JWT - Token invalide
  if (err.name === 'JsonWebTokenError') {
    const message = 'Token invalide. Veuillez vous reconnecter.';
    error = new AppError(message, 401);
  }
  
  // Erreur JWT - Token expiré
  if (err.name === 'TokenExpiredError') {
    const message = 'Token expiré. Veuillez vous reconnecter.';
    error = new AppError(message, 401);
  }
  
  // Réponse
  res.status(error.statusCode).json({
    success: false,
    message: error.message,
    ...(process.env.NODE_ENV === 'development' && {
      error: err,
      stack: err.stack
    })
  });
};

/**
 * Handler pour les routes non trouvées (404)
 */
const notFound = (req, res, next) => {
  const error = new AppError(`Route non trouvée: ${req.originalUrl}`, 404);
  next(error);
};

/**
 * Wrapper async pour éviter try/catch dans chaque contrôleur
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = {
  AppError,
  errorHandler,
  notFound,
  asyncHandler
};
