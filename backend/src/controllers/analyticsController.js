const Booking = require('../models/Booking');
const User = require('../models/User');
const Destination = require('../models/Destination');

// @desc    Get platform analytics
// @route   GET /api/analytics
// @access  Private (Admin)
exports.getAnalytics = async (req, res) => {
  try {
    // Monthly bookings trend (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const bookingsTrend = await Booking.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          bookings: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const bookingsData = bookingsTrend.map(item => ({
      month: monthNames[item._id.month - 1],
      bookings: item.bookings
    }));

    // Monthly revenue trend (last 6 months)
    const revenueTrend = await Booking.aggregate([
      {
        $match: {
          createdAt: { $gte: sixMonthsAgo },
          status: { $in: ['completed', 'confirmed'] }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          revenue: { $sum: '$totalPrice' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    const revenueData = revenueTrend.map(item => ({
      month: monthNames[item._id.month - 1],
      revenue: item.revenue
    }));

    // Category distribution from destinations
    let categoryData = [];
    try {
      const categories = await Destination.aggregate([
        { $group: { _id: '$category', value: { $sum: 1 } } },
        { $sort: { value: -1 } },
        { $limit: 5 }
      ]);
      categoryData = categories.map(c => ({
        name: c._id || 'Other',
        value: c.value
      }));
    } catch {
      categoryData = [{ name: 'No data', value: 1 }];
    }

    // User growth (last 6 months)
    const userGrowth = await User.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          users: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    const userGrowthData = userGrowth.map(item => ({
      month: monthNames[item._id.month - 1],
      users: item.users
    }));

    // Summary stats
    const totalBookings = await Booking.countDocuments();
    const totalUsers = await User.countDocuments();
    const totalGuides = await User.countDocuments({ role: 'guide' });
    const totalRevenue = await Booking.aggregate([
      { $match: { status: { $in: ['completed', 'confirmed'] } } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } }
    ]);

    res.status(200).json({
      success: true,
      data: {
        bookingsData,
        revenueData,
        categoryData,
        userGrowthData,
        summary: {
          totalBookings,
          totalUsers,
          totalGuides,
          totalRevenue: totalRevenue.length > 0 ? totalRevenue[0].total : 0
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};
