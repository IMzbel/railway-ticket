const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  orderNo: { type: String, required: true, unique: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  trainId: { type: mongoose.Schema.Types.ObjectId, ref: 'Train', required: true },
  passengerInfo: {
    name: { type: String, required: true },
    idCard: { type: String, required: true },
    phone: { type: String, required: true }
  },
  seatType: { type: String, enum: ['business', 'firstClass', 'secondClass', 'standing'], required: true },
  seatNumber: { type: String },
  price: { type: Number, required: true },
  originalPrice: { type: Number },
  discount: { type: Number, default: 0 },
  status: { type: String, enum: ['pending', 'paid', 'completed', 'refunded', 'cancelled'], default: 'pending' },
  payTime: { type: Date },
  refundTime: { type: Date },
  refundAmount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Order', orderSchema);