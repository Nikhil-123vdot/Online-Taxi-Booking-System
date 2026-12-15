const Ride = require('../models/Ride');
const Driver = require('../models/Driver');
const Pricing = require('../models/Pricing');
const User = require('../models/User');
const { sendRideBookedNotification } = require('../services/notificationService');

// Calculate fare helper
const computeFare = async (distance) => {
  let pricing = await Pricing.findOne().sort({ createdAt: -1 });
  if (!pricing) {
    pricing = { baseFare: 5, perKm: 2.5, perMinute: 0.5, minimumFare: 10, surgeMultiplier: 1 };
  }
  const fare = (pricing.baseFare + distance * pricing.perKm) * pricing.surgeMultiplier;
  return Math.max(fare, pricing.minimumFare);
};

// POST /api/rides/estimate
const estimateFare = async (req, res) => {
  try {
    const { distance } = req.body;
    if (!distance || distance <= 0) {
      return res.status(400).json({ message: 'Valid distance is required' });
    }
    const fare = await computeFare(parseFloat(distance));
    res.json({ fare: parseFloat(fare.toFixed(2)), distance });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/rides/book
const bookRide = async (req, res) => {
  try {
    const { pickup, dropoff, distance, rideType, paymentMethod } = req.body;

    if (!pickup || !dropoff || !distance) {
      return res.status(400).json({ message: 'Pickup, dropoff and distance are required' });
    }

    const fare = await computeFare(parseFloat(distance));

    const ride = await Ride.create({
      customer: req.user._id,
      pickup,
      dropoff,
      distance: parseFloat(distance),
      fare: parseFloat(fare.toFixed(2)),
      rideType: rideType || 'standard',
      paymentMethod: paymentMethod || 'cash',
      status: 'pending'
    });

    await ride.populate('customer', 'name phone email');

    // Send email + SMS notification
    const customer = ride.customer;
    sendRideBookedNotification({
      email: customer.email,
      phone: customer.phone,
      name: customer.name,
      pickup: ride.pickup,
      dropoff: ride.dropoff,
      fare: ride.fare,
      rideId: ride._id.toString().slice(-6).toUpperCase()
    }).catch(err => console.error('Notification error:', err));

    res.status(201).json({ message: 'Ride booked successfully', ride });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/rides/history  (customer's own rides)
const getRideHistory = async (req, res) => {
  try {
    const rides = await Ride.find({ customer: req.user._id })
      .populate('driver', 'name phone')
      .sort({ createdAt: -1 });
    res.json({ rides });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/rides/:id
const getRideById = async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id)
      .populate('customer', 'name phone email')
      .populate('driver', 'name phone');

    if (!ride) return res.status(404).json({ message: 'Ride not found' });

    // Only allow customer, assigned driver, or admin
    const isOwner = ride.customer._id.toString() === req.user._id.toString();
    const isDriver = ride.driver && ride.driver._id.toString() === req.user._id.toString();
    if (!isOwner && !isDriver && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json({ ride });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/rides/:id/cancel
const cancelRide = async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id);
    if (!ride) return res.status(404).json({ message: 'Ride not found' });

    if (ride.customer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (['completed', 'cancelled'].includes(ride.status)) {
      return res.status(400).json({ message: `Cannot cancel a ${ride.status} ride` });
    }

    ride.status = 'cancelled';
    ride.cancelReason = req.body.reason || 'Cancelled by customer';
    await ride.save();

    res.json({ message: 'Ride cancelled', ride });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/rides/:id/rate
const rateRide = async (req, res) => {
  try {
    const { rating, review } = req.body;
    const ride = await Ride.findById(req.params.id);

    if (!ride) return res.status(404).json({ message: 'Ride not found' });
    if (ride.customer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    if (ride.status !== 'completed') {
      return res.status(400).json({ message: 'Can only rate completed rides' });
    }

    ride.rating = rating;
    ride.review = review || '';
    await ride.save();

    // Update driver average rating
    if (ride.driver) {
      const driverProfile = await Driver.findOne({ user: ride.driver });
      if (driverProfile) {
        const allRides = await Ride.find({ driver: ride.driver, rating: { $ne: null } });
        const avg = allRides.reduce((sum, r) => sum + r.rating, 0) / allRides.length;
        driverProfile.rating = parseFloat(avg.toFixed(1));
        driverProfile.totalRatings = allRides.length;
        await driverProfile.save();
      }
    }

    res.json({ message: 'Ride rated successfully', ride });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { estimateFare, bookRide, getRideHistory, getRideById, cancelRide, rateRide };
