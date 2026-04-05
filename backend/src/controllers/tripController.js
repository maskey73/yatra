const Trip = require('../models/Trip');

function normalizeTripPlaces(places) {
  return places
    .filter((place) => place && place.destination)
    .map((place, index) => ({
      destination: place.destination,
      day: Number(place.day) > 0 ? Number(place.day) : 1,
      order: Number.isInteger(place.order) ? place.order : index
    }))
    .sort((a, b) => (a.day - b.day) || (a.order - b.order));
}

// @desc    Create a new trip
// @route   POST /api/trips
// @access  Private
exports.createTrip = async (req, res) => {
  try {
    const { name, places } = req.body;
    const normalizedName = String(name || '').trim();

    if (!normalizedName || !places || !Array.isArray(places) || places.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a trip name and at least one place'
      });
    }

    const normalizedPlaces = normalizeTripPlaces(places);
    if (normalizedPlaces.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide valid trip places'
      });
    }

    const trip = await Trip.create({
      user: req.user.id,
      name: normalizedName,
      places: normalizedPlaces
    });

    res.status(201).json({
      success: true,
      message: 'Trip saved successfully',
      data: trip
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Update an existing trip
// @route   PUT /api/trips/:id
// @access  Private
exports.updateTrip = async (req, res) => {
  try {
    const { name, places } = req.body;
    const normalizedName = String(name || '').trim();

    if (!normalizedName || !places || !Array.isArray(places) || places.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a trip name and at least one place'
      });
    }

    const trip = await Trip.findById(req.params.id);
    if (!trip) {
      return res.status(404).json({
        success: false,
        message: 'Trip not found'
      });
    }

    if (trip.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    const normalizedPlaces = normalizeTripPlaces(places);
    if (normalizedPlaces.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide valid trip places'
      });
    }

    trip.name = normalizedName;
    trip.places = normalizedPlaces;
    await trip.save();

    const populatedTrip = await Trip.findById(trip._id)
      .populate('places.destination', 'name images location category duration')
      .lean();

    res.status(200).json({
      success: true,
      message: 'Trip updated successfully',
      data: populatedTrip
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get my trips
// @route   GET /api/trips
// @access  Private
exports.getMyTrips = async (req, res) => {
  try {
    const trips = await Trip.find({ user: req.user.id })
      .populate('places.destination', 'name images location category duration')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: trips.length,
      data: trips
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Delete a trip
// @route   DELETE /api/trips/:id
// @access  Private
exports.deleteTrip = async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: 'Trip not found'
      });
    }

    if (trip.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    await trip.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Trip deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};
