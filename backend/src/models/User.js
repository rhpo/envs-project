const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  // Informations personnelles
  firstName: {
    type: String,
    required: [true, 'Le prénom est requis'],
    trim: true,
    minlength: [2, 'Le prénom doit contenir au moins 2 caractères']
  },
  lastName: {
    type: String,
    required: [true, 'Le nom est requis'],
    trim: true,
    minlength: [2, 'Le nom doit contenir au moins 2 caractères']
  },
  email: {
    type: String,
    required: [true, 'L\'email est requis'],
    unique: true, // Mongoose crée automatiquement un index pour unique
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Email invalide']
  },
  password: {
    type: String,
    required: [true, 'Le mot de passe est requis'],
    minlength: [6, 'Le mot de passe doit contenir au moins 6 caractères'],
    select: false // Ne pas inclure le mot de passe dans les requêtes par défaut
  },
  phone: {
    type: String,
    match: [/^(\+213|0)[5-7][0-9]{8}$/, 'Numéro de téléphone algérien invalide']
  },
  
  // Adresse
  address: {
    street: String,
    city: String,
    wilaya: String,
    postalCode: String
  },
  
  // Rôle et statut
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isEmailVerified: {
    type: Boolean,
    default: false
  },
  
  // Préférences
  preferences: {
    language: {
      type: String,
      enum: ['fr', 'ar', 'en'],
      default: 'fr'
    },
    newsletter: {
      type: Boolean,
      default: false
    }
  },
  
  // Favoris (destinations sauvegardées)
  favorites: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Destination'
  }],
  
  // Avatar (optionnel)
  avatar: {
    type: String,
    default: ''
  },
  
  // Réinitialisation de mot de passe
  resetPasswordToken: String,
  resetPasswordExpire: Date,
  
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  lastLogin: {
    type: Date
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual pour le nom complet
userSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Virtual pour les réservations de l'utilisateur
userSchema.virtual('bookings', {
  ref: 'Booking',
  localField: '_id',
  foreignField: 'user'
});

// Middleware: Hacher le mot de passe avant la sauvegarde
userSchema.pre('save', async function(next) {
  // Seulement si le mot de passe a été modifié
  if (!this.isModified('password')) {
    return next();
  }
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Méthode: Comparer le mot de passe
userSchema.methods.comparePassword = async function(candidatePassword) {
  try {
    return await bcrypt.compare(candidatePassword, this.password);
  } catch (error) {
    throw new Error('Erreur lors de la comparaison des mots de passe');
  }
};

// Méthode: Obtenir le profil public (sans données sensibles)
userSchema.methods.getPublicProfile = function() {
  return {
    id: this._id,
    firstName: this.firstName,
    lastName: this.lastName,
    fullName: this.fullName,
    email: this.email,
    phone: this.phone,
    avatar: this.avatar,
    role: this.role,
    createdAt: this.createdAt
  };
};

// Index pour optimiser les recherches
// Note: email a déjà un index via unique: true, pas besoin de le redéclarer
userSchema.index({ createdAt: -1 });

const User = mongoose.model('User', userSchema);

module.exports = User;
