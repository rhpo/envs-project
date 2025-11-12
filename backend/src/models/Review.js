const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Un avis doit avoir un utilisateur']
  },
  destination: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Destination',
    required: [true, 'Un avis doit être lié à une destination']
  },
  booking: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    default: null
  },
  rating: {
    type: Number,
    required: [true, 'Une note est requise'],
    min: [1, 'La note minimale est 1'],
    max: [5, 'La note maximale est 5']
  },
  title: {
    type: String,
    required: [true, 'Un titre est requis'],
    trim: true,
    maxlength: [100, 'Le titre ne peut pas dépasser 100 caractères']
  },
  comment: {
    type: String,
    required: [true, 'Un commentaire est requis'],
    trim: true,
    minlength: [10, 'Le commentaire doit contenir au moins 10 caractères'],
    maxlength: [1000, 'Le commentaire ne peut pas dépasser 1000 caractères']
  },
  pros: {
    type: String,
    trim: true,
    maxlength: [500, 'Les points positifs ne peuvent pas dépasser 500 caractères']
  },
  cons: {
    type: String,
    trim: true,
    maxlength: [500, 'Les points négatifs ne peuvent pas dépasser 500 caractères']
  },
  tripType: {
    type: String,
    enum: ['solo', 'couple', 'family', 'friends', 'business'],
    default: 'solo'
  },
  travelDate: {
    type: Date,
    required: [true, 'La date du voyage est requise']
  },
  helpful: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  helpfulCount: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  moderationNote: {
    type: String,
    trim: true
  },
  images: [{
    type: String,
    trim: true
  }],
  isVerified: {
    type: Boolean,
    default: false // True si l'avis provient d'une réservation confirmée
  }
}, {
  timestamps: true
});

// Index pour améliorer les performances des requêtes
reviewSchema.index({ destination: 1, status: 1, createdAt: -1 });
reviewSchema.index({ user: 1 });
reviewSchema.index({ rating: 1 });

// Méthode statique pour calculer la moyenne des notes d'une destination
reviewSchema.statics.calcAverageRatings = async function(destinationId) {
  const stats = await this.aggregate([
    {
      $match: { destination: destinationId, status: 'approved' }
    },
    {
      $group: {
        _id: '$destination',
        averageRating: { $avg: '$rating' },
        totalReviews: { $sum: 1 },
        ratings: {
          $push: {
            rating: '$rating',
            count: 1
          }
        }
      }
    }
  ]);

  // Calculer la distribution des notes (1-5 étoiles)
  const ratingDistribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  if (stats.length > 0) {
    const detailedStats = await this.aggregate([
      {
        $match: { destination: destinationId, status: 'approved' }
      },
      {
        $group: {
          _id: '$rating',
          count: { $sum: 1 }
        }
      }
    ]);

    detailedStats.forEach(item => {
      ratingDistribution[item._id] = item.count;
    });
  }

  return {
    averageRating: stats.length > 0 ? Math.round(stats[0].averageRating * 10) / 10 : 0,
    totalReviews: stats.length > 0 ? stats[0].totalReviews : 0,
    ratingDistribution
  };
};

// Méthode pour marquer un avis comme utile
reviewSchema.methods.markHelpful = async function(userId) {
  if (!this.helpful.includes(userId)) {
    this.helpful.push(userId);
    this.helpfulCount += 1;
    await this.save();
    return true;
  }
  return false;
};

// Méthode pour retirer le marquage utile
reviewSchema.methods.unmarkHelpful = async function(userId) {
  const index = this.helpful.indexOf(userId);
  if (index > -1) {
    this.helpful.splice(index, 1);
    this.helpfulCount -= 1;
    await this.save();
    return true;
  }
  return false;
};

// Empêcher un utilisateur de poster plusieurs avis pour la même destination
reviewSchema.index({ user: 1, destination: 1 }, { unique: true });

// Middleware pour vérifier si l'avis provient d'une réservation
reviewSchema.pre('save', async function(next) {
  if (this.isNew && this.booking) {
    const Booking = mongoose.model('Booking');
    const booking = await Booking.findById(this.booking);
    if (booking && booking.status === 'confirmed') {
      this.isVerified = true;
    }
  }
  next();
});

const Review = mongoose.model('Review', reviewSchema);

module.exports = Review;
