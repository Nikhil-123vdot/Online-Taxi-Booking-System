const mongoose = require('mongoose');

const rideSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    driver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    pickup: {
      type: String,
      required: [true, 'Pickup location is required'],
      trim: true
    },
    dropoff: {
      type: String,
      required: [true, 'Drop-off location is required'],
      trim: true
    },
    distance: {
      type: Number,
      required: true,
      min: 0
    },
    fare: {
      type: Number,
      required: true,
      min: 0
    },
    rideType: {
      type: String,
      enum: ['standard', 'premium', 'shared'],
      default: 'standard'
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'ongoing', 'completed', 'cancelled'],
      default: 'pending'
    },
    paymentMethod: {
      type: String,
      enum: ['cash', 'card', 'wallet'],
      default: 'cash'
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid'],
      default: 'pending'
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: null
    },
    review: {
      type: String,
      default: ''
    },
    cancelReason: {
      type: String,
      default: ''
    },
    startTime: { type: Date, default: null },
    endTime:   { type: Date, default: null }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Ride', rideSchema);
