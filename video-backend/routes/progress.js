const express = require('express');
const router = express.Router();
const Progress = require('../models/Progress');
const { verifyUserToken } = require('../middleware/Auth');

router.get('/:videoId', verifyUserToken, async (req, res) => {
  const p = await Progress.findOne({ userId: req.user.userId, videoId: req.params.videoId });
  res.send({ lastTime: p ? p.lastTime : 0 });
});

router.patch('/:videoId', verifyUserToken, async (req, res) => {
  const { lastTime } = req.body;
  await Progress.findOneAndUpdate(
    { userId: req.user.userId, videoId: req.params.videoId },
    { lastTime, updatedAt: new Date() },
    { upsert: true }
  );
  res.send({ ok: true });
});

module.exports = router;