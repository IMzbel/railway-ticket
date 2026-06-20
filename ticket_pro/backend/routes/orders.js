const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Order = require('../models/Order');
const Train = require('../models/Train');
const Seat = require('../models/Seat');
const Price = require('../models/Price');

const authenticateToken = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) return res.status(401).json({ message: '未授权' });

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ message: 'Token无效' });
    req.user = user;
    next();
  });
};

router.post('/create', authenticateToken, async (req, res) => {
  try {
    const { trainId, seatType, seatNumber, passengerInfo } = req.body;
    
    const train = await Train.findById(trainId);
    if (!train) {
      return res.status(404).json({ message: '车次不存在' });
    }

    const price = await Price.findOne({ trainId, seatType });
    if (!price) {
      return res.status(400).json({ message: '票价信息不存在' });
    }

    const seat = await Seat.findOne({ trainId, seatNumber });
    if (!seat || seat.status !== 'available') {
      return res.status(400).json({ message: '座位不可用' });
    }

    await Seat.findByIdAndUpdate(seat._id, { status: 'reserved', lockedUntil: Date.now() + 15 * 60 * 1000 });

    const orderNo = 'DD' + Date.now().toString().slice(-10) + Math.random().toString(36).slice(-4).toUpperCase();

    const order = new Order({
      orderNo,
      userId: req.user.userId,
      trainId,
      passengerInfo,
      seatType,
      seatNumber,
      price: price.basePrice,
      originalPrice: price.basePrice
    });

    await order.save();
    res.json({ message: '订单创建成功', order });
  } catch (error) {
    res.status(500).json({ message: '订单创建失败', error: error.message });
  }
});

router.post('/pay', authenticateToken, async (req, res) => {
  try {
    const { orderId } = req.body;
    
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: '订单不存在' });
    }

    if (order.status !== 'pending') {
      return res.status(400).json({ message: '订单状态不正确' });
    }

    await Seat.findOneAndUpdate(
      { trainId: order.trainId, seatNumber: order.seatNumber },
      { status: 'sold', lockedUntil: null }
    );

    await Order.findByIdAndUpdate(orderId, { 
      status: 'paid', 
      payTime: Date.now() 
    });

    res.json({ message: '支付成功' });
  } catch (error) {
    res.status(500).json({ message: '支付失败', error: error.message });
  }
});

router.post('/refund', authenticateToken, async (req, res) => {
  try {
    const { orderId } = req.body;
    
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: '订单不存在' });
    }

    if (order.status !== 'paid') {
      return res.status(400).json({ message: '订单状态不正确' });
    }

    const train = await Train.findById(order.trainId);
    const hoursBeforeDeparture = (train.departureTime - Date.now()) / (1000 * 60 * 60);
    
    let refundAmount = order.price;
    if (hoursBeforeDeparture > 48) {
      refundAmount = order.price * 0.95;
    } else if (hoursBeforeDeparture > 24) {
      refundAmount = order.price * 0.9;
    } else if (hoursBeforeDeparture > 2) {
      refundAmount = order.price * 0.8;
    } else {
      refundAmount = order.price * 0.7;
    }

    await Seat.findOneAndUpdate(
      { trainId: order.trainId, seatNumber: order.seatNumber },
      { status: 'available', lockedUntil: null }
    );

    await Order.findByIdAndUpdate(orderId, { 
      status: 'refunded', 
      refundTime: Date.now(),
      refundAmount 
    });

    res.json({ message: '退票成功', refundAmount });
  } catch (error) {
    res.status(500).json({ message: '退票失败', error: error.message });
  }
});

router.get('/user', authenticateToken, async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user.userId })
      .populate('trainId')
      .sort({ createdAt: -1 });
    
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: '查询失败', error: error.message });
  }
});

router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('trainId');
    if (!order) {
      return res.status(404).json({ message: '订单不存在' });
    }
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: '查询失败', error: error.message });
  }
});

module.exports = router;