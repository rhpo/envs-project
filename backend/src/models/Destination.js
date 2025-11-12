const mongoose = require('mongoose');

const destinationSchema = new mongoose.Schema({
  // Informations de base
  name: {
    type: String,
    required: [true, 'Le nom de la destination est requis'],
    trim: true,
    unique: true
  },
  slug: {
    type: String,
    unique: true, // Mongoose crée automatiquement un index pour unique
    lowercase: true
  },
  description: {
    type: String,
    required: [true, 'La description est requise'],
    minlength: [50, 'La description doit contenir au moins 50 caractères']
  },
  
  // Localisation
  region: {
    type: String,
    required: [true, 'La région est requise'],
    enum: ['Nord', 'Sud', 'Est', 'Ouest', 'Centre', 'Hauts Plateaux']
  },
  wilaya: {
    type: String,
    required: true
  },
  coordinates: {
    latitude: Number,
    longitude: Number
  },
  
  // Images
  images: {
    main: {
      type: String,
      required: true,
      default: '/images/destinations/default.jpg'
    },
    gallery: [String]
  },
  
  // Informations touristiques
  highlights: [String],
  attractions: [{
    name: String,
    description: String,
    type: {
      type: String,
      enum: ['Historique', 'Naturel', 'Culturel', 'Religieux', 'Architecture']
    }
  }],
  
  // Climat et meilleure période
  climate: {
    type: String,
    enum: ['Méditerranéen', 'Saharien', 'Semi-aride', 'Montagnard']
  },
  bestTimeToVisit: [String], // Ex: ['Mars', 'Avril', 'Mai']
  averageTemperatures: {
    spring: String,  // Ex: "15-25°C"
    summer: String,
    autumn: String,
    winter: String
  },
  
  // Conseils de voyage
  travelTips: {
    packing: [String],
    culture: [String],
    food: [String],
    transport: [String]
  },
  
  // Accessibilité et services
  accessibility: {
    difficulty: {
      type: String,
      enum: ['Facile', 'Modéré', 'Difficile']
    },
    wheelchairAccessible: Boolean
  },
  
  // Popularité et statistiques
  popularity: {
    type: Number,
    default: 0,
    min: 0
  },
  averageRating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  totalReviews: {
    type: Number,
    default: 0
  },
  visitCount: {
    type: Number,
    default: 0
  },
  
  // SEO
  seoTitle: String,
  seoDescription: String,
  seoKeywords: [String],
  
  // Statut
  isActive: {
    type: Boolean,
    default: true
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  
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
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual pour les hôtels de cette destination
destinationSchema.virtual('hotels', {
  ref: 'Hotel',
  localField: '_id',
  foreignField: 'destination'
});

// Virtual pour les activités de cette destination
destinationSchema.virtual('activities', {
  ref: 'Activity',
  localField: '_id',
  foreignField: 'destination'
});

// Middleware: Générer le slug avant la sauvegarde
destinationSchema.pre('save', function(next) {
  if (this.isModified('name')) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[éèê]/g, 'e')
      .replace(/[àâ]/g, 'a')
      .replace(/[ç]/g, 'c')
      .replace(/[^a-z0-9]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
  }
  next();
});

// Index pour optimiser les recherches
// Note: name et slug ont déjà des index via unique: true
destinationSchema.index({ name: 'text', description: 'text' });
destinationSchema.index({ region: 1 });
destinationSchema.index({ popularity: -1 });
destinationSchema.index({ averageRating: -1 });

const Destination = mongoose.model('Destination', destinationSchema);

module.exports = Destination;
