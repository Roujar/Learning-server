const mongoose = require("mongoose");

const learnerCourseAssignSchema = new mongoose.Schema({
  learnerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "learnerdetail",
    required: true
  },
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Course",
    required: true
  },
  educatorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "learnerdetail", 
    default: null
  },
  joinDate: {
    type: Date,
    default: null
  },
  endDate: {
    type: Date,
    default: null
  }
}, { timestamps: true });

module.exports = mongoose.model("LearnerCourseAssign", learnerCourseAssignSchema);
