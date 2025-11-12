const jwt = require('jsonwebtoken');

/**
 * Generates a JWT token for a user.
 * @param {string} userId - ID of the user.
 * @returns {string} JWT token.
 */
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
};

/**
 * Vérifie et décode un token JWT
 * @param {string} token - Token JWT
 * @returns {object} Payload décodé
 */
const verifyToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    throw new Error('Token invalide ou expiré');
  }
};

module.exports = {
  generateToken,
  verifyToken
};
