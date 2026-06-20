const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

let users = [
  {
    _id: '1',
    username: 'admin',
    password: bcrypt.hashSync('admin123', 10),
    realName: '管理员',
    idCard: '110101199001011234',
    phone: '13800138000',
    role: 'admin',
    status: 'active'
  },
  {
    _id: '2',
    username: 'user',
    password: bcrypt.hashSync('user123', 10),
    realName: '普通用户',
    idCard: '110101199001015678',
    phone: '13900139000',
    role: 'user',
    status: 'active'
  }
];

let trains = [
  {
    _id: '1',
    trainNumber: 'G101',
    trainType: 'G',
    departureStation: '北京',
    arrivalStation: '上海',
    departureTime: new Date('2026-06-15T07:00:00'),
    arrivalTime: new Date('2026-06-15T11:36:00'),
    duration: 276,
    seatCounts: { business: 5, firstClass: 20, secondClass: 80, standing: 20 },
    status: 'active'
  },
  {
    _id: '2',
    trainNumber: 'G102',
    trainType: 'G',
    departureStation: '北京',
    arrivalStation: '上海',
    departureTime: new Date('2026-06-15T08:00:00'),
    arrivalTime: new Date('2026-06-15T12:38:00'),
    duration: 278,
    seatCounts: { business: 4, firstClass: 18, secondClass: 85, standing: 15 },
    status: 'active'
  },
  {
    _id: '3',
    trainNumber: 'G103',
    trainType: 'G',
    departureStation: '北京',
    arrivalStation: '上海',
    departureTime: new Date('2026-06-15T09:00:00'),
    arrivalTime: new Date('2026-06-15T13:40:00'),
    duration: 280,
    seatCounts: { business: 6, firstClass: 22, secondClass: 78, standing: 25 },
    status: 'active'
  },
  {
    _id: '4',
    trainNumber: 'G201',
    trainType: 'G',
    departureStation: '上海',
    arrivalStation: '北京',
    departureTime: new Date('2026-06-15T07:30:00'),
    arrivalTime: new Date('2026-06-15T12:08:00'),
    duration: 278,
    seatCounts: { business: 5, firstClass: 20, secondClass: 82, standing: 20 },
    status: 'active'
  }
];

let seats = [];
trains.forEach(train => {
  let seatNum = 1;
  for (let i = 0; i < train.seatCounts.business; i++) {
    seats.push({ _id: `S${train._id}B${seatNum}`, trainId: train._id, seatNumber: `A${seatNum}`, seatType: 'business', status: 'available' });
    seatNum++;
  }
  for (let i = 0; i < train.seatCounts.firstClass; i++) {
    seats.push({ _id: `S${train._id}F${seatNum}`, trainId: train._id, seatNumber: `B${seatNum}`, seatType: 'firstClass', status: 'available' });
    seatNum++;
  }
  for (let i = 0; i < train.seatCounts.secondClass; i++) {
    seats.push({ _id: `S${train._id}S${seatNum}`, trainId: train._id, seatNumber: `C${seatNum}`, seatType: 'secondClass', status: 'available' });
    seatNum++;
  }
  for (let i = 0; i < train.seatCounts.standing; i++) {
    seats.push({ _id: `S${train._id}ST${seatNum}`, trainId: train._id, seatNumber: `D${seatNum}`, seatType: 'standing', status: 'available' });
    seatNum++;
  }
});

