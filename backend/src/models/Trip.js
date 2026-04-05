const mongoose = require('mongoose');

const tripSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  places: [{
    destination: { type: mongoose.Schema.Types.ObjectId, ref: 'Destination' },
    day: Number,
    order: Number
  }]
}, { timestamps: true });

module.exports = mongoose.model('Trip', tripSchema);
