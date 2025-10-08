const mongoose = require("mongoose");

const courseSchema = new mongoose.Schema({
  title: { type: String, required: true },
  author: { type: String, required: true },
  image: { type: String, required: true },
  period: { type: String, required: true },
  price: { type: Number, required: true },
  offerprice: { type: Number, required: true }
}, { timestamps: true });

module.exports = mongoose.model("Course", courseSchema);