let prices = [
  { _id: 'P1', trainId: '1', seatType: 'business', basePrice: 1998 },
  { _id: 'P2', trainId: '1', seatType: 'firstClass', basePrice: 1070 },
  { _id: 'P3', trainId: '1', seatType: 'secondClass', basePrice: 669 },
  { _id: 'P4', trainId: '1', seatType: 'standing', basePrice: 669 },
  { _id: 'P5', trainId: '2', seatType: 'business', basePrice: 1998 },
  { _id: 'P6', trainId: '2', seatType: 'firstClass', basePrice: 1070 },
  { _id: 'P7', trainId: '2', seatType: 'secondClass', basePrice: 669 },
  { _id: 'P8', trainId: '2', seatType: 'standing', basePrice: 669 },
  { _id: 'P9', trainId: '3', seatType: 'business', basePrice: 1998 },
  { _id: 'P10', trainId: '3', seatType: 'firstClass', basePrice: 1070 },
  { _id: 'P11', trainId: '3', seatType: 'secondClass', basePrice: 669 },
  { _id: 'P12', trainId: '3', seatType: 'standing', basePrice: 669 },
  { _id: 'P13', trainId: '4', seatType: 'business', basePrice: 1998 },
  { _id: 'P14', trainId: '4', seatType: 'firstClass', basePrice: 1070 },
  { _id: 'P15', trainId: '4', seatType: 'secondClass', basePrice: 669 },
  { _id: 'P16', trainId: '4', seatType: 'standing', basePrice: 669 },
];

let orders = [];

app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, password, realName, idCard, phone, email } = req.body;
    
    const existingUser = users.find(u => u.username === username || u.idCard === idCard || u.phone === phone);
    if (existingUser) {
      return res.status(400).json({ message: '用户已存在' });
    }

    const user = {
      _id: (users.length + 1).toString(),
      username,
      password: bcrypt.hashSync(password, 10),
      realName,
      idCard,
      phone,
      email,
      role: 'user',
      status: 'active'
    };

    users.push(user);
    res.status(201).json({ message: '注册成功', userId: user._id });
  } catch (error) {
    res.status(500).json({ message: '注册失败', error: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    const user = users.find(u => u.username === username);
    if (!user) {
      return res.status(401).json({ message: '用户名或密码错误' });
    }

    if (user.status === 'disabled') {
      return res.status(401).json({ message: '账户已被禁用' });
    }

    const isPasswordValid = bcrypt.compareSync(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: '用户名或密码错误' });
    }

    const token = jwt.sign(
      { userId: user._id, role: user.role },
      'railway_ticket_jwt_secret_key_2024',
      { expiresIn: '24h' }
    );

    res.json({ 
      message: '登录成功', 
      token, 
      user: {
        id: user._id,
        username: user.username,
        realName: user.realName,
        phone: user.phone,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: '登录失败', error: error.message });
  }
});

const authenticateToken = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) return res.status(401).json({ message: '未授权' });

  jwt.verify(token, 'railway_ticket_jwt_secret_key_2024', (err, user) => {
    if (err) return res.status(403).json({ message: 'Token无效' });
    req.user = user;
    next();
  });
};

const authenticateAdmin = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) return res.status(401).json({ message: '未授权' });

  jwt.verify(token, 'railway_ticket_jwt_secret_key_2024', (err, user) => {
    if (err) return res.status(403).json({ message: 'Token无效' });
    if (user.role !== 'admin') return res.status(403).json({ message: '权限不足' });
    req.user = user;
    next();
  });
};

app.get('/api/trains/search', async (req, res) => {
  try {
    const { departureStation, arrivalStation, date } = req.query;
    
    if (!departureStation || !arrivalStation || !date) {
      return res.status(400).json({ message: '参数不全' });
    }

    const startDate = new Date(date);
    const endDate = new Date(date);
    endDate.setDate(endDate.getDate() + 1);

    const filteredTrains = trains.filter(train => {
      const trainDate = new Date(train.departureTime);
      return train.departureStation === departureStation &&
             train.arrivalStation === arrivalStation &&
             trainDate >= startDate &&
             trainDate < endDate &&
             train.status === 'active';
    });

    const results = filteredTrains.map(train => {
      const trainPrices = prices.filter(p => p.trainId === train._id);
      const trainSeats = seats.filter(s => s.trainId === train._id && s.status === 'available');
      
      const seatCounts = {
        business: trainSeats.filter(s => s.seatType === 'business').length,
        firstClass: trainSeats.filter(s => s.seatType === 'firstClass').length,
        secondClass: trainSeats.filter(s => s.seatType === 'secondClass').length,
        standing: trainSeats.filter(s => s.seatType === 'standing').length
      };

      const priceMap = {};
      trainPrices.forEach(p => {
        priceMap[p.seatType] = p.basePrice;
      });

      return {
        ...train,
        seatCounts,
        prices: priceMap
      };
    });

    res.json(results);
  } catch (error) {
    res.status(500).json({ message: '查询失败', error: error.message });
  }
});

