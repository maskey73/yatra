const User = require('../models/User');

// @desc    Get all guides
// @route   GET /api/guides
// @access  Public
exports.getGuides = async (req, res) => {
  try {
    const {
      specialization,
      language,
      minPrice,
      maxPrice,
      available,
      minRating,
      search,
      sort = '-rating',
      page = '1',
      limit = '20'
    } = req.query;

    // Build query
    // Public guide directory should only expose active, bookable guides
    let query = {
      role: 'guide',
      verified: true,
      suspended: false
    };

    if (specialization) query.specializations = { $in: [specialization] };
    if (language) query['languages.code'] = language;
    if (minPrice || maxPrice) {
      query.pricePerDay = {};
      if (minPrice) query.pricePerDay.$gte = Number(minPrice);
      if (maxPrice) query.pricePerDay.$lte = Number(maxPrice);
    }
    if (available !== undefined) query.available = available === 'true';
    if (minRating) query.rating = { $gte: Number(minRating) };
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { bio: { $regex: search, $options: 'i' } }
      ];
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    const [guides, total] = await Promise.all([
      User.find(query)
        .select('-password')
        .sort(sort)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      User.countDocuments(query)
    ]);

    res.status(200).json({
      success: true,
      count: guides.length,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      data: guides
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get single guide
// @route   GET /api/guides/:id
// @access  Public
exports.getGuide = async (req, res) => {
  try {
    const guide = await User.findOne({
      _id: req.params.id,
      role: 'guide',
      verified: true,
      suspended: false
    })
      .select('-password');

    if (!guide) {
      return res.status(404).json({
        success: false,
        message: 'Guide not found'
      });
    }

    res.status(200).json({
      success: true,
      data: guide
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Update guide availability
// @route   PUT /api/guides/me/availability
// @access  Private (Guide)
exports.updateAvailability = async (req, res) => {
  try {
    const { available } = req.body;

    const guide = await User.findByIdAndUpdate(
      req.user.id,
      { available },
      { new: true }
    ).select('-password');

    res.status(200).json({
      success: true,
      message: 'Availability updated successfully',
      data: guide
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};
