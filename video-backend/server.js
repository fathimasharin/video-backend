
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');
const dotenv=require('dotenv')
dotenv.config();


const authRoutes = require('./routes/auth');
const signRoutes = require('./routes/sign');
const analyticsRoutes = require('./routes/analytics');
const progressRoutes = require('./routes/progress');
const { verifyPlaybackToken } = require('./middleware/auth');

const app = express();
app.use(express.json());
app.use(require('cors')());

// connect to mongo
mongoose.connect(process.env.MONGO_URL).then(() => console.log('Mongo connected')).catch(err => console.error(err));

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/sign', signRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/progress', progressRoutes);

// Protect m3u8 playlist requests: verify short playback token before sending playlist.
// We still serve .ts segments and other assets static (they are encrypted).
app.get('/hls/:videoId/:file', (req, res, next) => {
  const { file, videoId } = req.params;
  // if it's a playlist, require token
  if (file.endsWith('.m3u8')) {
    const token = req.query.token;
    try {
      verifyPlaybackToken(token, videoId); // throws if invalid
    } catch (err) {
      return res.status(401).send('Invalid or expired playback token');
    }

    // read playlist, rewrite KEY URIs to append token so key endpoint can verify
    const playlistPath = path.join(__dirname, 'hls', videoId, file);
    if (!fs.existsSync(playlistPath)) return res.status(404).send('Playlist not found');

    let content = fs.readFileSync(playlistPath, 'utf8');
    content = content.replace(/(EXT-X-KEY:METHOD=AES-128,URI=")([^"]+)(")/g, (m, p1, uri, p3) => {
      const sep = uri.includes('?') ? '&' : '?';
      return `${p1}${uri}${sep}token=${encodeURIComponent(token)}${p3}`;
    });

    res.setHeader('Content-Type', 'application/vnd.apple.mpegurl');
    return res.send(content);
  }
  next();
});

// serve encrypted segments and static hls files
app.use('/hls', express.static(path.join(__dirname, 'hls')));

// key endpoint - only serve key if playback token valid
app.get('/api/keys/:keyfile', (req, res) => {
  const token = req.query.token;
  const keyfile = req.params.keyfile; // e.g. myvideo.key
  const videoId = keyfile.replace('.key','');
  try {
    verifyPlaybackToken(token, videoId);
  } catch (err) {
    return res.status(401).send('Invalid token for key');
  }

  const filePath = path.join(__dirname, 'keys', keyfile);
  if (!fs.existsSync(filePath)) return res.status(404).send('Key not found');
  const buff = fs.readFileSync(filePath);
  res.setHeader('Content-Type','application/octet-stream');
  res.send(buff);
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server running on ${PORT}`));