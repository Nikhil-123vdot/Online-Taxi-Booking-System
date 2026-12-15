const User = require('../models/User');
const Driver = require('../models/Driver');
const Ride = require('../models/Ride');
const Pricing = require('../models/Pricing');

// GET /api/admin/stats
const getDashboardStats = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      totalUsers,
      totalDrivers,
      activeRides,
      todayRides,
      completedRides,
      allCompletedRides
    ] = await Promise.all([
      User.countDocuments({ role: 'customer' }),
      User.countDocuments({ role: 'driver' }),
      Ride.countDocuments({ status: { $in: ['pending', 'accepted', 'ongoing'] } }),
      Ride.countDocuments({ createdAt: { $gte: today } }),
      Ride.countDocuments({ status: 'completed' }),
      Ride.find({ status: 'completed' }, 'fare')
    ]);

    const totalRevenue = allCompletedRides.reduce((sum, r) => sum + r.fare, 0);

    res.json({
      totalUsers,
      totalDrivers,
      activeRides,
      todayRides,
      completedRides,
      totalRevenue: parseFloat(totalRevenue.toFixed(2))
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/admin/users
const getUsers = async (req, res) => {
  try {
    const users = await User.find({ role: 'customer' }).sort({ createdAt: -1 });
    res.json({ users });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/admin/drivers
const getDrivers = async (req, res) => {
  try {
    const drivers = await Driver.find()
      .populate('user', 'name email phone status')
      .sort({ createdAt: -1 });
    res.json({ drivers });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/admin/users/:id/block
const blockUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { status: 'blocked' },
      { new: true }
    );
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User blocked', user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/admin/users/:id/unblock
const unblockUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { status: 'active' },
      { new: true }
    );
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User unblocked', user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/admin/pricing
const getPricing = async (req, res) => {
  try {
    let pricing = await Pricing.findOne().sort({ createdAt: -1 });
    if (!pricing) {
      pricing = await Pricing.create({ updatedBy: req.user._id });
    }
    res.json({ pricing });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/admin/pricing
const updatePricing = async (req, res) => {
  try {
    const { baseFare, perKm, perMinute, minimumFare, cancellationFee, surgeMultiplier } = req.body;

    let pricing = await Pricing.findOne().sort({ createdAt: -1 });
    if (!pricing) {
      pricing = new Pricing({});
    }

    if (baseFare !== undefined)        pricing.baseFare = baseFare;
    if (perKm !== undefined)           pricing.perKm = perKm;
    if (perMinute !== undefined)       pricing.perMinute = perMinute;
    if (minimumFare !== undefined)     pricing.minimumFare = minimumFare;
    if (cancellationFee !== undefined) pricing.cancellationFee = cancellationFee;
    if (surgeMultiplier !== undefined) pricing.surgeMultiplier = surgeMultiplier;
    pricing.updatedBy = req.user._id;

    await pricing.save();
    res.json({ message: 'Pricing updated', pricing });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/admin/reports
const getReports = async (req, res) => {
  try {
    const { range = 'week' } = req.query;

    const now = new Date();
    let startDate = new Date();
    let groupFormat;

    if (range === 'week') {
      startDate.setDate(now.getDate() - 7);
      groupFormat = { $dayOfWeek: '$createdAt' };
    } else if (range === 'month') {
      startDate.setDate(now.getDate() - 30);
      groupFormat = { $dayOfMonth: '$createdAt' };
    } else {
      startDate.setFullYear(now.getFullYear() - 1);
      groupFormat = { $month: '$createdAt' };
    }

    const revenueData = await Ride.aggregate([
      { $match: { status: 'completed', createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: groupFormat,
          revenue: { $sum: '$fare' },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const topDrivers = await Ride.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: '$driver', trips: { $sum: 1 }, earnings: { $sum: '$fare' } } },
      { $sort: { trips: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'driverInfo'
        }
      },
      { $unwind: '$driverInfo' },
      {
        $project: {
          name: '$driverInfo.name',
          trips: 1,
          earnings: { $round: ['$earnings', 2] }
        }
      }
    ]);

    const metrics = await Ride.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          completed: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
          cancelled: { $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] } },
          avgRating: { $avg: '$rating' }
        }
      }
    ]);

    const m = metrics[0] || { total: 0, completed: 0, cancelled: 0, avgRating: 0 };
    const completionRate = m.total > 0 ? ((m.completed / m.total) * 100).toFixed(1) : 0;

    res.json({
      revenueData,
      topDrivers,
      metrics: {
        completionRate: parseFloat(completionRate),
        avgRating: parseFloat((m.avgRating || 0).toFixed(1)),
        totalRides: m.total,
        cancelledRides: m.cancelled
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/admin/rides
const getAllRides = async (req, res) => {
  try {
    const rides = await Ride.find()
      .populate('customer', 'name email')
      .populate('driver', 'name email')
      .sort({ createdAt: -1 })
      .limit(100);
    res.json({ rides });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getDashboardStats,
  getUsers,
  getDrivers,
  blockUser,
  unblockUser,
  getPricing,
  updatePricing,
  getReports,
  getAllRides
};
