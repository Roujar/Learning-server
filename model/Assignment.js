const mongoose = require("mongoose");

const assignmentSchema = new mongoose.Schema({
  educatorId: { type: mongoose.Schema.Types.ObjectId, ref: "learnerdetail", required: true },
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
  module: { type: String },
  week: { type: String },
  title: { type: String, required: true },
  description: { type: String, required: true },
  dueDate: { type: Date },
}, { timestamps: true });

module.exports = mongoose.model("Assignment", assignmentSchema);