app.get('/api/trains/:id', async (req, res) => {
  try {
    const train = trains.find(t => t._id === req.params.id);
    if (!train) {
      return res.status(404).json({ message: '车次不存在' });
    }

    const trainPrices = prices.filter(p => p.trainId === train._id);
    const trainSeats = seats.filter(s => s.trainId === train._id);

    const seatCounts = {
      business: trainSeats.filter(s => s.seatType === 'business' && s.status === 'available').length,
      firstClass: trainSeats.filter(s => s.seatType === 'firstClass' && s.status === 'available').length,
      secondClass: trainSeats.filter(s => s.seatType === 'secondClass' && s.status === 'available').length,
      standing: trainSeats.filter(s => s.seatType === 'standing' && s.status === 'available').length
    };

    const priceMap = {};
    trainPrices.forEach(p => {
      priceMap[p.seatType] = p.basePrice;
    });

    res.json({
      ...train,
      seatCounts,
      prices: priceMap,
      seats: trainSeats
    });
  } catch (error) {
    res.status(500).json({ message: '查询失败', error: error.message });
  }
});

app.post('/api/orders/create', authenticateToken, async (req, res) => {
  try {
    const { trainId, seatType, seatNumber, passengerInfo } = req.body;
    
    const train = trains.find(t => t._id === trainId);
    if (!train) {
      return res.status(404).json({ message: '车次不存在' });
    }

    const price = prices.find(p => p.trainId === trainId && p.seatType === seatType);
    if (!price) {
      return res.status(400).json({ message: '票价信息不存在' });
    }

    let selectedSeat;
    if (seatNumber) {
      selectedSeat = seats.find(s => s.trainId === trainId && s.seatNumber === seatNumber);
    } else {
      selectedSeat = seats.find(s => s.trainId === trainId && s.seatType === seatType && s.status === 'available');
    }

    if (!selectedSeat || selectedSeat.status !== 'available') {
      return res.status(400).json({ message: '座位不可用' });
    }

    selectedSeat.status = 'reserved';
    selectedSeat.lockedUntil = Date.now() + 15 * 60 * 1000;

    const orderNo = 'DD' + Date.now().toString().slice(-10) + Math.random().toString(36).slice(-4).toUpperCase();

    const order = {
      _id: (orders.length + 1).toString(),
      orderNo,
      userId: req.user.userId,
      trainId,
      passengerInfo,
      seatType,
      seatNumber: selectedSeat.seatNumber,
      price: price.basePrice,
      originalPrice: price.basePrice,
      status: 'pending',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    orders.push(order);
    res.json({ message: '订单创建成功', order });
  } catch (error) {
    res.status(500).json({ message: '订单创建失败', error: error.message });
  }
});

app.post('/api/orders/pay', authenticateToken, async (req, res) => {
  try {
    const { orderId } = req.body;
    
    const order = orders.find(o => o._id === orderId);
    if (!order) {
      return res.status(404).json({ message: '订单不存在' });
    }

    if (order.status !== 'pending') {
      return res.status(400).json({ message: '订单状态不正确' });
    }

    const seat = seats.find(s => s.trainId === order.trainId && s.seatNumber === order.seatNumber);
    if (seat) {
      seat.status = 'sold';
      seat.lockedUntil = null;
    }

    order.status = 'paid';
    order.payTime = new Date();
    order.updatedAt = new Date();

    res.json({ message: '支付成功' });
  } catch (error) {
    res.status(500).json({ message: '支付失败', error: error.message });
  }
});

app.post('/api/orders/refund', authenticateToken, async (req, res) => {
  try {
    const { orderId } = req.body;
    
    const order = orders.find(o => o._id === orderId);
    if (!order) {
      return res.status(404).json({ message: '订单不存在' });
    }

    if (order.status !== 'paid') {
      return res.status(400).json({ message: '订单状态不正确' });
    }

    const train = trains.find(t => t._id === order.trainId);
    const hoursBeforeDeparture = (new Date(train.departureTime) - Date.now()) / (1000 * 60 * 60);
    
    let refundAmount = order.price;
    if (hoursBeforeDeparture > 48) {
      refundAmount = Math.round(order.price * 0.95);
    } else if (hoursBeforeDeparture > 24) {
      refundAmount = Math.round(order.price * 0.9);
    } else if (hoursBeforeDeparture > 2) {
      refundAmount = Math.round(order.price * 0.8);
    } else {
      refundAmount = Math.round(order.price * 0.7);
    }

    const seat = seats.find(s => s.trainId === order.trainId && s.seatNumber === order.seatNumber);
    if (seat) {
      seat.status = 'available';
      seat.lockedUntil = null;
    }

    order.status = 'refunded';
    order.refundTime = new Date();
    order.refundAmount = refundAmount;
    order.updatedAt = new Date();

    res.json({ message: '退票成功', refundAmount });
  } catch (error) {
    res.status(500).json({ message: '退票失败', error: error.message });
  }
});

app.get('/api/orders/user', authenticateToken, async (req, res) => {
  try {
    const userOrders = orders
      .filter(o => o.userId === req.user.userId)
      .map(order => {
        const train = trains.find(t => t._id === order.trainId);
        return { ...order, trainId: train || order.trainId };
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    res.json(userOrders);
  } catch (error) {
    res.status(500).json({ message: '查询失败', error: error.message });
  }
});

app.get('/api/admin/users', authenticateAdmin, (req, res) => {
  res.json(users);
});

app.get('/api/admin/trains', authenticateAdmin, (req, res) => {
  res.json(trains);
});

app.post('/api/admin/trains', authenticateAdmin, (req, res) => {
  const { trainNumber, trainType, departureStation, arrivalStation, 
          departureTime, arrivalTime, seatCounts } = req.body;

  const existingTrain = trains.find(t => t.trainNumber === trainNumber);
  if (existingTrain) {
    return res.status(400).json({ message: '车次编号已存在' });
  }

  const newTrain = {
    _id: (trains.length + 1).toString(),
    trainNumber,
    trainType: trainType || 'G',
    departureStation,
    arrivalStation,
    departureTime: new Date(departureTime),
    arrivalTime: new Date(arrivalTime),
    duration: Math.round((new Date(arrivalTime) - new Date(departureTime)) / 60000),
    seatCounts: seatCounts || { business: 0, firstClass: 20, secondClass: 80, standing: 20 },
    status: 'active',
    createdAt: new Date(),
    updatedAt: new Date()
  };

  trains.push(newTrain);
  res.json({ message: '车次创建成功', train: newTrain });
});

app.get('/api/admin/orders', authenticateAdmin, (req, res) => {
  const ordersWithDetails = orders.map(order => {
    const train = trains.find(t => t._id === order.trainId);
    const user = users.find(u => u._id === order.userId);
    return { ...order, trainId: train || order.trainId, userId: user || order.userId };
  }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  
  res.json(ordersWithDetails);
});

app.get('/', (req, res) => {
  res.send('高铁车票管理系统API - 已启动');
});

app.listen(PORT, () => {
  console.log(`服务器运行在端口 ${PORT}`);
  console.log('测试账号:');
  console.log('管理员: admin / admin123');
  console.log('普通用户: user / user123');
});