const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  // Référence utilisateur
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'L\'utilisateur est requis']
  },
  
  // Référence de réservation unique
  bookingRef: {
    type: String,
    unique: true, // Mongoose crée automatiquement un index pour unique
    required: [true, 'La référence de réservation est requise']
  },
  
  // Informations du voyage
  trip: {
    startDate: {
      type: Date,
      required: [true, 'La date de départ est requise']
    },
    endDate: {
      type: Date,
      required: [true, 'La date de retour est requise']
    },
    departureCity: String,
    adults: {
      type: Number,
      default: 1,
      min: 1
    },
    children: {
      type: Number,
      default: 0,
      min: 0
    }
  },
  
  // Destination
  destination: {
    id: Number,
    name: {
      type: String,
      required: [true, 'Le nom de la destination est requis']
    },
    region: String,
    dest_id: String // Pour intégration Booking.com
  },
  
  // Transport
  transport: {
    type: {
      type: String,
      enum: ['flight', 'train', 'bus', 'car', 'ferry'],
      required: true
    },
    company: String,
    route: String,
    departureDate: Date,
    returnDate: Date,
    price: Number,
    currency: {
      type: String,
      default: 'DZD'
    },
    passengers: Number,
    // Pour vols (Amadeus)
    flightNumber: String,
    iataFrom: String,
    iataTo: String,
    // Données brutes API
    rawData: mongoose.Schema.Types.Mixed
  },
  
  // Hébergement
  hotel: {
    id: String,
    name: {
      type: String,
      required: [true, 'Le nom de l\'hôtel est requis']
    },
    star: Number,
    address: String,
    checkIn: Date,
    checkOut: Date,
    nights: Number,
    roomType: String,
    totalPrice: Number,
    currency: {
      type: String,
      default: 'DZD'
    },
    // Données brutes API
    rawData: mongoose.Schema.Types.Mixed
  },
  
  // Activités
  activities: [{
    id: Number,
    name: String,
    description: String,
    price: Number,
    currency: {
      type: String,
      default: 'DZD'
    },
    duration: String,
    date: Date
  }],
  
  // Coûts
  costs: {
    transport: {
      type: Number,
      default: 0
    },
    hotel: {
      type: Number,
      default: 0
    },
    activities: {
      type: Number,
      default: 0
    },
    subtotal: {
      type: Number,
      default: 0
    },
    taxes: {
      type: Number,
      default: 0
    },
    total: {
      type: Number,
      required: [true, 'Le montant total est requis']
    },
    currency: {
      type: String,
      default: 'DZD'
    }
  },
  
  // Paiement
  payment: {
    method: {
      type: String,
      enum: ['hand_delivery', 'redirect_booking', 'redirect_airalgerie', 'ccp', 'cib', 'edahabia'],
      required: true
    },
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed', 'cancelled'],
      default: 'pending'
    },
    paidAt: Date,
    transactionId: String
  },
  
  // Statut de la réservation
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'completed'],
    default: 'confirmed'
  },
  
  // Notes
  notes: String,
  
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

// Index pour optimiser les recherches
// Note: bookingRef a déjà un index via unique: true
bookingSchema.index({ user: 1, createdAt: -1 });
bookingSchema.index({ status: 1 });
bookingSchema.index({ 'trip.startDate': 1 });

// Méthode pour générer une référence unique
bookingSchema.statics.generateBookingRef = function() {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `NMD-${timestamp}-${random}`;
};

// Virtual pour vérifier si le voyage est à venir
bookingSchema.virtual('isUpcoming').get(function() {
  return this.trip.startDate > new Date();
});

// Virtual pour vérifier si le voyage est passé
bookingSchema.virtual('isPast').get(function() {
  return this.trip.endDate < new Date();
});

const Booking = mongoose.model('Booking', bookingSchema);

module.exports = Booking;
