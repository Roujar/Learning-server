const express = require("express");
const mongoose = require("mongoose");
const QuizResult = require("../model/QuizResult");
const learnerDetailModel = require("../model/learnerDetail");
const Quiz = require("../model/Quiz"); // <-- make sure you import your Quiz schema
const router = express.Router();

// Save Quiz Result
router.post("/", async (req, res) => {
  try {
    const { studentId, quizId, answers } = req.body;

    if (!studentId || !quizId || !answers) {
      return res.status(400).json({ message: "StudentId, QuizId and answers are required" });
    }

    // get quiz with correct answers
    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found" });
    }

    // calculate score here
    let score = 0;
    const total = quiz.questions.length;

    quiz.questions.forEach((q, index) => {
      const studentAnswer = answers[q._id] ?? answers[index.toString()]; // works for array or object keys
      if (studentAnswer?.trim() === q.correctAnswer?.trim()) score++;
    });
    

    // check if same student already submitted same quiz
    let existingResult = await QuizResult.findOne({ studentId, quizId });

    if (existingResult) {
      // update same doc (not create new)
      existingResult.answers = answers;
      existingResult.score = score;
      existingResult.total = total;
      existingResult.attemptedAt = Date.now();
      await existingResult.save();

      return res.json({
        success: true,
        message: "Existing result updated successfully",
        data: existingResult,
      });
    } else {
      // new entry if first attempt
      const newResult = new QuizResult({
        studentId,
        quizId,
        answers,
        score,
        total,
      });

      await newResult.save();

      return res.json({
        success: true,
        message: "New result stored successfully",
        data: newResult,
      });
    }
  } catch (err) {
    console.error("Error submitting quiz result:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// Get all results for a student
router.get("/student/:studentId", async (req, res) => {
  try {
    const results = await QuizResult.find({ studentId: req.params.studentId })
      .populate("quizId", "title module week");
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all results for a quiz
// quizResultRoute.js
// Get all results for a quiz
// Get all results for a quiz safely
router.get("/:quizId/submissions", async (req, res) => {
  try {
    const { quizId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(quizId)) {
      return res.status(400).json({ message: "Invalid quizId" });
    }

    const submissions = await QuizResult.find({ quizId })
      .populate("studentId", "username email mobile") // student details
      .populate("quizId", "title module week")       // quiz details
      .sort({ createdAt: -1 });                     // latest first

    res.json(submissions);
  } catch (err) {
    console.error("Fetch quiz submissions error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});


module.exports = router;
