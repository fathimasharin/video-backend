const mongoose = require('mongoose');
const S = new mongoose.Schema({
  userId: String,
  videoId: String,
  event: String,
  time: Number,
  ts: { type: Date, default: Date.now }
});
module.exports = mongoose.model('Analytics', S);