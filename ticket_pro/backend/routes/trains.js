const express = require('express');
const router = express.Router();
const Train = require('../models/Train');
const Seat = require('../models/Seat');
const Price = require('../models/Price');

router.get('/search', async (req, res) => {
  try {
    const { departureStation, arrivalStation, date } = req.query;
    
    if (!departureStation || !arrivalStation || !date) {
      return res.status(400).json({ message: '参数不全' });
    }

    const startDate = new Date(date);
    const endDate = new Date(date);
    endDate.setDate(endDate.getDate() + 1);

    const trains = await Train.find({
      departureStation,
      arrivalStation,
      departureTime: {
        $gte: startDate,
        $lt: endDate
      },
      status: 'active'
    }).sort({ departureTime: 1 });

    const results = await Promise.all(trains.map(async (train) => {
      const prices = await Price.find({ trainId: train._id });
      const seats = await Seat.find({ trainId: train._id, status: 'available' });
      
      const seatCounts = {
        business: seats.filter(s => s.seatType === 'business').length,
        firstClass: seats.filter(s => s.seatType === 'firstClass').length,
        secondClass: seats.filter(s => s.seatType === 'secondClass').length,
        standing: seats.filter(s => s.seatType === 'standing').length
      };

      const priceMap = {};
      prices.forEach(p => {
        priceMap[p.seatType] = p.basePrice;
      });

      return {
        ...train.toObject(),
        seatCounts,
        prices: priceMap
      };
    }));

    res.json(results);
  } catch (error) {
    res.status(500).json({ message: '查询失败', error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const train = await Train.findById(req.params.id);
    if (!train) {
      return res.status(404).json({ message: '车次不存在' });
    }

    const prices = await Price.find({ trainId: train._id });
    const seats = await Seat.find({ trainId: train._id });

    const seatCounts = {
      business: seats.filter(s => s.seatType === 'business' && s.status === 'available').length,
      firstClass: seats.filter(s => s.seatType === 'firstClass' && s.status === 'available').length,
      secondClass: seats.filter(s => s.seatType === 'secondClass' && s.status === 'available').length,
      standing: seats.filter(s => s.seatType === 'standing' && s.status === 'available').length
    };

    const priceMap = {};
    prices.forEach(p => {
      priceMap[p.seatType] = p.basePrice;
    });

    res.json({
      ...train.toObject(),
      seatCounts,
      prices: priceMap,
      seats
    });
  } catch (error) {
    res.status(500).json({ message: '查询失败', error: error.message });
  }
});

module.exports = router;