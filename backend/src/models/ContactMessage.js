const mongoose = require('mongoose');

const contactMessageSchema = new mongoose.Schema({
  // Informations de contact
  name: {
    type: String,
    required: [true, 'Le nom est requis'],
    trim: true,
    minlength: [2, 'Le nom doit contenir au moins 2 caractères']
  },
  email: {
    type: String,
    required: [true, 'L\'email est requis'],
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Email invalide']
  },
  phone: {
    type: String,
    trim: true,
    match: [/^(05|06|07)\d{8}$/, 'Numéro de téléphone invalide']
  },
  
  // Sujet et message
  subject: {
    type: String,
    required: [true, 'Le sujet est requis'],
    enum: ['Général', 'Réservation', 'Modification/Annulation', 'Paiement', 'Réclamation', 'Suggestion'],
    default: 'Général'
  },
  message: {
    type: String,
    required: [true, 'Le message est requis'],
    minlength: [10, 'Le message doit contenir au moins 10 caractères'],
    maxlength: [2000, 'Le message ne peut pas dépasser 2000 caractères']
  },
  
  // Statut du message
  status: {
    type: String,
    enum: ['nouveau', 'en_cours', 'résolu', 'fermé'],
    default: 'nouveau'
  },
  
  // Notes internes (pour admin)
  adminNotes: {
    type: String,
    select: false // Ne pas inclure par défaut
  },
  
  // Réponse admin
  response: {
    message: String,
    respondedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    respondedAt: Date
  },
  
  // Métadonnées
  ipAddress: String,
  userAgent: String,
  
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index pour optimiser les recherches
contactMessageSchema.index({ email: 1 });
contactMessageSchema.index({ status: 1 });
contactMessageSchema.index({ createdAt: -1 });
contactMessageSchema.index({ subject: 1 });

const ContactMessage = mongoose.model('ContactMessage', contactMessageSchema);

module.exports = ContactMessage;
