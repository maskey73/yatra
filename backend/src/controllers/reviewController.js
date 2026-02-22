const Review = require('../models/Review');
const User = require('../models/User');
const Booking = require('../models/Booking');
const { createAndEmit } = require('../utils/notificationService');

// @desc    Create review
// @route   POST /api/reviews
// @access  Private
exports.createReview = async (req, res) => {
  try {
    const { bookingId, rating, categoryRatings, comment, photos } = req.body;

    // Verify booking exists and is completed
    const booking = await Booking.findById(bookingId);
    
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    if (booking.status !== 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Can only review completed bookings'
      });
    }

    // Check if user is part of the booking
    const isReviewer = booking.tourist.toString() === req.user.id || 
                       booking.guide.toString() === req.user.id;
    
    if (!isReviewer) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to review this booking'
      });
    }

    // Determine reviewee
    const revieweeId = booking.tourist.toString() === req.user.id
      ? booking.guide
      : booking.tourist;

    // Check if already reviewed
    const existingReview = await Review.findOne({
      reviewer: req.user.id,
      booking: bookingId
    });

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: 'You have already reviewed this booking'
      });
    }

    // Create review
    const review = await Review.create({
      reviewer: req.user.id,
      reviewee: revieweeId,
      booking: bookingId,
      rating,
      categoryRatings,
      comment,
      photos: photos || [],
      verified: true
    });

    // Update reviewee's rating
    await updateUserRating(revieweeId);

    // Notify reviewee of new review
    await createAndEmit(
      revieweeId,
      'review_received',
      'New Review Received',
      `${req.user.name} left a ${rating}-star review`,
      { bookingId, rating }
    );

    await review.populate('reviewer', 'name avatar country');
    await review.populate('reviewee', 'name avatar');

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully',
      data: review
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get reviews for a guide
// @route   GET /api/reviews/guide/:guideId
// @access  Public
exports.getGuideReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ reviewee: req.params.guideId })
      .populate('reviewer', 'name avatar country')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: reviews.length,
      data: reviews
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Mark review as helpful
// @route   PUT /api/reviews/:id/helpful
// @access  Private
exports.markHelpful = async (req, res) => {
  try {
    const review = await Review.findByIdAndUpdate(
      req.params.id,
      { $inc: { helpful: 1 } },
      { new: true }
    );

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    res.status(200).json({
      success: true,
      data: review
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Respond to review (Guide)
// @route   POST /api/reviews/:id/response
// @access  Private (Guide)
exports.respondToReview = async (req, res) => {
  try {
    const { text } = req.body;
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    // Check if reviewee is responding
    if (review.reviewee.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Only the reviewee can respond'
      });
    }

    review.response = {
      text,
      createdAt: Date.now()
    };

    await review.save();

    res.status(200).json({
      success: true,
      message: 'Response added successfully',
      data: review
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// Helper function to update user rating
async function updateUserRating(userId) {
  const reviews = await Review.find({ reviewee: userId });
  
  if (reviews.length === 0) return;

  const avgRating = reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;

  await User.findByIdAndUpdate(userId, {
    rating: avgRating.toFixed(1),
    reviewCount: reviews.length
  });
}
