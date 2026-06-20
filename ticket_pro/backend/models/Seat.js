const mongoose = require('mongoose');

const seatSchema = new mongoose.Schema({
  trainId: { type: mongoose.Schema.Types.ObjectId, ref: 'Train', required: true },
  seatNumber: { type: String, required: true },
  seatType: { type: String, enum: ['business', 'firstClass', 'secondClass', 'standing'], required: true },
  row: { type: Number },
  column: { type: String },
  status: { type: String, enum: ['available', 'reserved', 'sold', 'locked'], default: 'available' },
  lockedUntil: { type: Date },
  createdAt: { type: Date, default: Date.now }
});

seatSchema.index({ trainId: 1, seatNumber: 1 }, { unique: true });

module.exports = mongoose.model('Seat', seatSchema);