const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Train = require('../models/Train');
const Seat = require('../models/Seat');
const Order = require('../models/Order');
const Price = require('../models/Price');
const Station = require('../models/Station');

const authenticateAdmin = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) return res.status(401).json({ message: '未授权' });

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ message: 'Token无效' });
    if (user.role !== 'admin') return res.status(403).json({ message: '权限不足' });
    req.user = user;
    next();
  });
};

router.get('/users', authenticateAdmin, async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: '查询失败', error: error.message });
  }
});

router.put('/users/:id/status', authenticateAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { status, updatedAt: Date.now() },
      { new: true }
    );
    res.json({ message: '更新成功', user });
  } catch (error) {
    res.status(500).json({ message: '更新失败', error: error.message });
  }
});

router.post('/trains', authenticateAdmin, async (req, res) => {
  try {
    const { trainNumber, trainType, departureStation, arrivalStation, 
            departureTime, arrivalTime, stops, seatCounts } = req.body;

    const existingTrain = await Train.findOne({ trainNumber });
    if (existingTrain) {
      return res.status(400).json({ message: '车次编号已存在' });
    }

    const train = new Train({
      trainNumber,
      trainType,
      departureStation,
      arrivalStation,
      departureTime: new Date(departureTime),
      arrivalTime: new Date(arrivalTime),
      stops,
      seatCounts
    });

    await train.save();

    const seats = [];
    const seatTypes = [
      { type: 'business', count: seatCounts.business || 0, prefix: 'A' },
      { type: 'firstClass', count: seatCounts.firstClass || 0, prefix: 'B' },
      { type: 'secondClass', count: seatCounts.secondClass || 0, prefix: 'C' },
      { type: 'standing', count: seatCounts.standing || 0, prefix: 'D' }
    ];

    seatTypes.forEach(({ type, count, prefix }) => {
      for (let i = 1; i <= count; i++) {
        seats.push({
          trainId: train._id,
          seatNumber: `${prefix}${i}`,
          seatType: type,
          row: i,
          column: prefix
        });
      }
    });

    await Seat.insertMany(seats);

    res.json({ message: '车次创建成功', train });
  } catch (error) {
    res.status(500).json({ message: '创建失败', error: error.message });
  }
});

router.put('/trains/:id', authenticateAdmin, async (req, res) => {
  try {
    const train = await Train.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: Date.now() },
      { new: true }
    );
    res.json({ message: '更新成功', train });
  } catch (error) {
    res.status(500).json({ message: '更新失败', error: error.message });
  }
});

router.delete('/trains/:id', authenticateAdmin, async (req, res) => {
  try {
    await Train.findByIdAndDelete(req.params.id);
    await Seat.deleteMany({ trainId: req.params.id });
    await Price.deleteMany({ trainId: req.params.id });
    res.json({ message: '删除成功' });
  } catch (error) {
    res.status(500).json({ message: '删除失败', error: error.message });
  }
});

router.get('/trains', authenticateAdmin, async (req, res) => {
  try {
    const trains = await Train.find().sort({ departureTime: 1 });
    res.json(trains);
  } catch (error) {
    res.status(500).json({ message: '查询失败', error: error.message });
  }
});

router.post('/prices', authenticateAdmin, async (req, res) => {
  try {
    const { trainId, seatType, basePrice, peakPrice, offPeakPrice, startDate, endDate } = req.body;
    
    const existingPrice = await Price.findOne({ trainId, seatType });
    if (existingPrice) {
      return res.status(400).json({ message: '票价已存在' });
    }

    const price = new Price({
      trainId,
      seatType,
      basePrice,
      peakPrice,
      offPeakPrice,
      startDate: new Date(startDate),
      endDate: endDate ? new Date(endDate) : null
    });

    await price.save();
    res.json({ message: '票价创建成功', price });
  } catch (error) {
    res.status(500).json({ message: '创建失败', error: error.message });
  }
});

router.get('/orders', authenticateAdmin, async (req, res) => {
  try {
    const orders = await Order.find().populate('trainId').populate('userId').sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: '查询失败', error: error.message });
  }
});

router.post('/stations', authenticateAdmin, async (req, res) => {
  try {
    const { stationCode, stationName, city, province } = req.body;
    
    const existingStation = await Station.findOne({ stationCode });
    if (existingStation) {
      return res.status(400).json({ message: '站点已存在' });
    }

    const station = new Station({ stationCode, stationName, city, province });
    await station.save();
    res.json({ message: '站点创建成功', station });
  } catch (error) {
    res.status(500).json({ message: '创建失败', error: error.message });
  }
});

router.get('/stations', authenticateAdmin, async (req, res) => {
  try {
    const stations = await Station.find().sort({ stationCode: 1 });
    res.json(stations);
  } catch (error) {
    res.status(500).json({ message: '查询失败', error: error.message });
  }
});

router.put('/trains/:id/seats', authenticateAdmin, async (req, res) => {
  try {
    const { seatType, count } = req.body;
    const train = await Train.findById(req.params.id);
    
    if (!train) {
      return res.status(404).json({ message: '车次不存在' });
    }

    const existingSeats = await Seat.find({ trainId: req.params.id, seatType });
    const currentCount = existingSeats.length;

    if (count > currentCount) {
      const newSeats = [];
      const prefixes = { business: 'A', firstClass: 'B', secondClass: 'C', standing: 'D' };
      
      for (let i = currentCount + 1; i <= count; i++) {
        newSeats.push({
          trainId: req.params.id,
          seatNumber: `${prefixes[seatType]}${i}`,
          seatType,
          row: i,
          column: prefixes[seatType],
          status: 'available'
        });
      }
      await Seat.insertMany(newSeats);
    } else if (count < currentCount) {
      const seatsToRemove = existingSeats.slice(count);
      const seatIds = seatsToRemove.map(s => s._id);
      await Seat.deleteMany({ _id: { $in: seatIds } });
    }

    await Train.findByIdAndUpdate(
      req.params.id,
      { [`seatCounts.${seatType}`]: count, updatedAt: Date.now() },
      { new: true }
    );

    res.json({ message: '余票更新成功' });
  } catch (error) {
    res.status(500).json({ message: '更新失败', error: error.message });
  }
});

router.get('/trains/:id/seats', authenticateAdmin, async (req, res) => {
  try {
    const seats = await Seat.find({ trainId: req.params.id }).sort({ seatNumber: 1 });
    res.json(seats);
  } catch (error) {
    res.status(500).json({ message: '查询失败', error: error.message });
  }
});

router.put('/orders/:id/status', authenticateAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status, updatedAt: Date.now() },
      { new: true }
    ).populate('trainId').populate('userId');
    
    if (!order) {
      return res.status(404).json({ message: '订单不存在' });
    }

    if (status === 'cancelled' || status === 'refunded') {
      await Seat.updateMany(
        { _id: { $in: order.seatIds } },
        { status: 'available' }
      );
    }

    res.json({ message: '订单状态更新成功', order });
  } catch (error) {
    res.status(500).json({ message: '更新失败', error: error.message });
  }
});

module.exports = router;