const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema({
  question: { type: String, required: true },
  options: [{ type: String, required: true }], // simple array of option text
  correctAnswer: { type: String, required: true }, // educator input text
});

const quizSchema = new mongoose.Schema({
  educatorId: { type: mongoose.Schema.Types.ObjectId, ref: "learnerdetail", required: true },
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
  module: { type: String, required: true },
  week: { type: String, required: true },
  title: { type: String, required: true },
  questions: [questionSchema],
  totalMarks: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

quizSchema.pre("save", function (next) {
  this.totalMarks = this.questions.length; // total mark = number of questions
  next();
});

module.exports = mongoose.model("Quiz", quizSchema);
