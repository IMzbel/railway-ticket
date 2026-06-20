const mongoose = require('mongoose');

const priceSchema = new mongoose.Schema({
  trainId: { type: mongoose.Schema.Types.ObjectId, ref: 'Train', required: true },
  seatType: { type: String, enum: ['business', 'firstClass', 'secondClass', 'standing'], required: true },
  basePrice: { type: Number, required: true },
  peakPrice: { type: Number },
  offPeakPrice: { type: Number },
  startDate: { type: Date, required: true },
  endDate: { type: Date },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Price', priceSchema);