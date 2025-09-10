const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
  itemCode: Number,
  block: String,
  shelf: String
});

module.exports = mongoose.model('Item', itemSchema);
