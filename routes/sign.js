const express = require('express');
const router = express.Router();
const { verifyUserToken, signPlaybackToken } = require('../middleware/Auth');

// POST /api/sign?videoId=xxx
router.post('/', verifyUserToken, (req, res) => {
  const videoId = req.query.videoId;
  if (!videoId) return res.status(400).send({ error: 'Missing videoId' });
  const payload = { userId: req.user.userId, email: req.user.email, videoId };
  const token = signPlaybackToken(payload, '60s'); // short lived: 60s
  const base = process.env.BASE_URL || `http://localhost:${process.env.PORT || 4000}`;
  const playlistUrl = `${base}/hls/${videoId}/master.m3u8?token=${encodeURIComponent(token)}`;
  res.send({ url: playlistUrl });
});

module.exports = router;