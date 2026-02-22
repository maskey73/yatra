const Booking = require('../models/Booking');
const User = require('../models/User');
const { createAndEmit } = require('../utils/notificationService');

const BOOKING_EXPIRY_MINUTES = 30;

// @desc    Create booking request (InDrive style - tourist proposes price)
// @route   POST /api/bookings
// @access  Private (Tourist)
exports.createBooking = async (req, res) => {
  try {
    const {
      guideId,
      destinations,
      startDate,
      endDate,
      packageType,
      addOns,
      groupSize,
      specialRequirements,
      offeredPrice,
      message
    } = req.body;

    // Calculate number of days
    const start = new Date(startDate);
    const end = new Date(endDate);
    const numberOfDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;

    // Validate guide exists
    const guide = await User.findById(guideId);
    if (!guide || guide.role !== 'guide') {
      return res.status(404).json({
        success: false,
        message: 'Guide not found'
      });
    }

    if (!offeredPrice || offeredPrice <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid offer price'
      });
    }

    // Set expiry time (30 minutes from now)
    const expiresAt = new Date(Date.now() + BOOKING_EXPIRY_MINUTES * 60 * 1000);

    // Create booking with negotiation
    const booking = await Booking.create({
      tourist: req.user.id,
      guide: guideId,
      destinations,
      startDate,
      endDate,
      numberOfDays,
      packageType,
      addOns: addOns || [],
      groupSize,
      specialRequirements,
      offeredPrice,
      totalPrice: offeredPrice,
      expiresAt,
      negotiationHistory: [{
        price: offeredPrice,
        by: 'tourist',
        message: message || `I'd like to offer Rs. ${offeredPrice.toLocaleString()} for ${numberOfDays} days`,
        at: new Date()
      }]
    });

    // Populate guide and tourist details
    await booking.populate('guide', 'name email avatar pricePerDay');
    await booking.populate('tourist', 'name email avatar country');

    // Notify guide of new booking request
    await createAndEmit(
      guideId,
      'booking_request',
      'New Booking Request!',
      `${req.user.name} wants to hire you for ${numberOfDays} days at Rs. ${offeredPrice.toLocaleString()}`,
      { bookingId: booking._id, offeredPrice, guideRate: guide.pricePerDay * numberOfDays }
    );

    res.status(201).json({
      success: true,
      message: 'Booking request sent! Waiting for guide response.',
      data: booking
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Counter offer (Guide proposes different price)
// @route   PUT /api/bookings/:id/counter-offer
// @access  Private (Guide)
exports.counterOffer = async (req, res) => {
  try {
    const { price, message } = req.body;
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.guide.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    if (!['pending', 'negotiating'].includes(booking.status)) {
      return res.status(400).json({ success: false, message: 'Cannot negotiate on this booking' });
    }

    if (!price || price <= 0) {
      return res.status(400).json({ success: false, message: 'Please provide a valid counter price' });
    }

    booking.status = 'negotiating';
    booking.counterPrice = price;
    booking.negotiationHistory.push({
      price,
      by: 'guide',
      message: message || `I'd like to counter with Rs. ${price.toLocaleString()}`,
      at: new Date()
    });
    // Extend expiry on counter-offer
    booking.expiresAt = new Date(Date.now() + BOOKING_EXPIRY_MINUTES * 60 * 1000);
    await booking.save();

    await booking.populate('guide', 'name email avatar');
    await booking.populate('tourist', 'name email avatar country');

    // Notify tourist
    try {
      await createAndEmit(
        booking.tourist._id.toString(),
        'booking_counter',
        'Counter Offer Received!',
        `${req.user.name} has counter-offered Rs. ${price.toLocaleString()}`,
        { bookingId: booking._id, counterPrice: price }
      );
    } catch (notifErr) {
      console.error('Notification error (counter offer):', notifErr.message);
    }

    res.status(200).json({
      success: true,
      message: 'Counter offer sent',
      data: booking
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

// @desc    Tourist revises offer during negotiation
// @route   PUT /api/bookings/:id/revise-offer
// @access  Private (Tourist)
exports.reviseOffer = async (req, res) => {
  try {
    const { price, message } = req.body;
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.tourist.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    if (!['pending', 'negotiating'].includes(booking.status)) {
      return res.status(400).json({ success: false, message: 'Cannot negotiate on this booking' });
    }

    booking.offeredPrice = price;
    booking.negotiationHistory.push({
      price,
      by: 'tourist',
      message: message || `Revised offer: Rs. ${price.toLocaleString()}`,
      at: new Date()
    });
    booking.expiresAt = new Date(Date.now() + BOOKING_EXPIRY_MINUTES * 60 * 1000);
    await booking.save();

    await booking.populate('guide', 'name email avatar');
    await booking.populate('tourist', 'name email avatar country');

    // Notify guide
    try {
      await createAndEmit(
        booking.guide._id.toString(),
        'booking_revised',
        'Revised Offer!',
        `${req.user.name} revised their offer to Rs. ${price.toLocaleString()}`,
        { bookingId: booking._id, offeredPrice: price }
      );
    } catch (notifErr) {
      console.error('Notification error (revised offer):', notifErr.message);
    }

    res.status(200).json({
      success: true,
      message: 'Offer revised',
      data: booking
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

// @desc    Accept current price (either party)
// @route   PUT /api/bookings/:id/accept-price
// @access  Private (Tourist or Guide)
exports.acceptPrice = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    const isGuide = booking.guide.toString() === req.user.id;
    const isTourist = booking.tourist.toString() === req.user.id;

    if (!isGuide && !isTourist) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    if (!['pending', 'negotiating'].includes(booking.status)) {
      return res.status(400).json({ success: false, message: 'Cannot accept this booking' });
    }

    // Determine agreed price (last offered/counter price)
    const lastEntry = booking.negotiationHistory[booking.negotiationHistory.length - 1];
    const agreedPrice = lastEntry ? lastEntry.price : booking.offeredPrice;

    booking.agreedPrice = agreedPrice;
    booking.totalPrice = agreedPrice;
    booking.status = 'confirmed';
    booking.respondedAt = Date.now();
    booking.expiresAt = undefined;
    await booking.save();

    await booking.populate('guide', 'name email avatar');
    await booking.populate('tourist', 'name email avatar country');

    // Notify the other party
    const targetId = isGuide ? booking.tourist._id.toString() : booking.guide._id.toString();
    await createAndEmit(
      targetId,
      'booking_accepted',
      'Price Accepted!',
      `Booking confirmed at Rs. ${agreedPrice.toLocaleString()}. Proceed with payment.`,
      { bookingId: booking._id, agreedPrice }
    );

    res.status(200).json({
      success: true,
      message: `Booking confirmed at Rs. ${agreedPrice.toLocaleString()}`,
      data: booking
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

// @desc    Get my bookings (Tourist)
// @route   GET /api/bookings/my-bookings
// @access  Private (Tourist)
exports.getMyBookings = async (req, res) => {
  try {
    await Booking.expireStaleBookings();
    const bookings = await Booking.find({ tourist: req.user.id })
      .populate('guide', 'name email avatar rating pricePerDay')
      .populate('destinations', 'name images location')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get booking requests (Guide)
// @route   GET /api/bookings/my-requests
// @access  Private (Guide)
exports.getMyRequests = async (req, res) => {
  try {
    await Booking.expireStaleBookings();
    const bookings = await Booking.find({ guide: req.user.id })
      .populate('tourist', 'name email avatar country')
      .populate('destinations', 'name images location')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get single booking
// @route   GET /api/bookings/:id
// @access  Private
exports.getBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('guide', 'name email avatar rating pricePerDay')
      .populate('tourist', 'name email avatar country')
      .populate('destinations', 'name images location');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check authorization
    if (
      booking.tourist._id.toString() !== req.user.id &&
      booking.guide._id.toString() !== req.user.id &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this booking'
      });
    }

    res.status(200).json({
      success: true,
      data: booking
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Accept booking (Guide) - direct accept without counter
// @route   PUT /api/bookings/:id/accept
// @access  Private (Guide)
exports.acceptBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.guide.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    if (!['pending', 'negotiating'].includes(booking.status)) {
      return res.status(400).json({ success: false, message: 'Booking already responded to' });
    }

    booking.status = 'confirmed';
    booking.agreedPrice = booking.offeredPrice;
    booking.totalPrice = booking.offeredPrice;
    booking.respondedAt = Date.now();
    booking.expiresAt = undefined;
    await booking.save();

    await createAndEmit(
      booking.tourist.toString(),
      'booking_accepted',
      'Booking Confirmed!',
      `${req.user.name} accepted your offer of Rs. ${booking.offeredPrice.toLocaleString()}`,
      { bookingId: booking._id, agreedPrice: booking.offeredPrice }
    );

    res.status(200).json({
      success: true,
      message: 'Booking accepted successfully',
      data: booking
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

// @desc    Decline booking (Guide)
// @route   PUT /api/bookings/:id/decline
// @access  Private (Guide)
exports.declineBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.guide.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    if (!['pending', 'negotiating'].includes(booking.status)) {
      return res.status(400).json({ success: false, message: 'Booking already responded to' });
    }

    booking.status = 'declined';
    booking.respondedAt = Date.now();
    booking.expiresAt = undefined;
    await booking.save();

    await createAndEmit(
      booking.tourist.toString(),
      'booking_declined',
      'Booking Declined',
      `${req.user.name} has declined your booking request`,
      { bookingId: booking._id }
    );

    res.status(200).json({
      success: true,
      message: 'Booking declined',
      data: booking
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

// @desc    Cancel booking (Tourist)
// @route   PUT /api/bookings/:id/cancel
// @access  Private (Tourist)
exports.cancelBooking = async (req, res) => {
  try {
    const { cancellationReason } = req.body;
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.tourist.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    booking.status = 'cancelled';
    booking.cancellationReason = cancellationReason;
    booking.expiresAt = undefined;
    await booking.save();

    res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully',
      data: booking
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

// @desc    Complete booking
// @route   PUT /api/bookings/:id/complete
// @access  Private (Guide)
exports.completeBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.guide.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    booking.status = 'completed';
    booking.completedAt = Date.now();
    await booking.save();

    await User.findByIdAndUpdate(req.user.id, { $inc: { totalTrips: 1 } });

    await createAndEmit(
      booking.tourist.toString(),
      'booking_completed',
      'Trip Completed',
      `Your trip with ${req.user.name} has been marked as completed. Leave a review!`,
      { bookingId: booking._id }
    );

    res.status(200).json({
      success: true,
      message: 'Booking marked as completed',
      data: booking
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

// @desc    Respond to booking (accept/reject) - for guide dashboard
// @route   PATCH /api/bookings/:id/respond
// @access  Private (Guide)
exports.respondToBooking = async (req, res) => {
  try {
    const { status } = req.body;

    if (!status || !['confirmed', 'declined'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide valid status (confirmed or declined)'
      });
    }

    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.guide.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    if (!['pending', 'negotiating'].includes(booking.status)) {
      return res.status(400).json({ success: false, message: 'Booking already responded to' });
    }

    booking.status = status;
    booking.respondedAt = Date.now();
    booking.expiresAt = undefined;
    if (status === 'confirmed') {
      booking.agreedPrice = booking.counterPrice || booking.offeredPrice;
      booking.totalPrice = booking.agreedPrice;
    }
    await booking.save();

    const notifType = status === 'confirmed' ? 'booking_accepted' : 'booking_declined';
    const notifTitle = status === 'confirmed' ? 'Booking Confirmed!' : 'Booking Declined';
    const notifMsg = status === 'confirmed'
      ? `${req.user.name} has accepted your booking. Please proceed with payment.`
      : `${req.user.name} has declined your booking request`;

    await createAndEmit(
      booking.tourist.toString(),
      notifType,
      notifTitle,
      notifMsg,
      { bookingId: booking._id }
    );

    res.status(200).json({
      success: true,
      message: `Booking ${status} successfully`,
      data: booking
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

// @desc    Get guide dashboard stats
// @route   GET /api/bookings/guide/stats
// @access  Private (Guide)
exports.getGuideStats = async (req, res) => {
  try {
    const totalBookings = await Booking.countDocuments({ guide: req.user.id });
    const pendingBookings = await Booking.countDocuments({ guide: req.user.id, status: { $in: ['pending', 'negotiating'] } });
    const completedBookings = await Booking.countDocuments({ guide: req.user.id, status: 'completed' });

    const earningsResult = await Booking.aggregate([
      { $match: { guide: req.user._id, status: { $in: ['completed', 'confirmed'] } } },
      { $group: { _id: null, totalEarnings: { $sum: '$totalPrice' } } }
    ]);

    const totalEarnings = earningsResult.length > 0 ? earningsResult[0].totalEarnings : 0;

    const recentBookings = await Booking.find({ guide: req.user.id })
      .populate('tourist', 'name email')
      .populate('destinations', 'name')
      .sort('-createdAt')
      .limit(5);

    res.status(200).json({
      success: true,
      data: {
        totalBookings,
        pendingBookings,
        completedBookings,
        totalEarnings,
        recentBookings
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

// @desc    Add review to booking
// @route   POST /api/bookings/:id/review
// @access  Private (Tourist)
exports.addBookingReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: 'Please provide valid rating (1-5)' });
    }

    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.tourist.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    if (booking.status !== 'completed') {
      return res.status(400).json({ success: false, message: 'Can only review completed bookings' });
    }

    booking.review = { rating, comment, createdAt: Date.now() };
    await booking.save();

    // Update guide rating
    const allBookings = await Booking.find({
      guide: booking.guide,
      'review.rating': { $exists: true }
    });

    const avgRating = allBookings.reduce((sum, b) => sum + b.review.rating, 0) / allBookings.length;

    await User.findByIdAndUpdate(booking.guide, {
      rating: Math.round(avgRating * 10) / 10,
      reviewCount: allBookings.length
    });

    await createAndEmit(
      booking.guide.toString(),
      'review_received',
      'New Review Received',
      `${req.user.name} left a ${rating}-star review`,
      { bookingId: booking._id, rating }
    );

    res.status(200).json({
      success: true,
      message: 'Review added successfully',
      data: booking
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

// @desc    Get booking stats (for admin)
// @route   GET /api/bookings/stats
// @access  Private (Admin)
exports.getBookingStats = async (req, res) => {
  try {
    const total = await Booking.countDocuments();
    const pending = await Booking.countDocuments({ status: 'pending' });
    const negotiating = await Booking.countDocuments({ status: 'negotiating' });
    const confirmed = await Booking.countDocuments({ status: 'confirmed' });
    const completed = await Booking.countDocuments({ status: 'completed' });
    const cancelled = await Booking.countDocuments({ status: 'cancelled' });

    const revenueResult = await Booking.aggregate([
      { $match: { status: { $in: ['completed', 'confirmed'] } } },
      { $group: { _id: null, revenue: { $sum: '$totalPrice' } } }
    ]);

    const revenue = revenueResult.length > 0 ? revenueResult[0].revenue : 0;

    res.status(200).json({
      success: true,
      data: { total, pending, negotiating, confirmed, completed, cancelled, revenue }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

// @desc    Get all bookings (for admin)
// @route   GET /api/bookings
// @access  Private (Admin)
exports.getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('tourist', 'name email')
      .populate('guide', 'name email')
      .populate('destinations', 'name')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

// @desc    Get online guides list
// @route   GET /api/guides/online
// @access  Public
exports.getOnlineGuides = async (req, res) => {
  try {
    const onlineGuides = req.app.get('onlineGuides');
    res.status(200).json({
      success: true,
      data: Array.from(onlineGuides || [])
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};
