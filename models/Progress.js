const mongoose = require('mongoose');
const S = new mongoose.Schema({
  userId: String,
  videoId: String,
  lastTime: Number,
  updatedAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model('Progress', S);