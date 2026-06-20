const mongoose = require('mongoose');

const trainSchema = new mongoose.Schema({
  trainNumber: { type: String, required: true, unique: true },
  trainType: { type: String, enum: ['G', 'D', 'C', 'Z', 'T', 'K'], required: true },
  departureStation: { type: String, required: true },
  arrivalStation: { type: String, required: true },
  departureTime: { type: Date, required: true },
  arrivalTime: { type: Date, required: true },
  duration: { type: Number },
  stops: [{
    station: String,
    arrivalTime: Date,
    departureTime: Date,
    stopIndex: Number
  }],
  seatCounts: {
    business: { type: Number, default: 0 },
    firstClass: { type: Number, default: 0 },
    secondClass: { type: Number, default: 0 },
    standing: { type: Number, default: 0 }
  },
  status: { type: String, enum: ['active', 'suspended', 'canceled'], default: 'active' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

trainSchema.pre('save', function(next) {
  if (this.departureTime && this.arrivalTime) {
    this.duration = Math.round((this.arrivalTime - this.departureTime) / 60000);
  }
  next();
});

module.exports = mongoose.model('Train', trainSchema);