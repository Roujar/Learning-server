const mongoose = require("mongoose");

const sessionSchema = new mongoose.Schema({
  name: { type: String, required: true }, // 👈 add this (Session 1, Session 2, etc.)
  topic: { type: String, required: true },
  sessionType: { type: String, enum: ["Live", "Recorded"], required: true },
  date: { type: Date, required: true },
  resource: { type: String, required: true },
  status: { type: String, default: "Pending" },
});

const learningPlanSchema = new mongoose.Schema(
  {
    educatorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "learnerdetail",
      required: true,
    },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },
    module: { type: String, required: true },
    week: { type: String, required: true },
    sessions: [sessionSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model("LearningPlan", learningPlanSchema);
