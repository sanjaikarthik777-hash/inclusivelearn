const mongoose = require('mongoose');

const focusDataSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true }, // Usually stores the start of the day
  activeTime: { type: Number, default: 0 }, // in seconds
  idleTime: { type: Number, default: 0 },   // in seconds
  sessions: { type: Number, default: 1 },
  lastUpdated: { type: Date, default: Date.now },
});

module.exports = mongoose.model('FocusData', focusDataSchema);
