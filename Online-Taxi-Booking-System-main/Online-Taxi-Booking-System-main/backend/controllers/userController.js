const User = require('../models/User');
const Driver = require('../models/Driver');
const Ride = require('../models/Ride');
const bcrypt = require('bcryptjs');

// GET /api/user/profile
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    let driverInfo = null;
    if (user.role === 'driver') {
      driverInfo = await Driver.findOne({ user: user._id });
    }
    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        role: user.role,
        createdAt: user.createdAt,
        ...(driverInfo && {
          vehicle: driverInfo.vehicle,
          license: driverInfo.license,
          rating: driverInfo.rating,
          totalTrips: driverInfo.totalTrips,
          totalEarnings: driverInfo.totalEarnings
        })
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/user/profile
const updateProfile = async (req, res) => {
  try {
    const { name, phone, address, vehicle, license } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, phone, address },
      { new: true, runValidators: true }
    );

    if (user.role === 'driver' && (vehicle || license)) {
      await Driver.findOneAndUpdate(
        { user: user._id },
        { ...(vehicle && { vehicle }), ...(license && { license }) },
        { new: true }
      );
    }

    res.json({ message: 'Profile updated', user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/user/password
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user._id).select('+password');
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }

    user.password = newPassword;
    await user.save();

    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/user/stats  (customer stats)
const getCustomerStats = async (req, res) => {
  try {
    const rides = await Ride.find({ customer: req.user._id });
    const completed = rides.filter(r => r.status === 'completed');
    const totalSpent = completed.reduce((sum, r) => sum + r.fare, 0);

    res.json({
      totalRides: rides.length,
      completedRides: completed.length,
      ongoingRides: rides.filter(r => r.status === 'ongoing').length,
      cancelledRides: rides.filter(r => r.status === 'cancelled').length,
      totalSpent: parseFloat(totalSpent.toFixed(2))
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getProfile, updateProfile, changePassword, getCustomerStats };
