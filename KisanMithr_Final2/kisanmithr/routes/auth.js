const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');

const sign = u => jwt.sign({ id: u._id, role: u.role, name: u.name }, process.env.JWT_SECRET, { expiresIn: '90d' });
const out = u => ({ id: u._id, name: u.name, role: u.role, language: u.language });

router.post('/register', async (req, res) => {
  const { name, phone, password, role, language } = req.body;
  if (!name || !/^[6-9]\d{9}$/.test(phone || '')) return res.status(400).json({ error: 'Enter your name and a valid 10-digit mobile number' });
  if (!password || password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' });
  if (!['farmer', 'public', 'labour'].includes(role)) return res.status(400).json({ error: 'Choose a role' });
  if (await User.findOne({ phone })) return res.status(409).json({ error: 'This number is already registered. Please log in.' });
  const user = await User.create({ name, phone, role, language: language || 'en', passwordHash: await bcrypt.hash(password, 10) });
  res.json({ token: sign(user), user: out(user) });
});

router.post('/login', async (req, res) => {
  const user = await User.findOne({ phone: req.body.phone });
  if (!user || !(await bcrypt.compare(req.body.password || '', user.passwordHash)))
    return res.status(401).json({ error: 'Wrong phone number or password' });
  res.json({ token: sign(user), user: out(user) });
});

module.exports = router;
