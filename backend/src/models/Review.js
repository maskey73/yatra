const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  reviewer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  reviewee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  booking: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking'
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  categoryRatings: {
    professionalism: { type: Number, min: 1, max: 5 },
    communication: { type: Number, min: 1, max: 5 },
    knowledge: { type: Number, min: 1, max: 5 },
    value: { type: Number, min: 1, max: 5 }
  },
  comment: {
    type: String,
    required: true
  },
  photos: [String],
  helpful: {
    type: Number,
    default: 0
  },
  response: {
    text: String,
    createdAt: Date
  },
  verified: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// One review per booking
reviewSchema.index({ reviewer: 1, booking: 1 }, { unique: true });
reviewSchema.index({ reviewee: 1, rating: -1 });

module.exports = mongoose.model('Review', reviewSchema);
