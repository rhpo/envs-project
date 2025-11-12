// Centralisation de l'export de tous les modèles

const User = require('./User');
const Destination = require('./Destination');
const Booking = require('./Booking');
const ContactMessage = require('./ContactMessage');
const Review = require('./Review');

module.exports = {
  User,
  Destination,
  Booking,
  ContactMessage,
  Review
};
