const mongoose = require('mongoose');

const negotiationEntrySchema = new mongoose.Schema({
  price: { type: Number, required: true },
  by: { type: String, enum: ['tourist', 'guide'], required: true },
  message: String,
  at: { type: Date, default: Date.now }
}, { _id: false });

const bookingSchema = new mongoose.Schema({
  tourist: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  guide: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  destinations: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Destination'
  }],
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  numberOfDays: {
    type: Number,
    required: true
  },
  packageType: {
    type: String,
    enum: ['Half Day Tour', 'Full Day Adventure', 'Multi-Day Expedition'],
    required: true
  },
  addOns: [String],
  groupSize: {
    type: Number,
    required: true,
    min: 1
  },
  specialRequirements: String,

  // Price negotiation (InDrive style)
  offeredPrice: {
    type: Number,
    required: true
  },
  counterPrice: Number,
  agreedPrice: Number,
  totalPrice: {
    type: Number,
    required: true
  },
  negotiationHistory: [negotiationEntrySchema],

  status: {
    type: String,
    enum: ['pending', 'negotiating', 'confirmed', 'declined', 'completed', 'cancelled', 'expired'],
    default: 'pending'
  },

  // Expiry for pending/negotiating bookings
  expiresAt: Date,

  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'refunded'],
    default: 'pending'
  },
  paymentMethod: {
    type: String,
    enum: ['khalti', 'esewa', 'cash'],
  },
  paymentTransactionId: String,
  paymentPidx: String,
  paymentDate: Date,
  paymentDetails: {
    type: mongoose.Schema.Types.Mixed
  },
  invoiceSent: {
    type: Boolean,
    default: false
  },
  respondedAt: Date,
  completedAt: Date,
  cancellationReason: String,
  // Review from tourist
  review: {
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    comment: String,
    createdAt: Date
  }
}, {
  timestamps: true
});

// Indexes for faster queries
bookingSchema.index({ tourist: 1, status: 1 });
bookingSchema.index({ guide: 1, status: 1 });
bookingSchema.index({ startDate: 1, endDate: 1 });
bookingSchema.index({ expiresAt: 1, status: 1 });
bookingSchema.index({ paymentPidx: 1 });

const Booking = mongoose.model('Booking', bookingSchema);

// Auto-expire stale bookings (called before key queries, avoids pre-find recursion)
Booking.expireStaleBookings = async function() {
  try {
    const result = await this.updateMany(
      {
        status: { $in: ['pending', 'negotiating'] },
        expiresAt: { $exists: true, $lte: new Date() }
      },
      { $set: { status: 'expired' }, $unset: { expiresAt: 1 } }
    );
    if (result.modifiedCount > 0) {
      console.log(`⏰ Auto-expired ${result.modifiedCount} stale bookings`);
    }
  } catch (err) {
    console.error('Auto-expire bookings error:', err.message);
  }
};

module.exports = Booking;
