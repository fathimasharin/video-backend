const express = require('express');
const router = express.Router();
const Analytics = require('../models/Analytics');
const { verifyUserToken } = require('../middleware/Auth');

router.post('/', verifyUserToken, async (req, res) => {
  const { videoId, event, time } = req.body;
  try {
    await new Analytics({ userId: req.user.userId, videoId, event, time }).save();
    res.send({ ok: true });
  } catch (err) {
    res.status(500).send({ error: 'Server error' });
  }
});

module.exports = router;