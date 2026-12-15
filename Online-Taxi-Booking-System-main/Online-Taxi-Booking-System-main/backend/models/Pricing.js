const mongoose = require('mongoose');

const pricingSchema = new mongoose.Schema(
  {
    baseFare:        { type: Number, required: true, default: 5.00 },
    perKm:           { type: Number, required: true, default: 2.50 },
    perMinute:       { type: Number, required: true, default: 0.50 },
    minimumFare:     { type: Number, required: true, default: 10.00 },
    cancellationFee: { type: Number, required: true, default: 3.00 },
    surgeMultiplier: { type: Number, required: true, default: 1.0 },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Pricing', pricingSchema);
