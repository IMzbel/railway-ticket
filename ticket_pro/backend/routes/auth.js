const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');

router.post('/register', async (req, res) => {
  try {
    const { username, password, realName, idCard, phone, email } = req.body;
    
    const existingUser = await User.findOne({ 
      $or: [{ username }, { idCard }, { phone }] 
    });
    
    if (existingUser) {
      return res.status(400).json({ message: '用户已存在' });
    }

    const user = new User({
      username,
      password,
      realName,
      idCard,
      phone,
      email,
      role: 'user'
    });

    await user.save();
    res.status(201).json({ message: '注册成功', userId: user._id });
  } catch (error) {
    res.status(500).json({ message: '注册失败', error: error.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(401).json({ message: '用户名或密码错误' });
    }

    if (user.status === 'disabled') {
      return res.status(401).json({ message: '账户已被禁用' });
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: '用户名或密码错误' });
    }

    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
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

module.exports = router;