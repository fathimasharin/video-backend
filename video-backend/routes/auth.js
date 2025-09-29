const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret';

// register
router.post('/register', async (req, res) => {
  const { email, password, name } = req.body;
  if (!email || !password) return res.status(400).send({ error: 'Missing fields' });
  try {
    if (await User.findOne({ email })) return res.status(400).send({ error: 'Email exists' });
    const hash = await bcrypt.hash(password, 10);
    const u = new User({ email, passwordHash: hash, name });
    await u.save();
    res.send({ ok: true });
  } catch (err) {
    res.status(500).send({ error: 'Server error' });
  }
});

// login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const u = await User.findOne({ email });
  if (!u) return res.status(401).send({ error: 'Invalid' });
  const ok = await bcrypt.compare(password, u.passwordHash);
  if (!ok) return res.status(401).send({ error: 'Invalid' });
  const token = jwt.sign({ userId: u._id, email: u.email, name: u.name }, JWT_SECRET, { expiresIn: '7d' });
  res.send({ token, user: { userId: u._id, email: u.email, name: u.name }});
});

module.exports = router;