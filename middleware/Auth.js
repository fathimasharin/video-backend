const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret';

// normal user auth middleware for API endpoints
function verifyUserToken(req, res, next) {
  const h = req.headers.authorization;
  if (!h) return res.status(401).send({ error: 'Missing Authorization' });
  const token = h.split(' ')[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (err) {
    return res.status(401).send({ error: 'Invalid auth token' });
  }
}

// sign short playback token (server side)
function signPlaybackToken(payload, expiresIn='60s') {
  return jwt.sign(payload, JWT_SECRET, { expiresIn });
}

// verify playback token (used to protect playlists and keys)
function verifyPlaybackToken(token, expectedVideoId) {
  if (!token) throw new Error('Missing playback token');
  const payload = jwt.verify(token, JWT_SECRET);
  if (expectedVideoId && payload.videoId !== expectedVideoId) throw new Error('Video mismatch');
  return payload;
}

module.exports = { verifyUserToken, signPlaybackToken, verifyPlaybackToken };