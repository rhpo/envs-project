const { verifyToken } = require('../config/jwt');
const { User } = require('../models');

/**
 * Middleware pour protéger les routes (authentification requise)
 */
const protect = async (req, res, next) => {
  try {
    let token;
    
    // Vérifier si le token est dans les headers
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }
    
    // Vérifier si le token existe
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Accès non autorisé. Veuillez vous connecter.'
      });
    }
    
    // Vérifier et décoder le token
    const decoded = verifyToken(token);
    
    // Récupérer l'utilisateur depuis la base de données
    const user = await User.findById(decoded.id).select('-password');
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Utilisateur non trouvé. Token invalide.'
      });
    }
    
    // Vérifier si l'utilisateur est actif
    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Compte désactivé. Contactez le support.'
      });
    }
    
    // Attacher l'utilisateur à la requête
    req.user = user;
    next();
    
  } catch (error) {
    console.error('Erreur middleware auth:', error.message);
    
    if (error.message === 'Token invalide ou expiré') {
      return res.status(401).json({
        success: false,
        message: 'Token invalide ou expiré. Veuillez vous reconnecter.'
      });
    }
    
    res.status(401).json({
      success: false,
      message: 'Accès non autorisé.'
    });
  }
};

/**
 * Middleware pour restreindre l'accès aux administrateurs
 */
const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Vous n\'avez pas la permission d\'effectuer cette action.'
      });
    }
    next();
  };
};

/**
 * Middleware optionnel pour récupérer l'utilisateur si connecté
 * (ne bloque pas si pas de token)
 */
const optionalAuth = async (req, res, next) => {
  try {
    let token;
    
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }
    
    if (token) {
      const decoded = verifyToken(token);
      const user = await User.findById(decoded.id).select('-password');
      
      if (user && user.isActive) {
        req.user = user;
      }
    }
  } catch (error) {
    // Ne rien faire, continuer sans utilisateur
  }
  
  next();
};

module.exports = {
  protect,
  restrictTo,
  optionalAuth
};
