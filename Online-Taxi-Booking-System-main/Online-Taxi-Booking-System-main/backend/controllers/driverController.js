const Ride = require('../models/Ride');
const Driver = require('../models/Driver');

// PUT /api/driver/status
const updateStatus = async (req, res) => {
  try {
    const { isOnline } = req.body;
    const driver = await Driver.findOne({ user: req.user._id });
    if (!driver) return res.status(404).json({ message: 'Driver profile not found' });

    driver.isOnline = isOnline;
    await driver.save();

    res.json({ message: `You are now ${isOnline ? 'online' : 'offline'}`, isOnline });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/driver/requests  — pending rides not yet assigned
const getIncomingRequests = async (req, res) => {
  try {
    const driver = await Driver.findOne({ user: req.user._id });
    if (!driver) return res.status(404).json({ message: 'Driver profile not found' });
    if (!driver.isOnline) return res.json({ requests: [] });

    const requests = await Ride.find({ status: 'pending', driver: null })
      .populate('customer', 'name phone')
      .sort({ createdAt: -1 });

    res.json({ requests });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/driver/rides/:id/accept
const acceptRide = async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id);
    if (!ride) return res.status(404).json({ message: 'Ride not found' });
    if (ride.status !== 'pending') {
      return res.status(400).json({ message: 'Ride is no longer available' });
    }

    ride.driver = req.user._id;
    ride.status = 'accepted';
    await ride.save();
    await ride.populate('customer', 'name phone');

    res.json({ message: 'Ride accepted', ride });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/driver/rides/:id/reject
const rejectRide = async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id);
    if (!ride) return res.status(404).json({ message: 'Ride not found' });

    // Just return — driver doesn't own the ride, no state change needed
    res.json({ message: 'Ride rejected' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/driver/rides/:id/start
const startRide = async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id);
    if (!ride) return res.status(404).json({ message: 'Ride not found' });
    if (ride.driver.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    ride.status = 'ongoing';
    ride.startTime = new Date();
    await ride.save();

    res.json({ message: 'Ride started', ride });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/driver/rides/:id/complete
const completeRide = async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id);
    if (!ride) return res.status(404).json({ message: 'Ride not found' });
    if (ride.driver.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    ride.status = 'completed';
    ride.endTime = new Date();
    ride.paymentStatus = 'paid';
    await ride.save();

    // Update driver stats
    const driver = await Driver.findOne({ user: req.user._id });
    if (driver) {
      driver.totalTrips += 1;
      driver.totalEarnings += ride.fare;
      await driver.save();
    }

    res.json({ message: 'Ride completed', ride });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/driver/trips
const getTripHistory = async (req, res) => {
  try {
    const trips = await Ride.find({ driver: req.user._id, status: 'completed' })
      .populate('customer', 'name phone')
      .sort({ createdAt: -1 });

    const driver = await Driver.findOne({ user: req.user._id });

    res.json({
      trips,
      stats: {
        totalTrips: driver?.totalTrips || 0,
        totalEarnings: driver?.totalEarnings || 0,
        rating: driver?.rating || 0
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/driver/dashboard
const getDriverDashboard = async (req, res) => {
  try {
    const driver = await Driver.findOne({ user: req.user._id });
    if (!driver) return res.status(404).json({ message: 'Driver profile not found' });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayTrips = await Ride.find({
      driver: req.user._id,
      status: 'completed',
      createdAt: { $gte: today }
    });

    const todayEarnings = todayTrips.reduce((sum, r) => sum + r.fare, 0);

    const pendingRequests = await Ride.find({ status: 'pending', driver: null })
      .populate('customer', 'name phone')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      stats: {
        todayTrips: todayTrips.length,
        todayEarnings: parseFloat(todayEarnings.toFixed(2)),
        totalTrips: driver.totalTrips,
        totalEarnings: parseFloat(driver.totalEarnings.toFixed(2)),
        rating: driver.rating,
        isOnline: driver.isOnline
      },
      pendingRequests
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  updateStatus,
  getIncomingRequests,
  acceptRide,
  rejectRide,
  startRide,
  completeRide,
  getTripHistory,
  getDriverDashboard
};
