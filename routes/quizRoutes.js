const express = require("express");
const Quiz = require("../model/Quiz");
const QuizResult = require("../model/QuizResult")
const router = express.Router();

// Create Quiz (Educator)
router.post("/create", async (req, res) => {
  try {
    const { educatorId, courseId, module, week, title, questions } = req.body;

    // Basic validation
    if (!educatorId || !courseId || !module || !week || !title || !questions) {
      return res.status(400).json({ error: "All fields are required" });
    }

    // Ensure each question has proper structure
    const validQuestions = questions.map((q, idx) => {
      if (!q.question || !q.options || q.options.length !== 4 || !q.correctAnswer) {
        throw new Error(`Invalid question structure at index ${idx}`);
      }
      return q;
    });

    const quiz = new Quiz({
      educatorId,
      courseId,
      module,
      week,
      title,
      questions: validQuestions,
    });

    await quiz.save();
    res.json({ success: true, quiz });
  } catch (err) {
    console.error("Quiz creation error:", err);
    res.status(500).json({ error: err.message });
  }
});


// Get all quizzes for a specific educator (for Educators page)
router.get("/educator/:educatorId", async (req, res) => {
  try {
    const quizzes = await Quiz.find({ educatorId: req.params.educatorId }).lean();
    res.json(quizzes);
  } catch (err) {
    console.error("Fetch educator quizzes error:", err);
    res.status(500).json({ error: "Failed to fetch quizzes" });
  }
});

router.get("/course/:courseId", async (req, res) => {
  try {
    const quizzes = await Quiz.find({ courseId: req.params.courseId }).lean();
    res.json(quizzes);
  } catch (err) {
    console.error("Fetch course quizzes error:", err);
    res.status(500).json({ error: "Failed to fetch quizzes" });
  }
});

router.get("/:quizId/submission/:studentId", async (req, res) => {
  try {
    const submission = await QuizResult.findOne({
      quizId: req.params.quizId,
      studentId: req.params.studentId,
    }).lean();

    res.json(submission || null);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update Quiz
// ----------------------------
// Get single quiz (student)
router.get("/get/:id", async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id).lean();
    if (!quiz) return res.status(404).json({ error: "Quiz not found" });

    quiz.questions = quiz.questions.map((q) => ({
      question: q.question,
      options: q.options,
    }));

    res.json({
      _id: quiz._id,
      title: quiz.title,
      module: quiz.module,
      week: quiz.week,
      questions: quiz.questions,
      totalMarks: quiz.totalMarks,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE quiz
router.delete("/delete/:id", async (req, res) => {
  try {
    const { id } = req.params;
    console.log("Deleting quiz ID:", id);
    const deleted = await Quiz.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: "Quiz not found" });

    res.json({ message: "Quiz deleted successfully" });
  } catch (err) {
    console.error("Delete quiz error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// UPDATE quiz
router.put("/update/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { module, week, title, questions } = req.body;

    const updatedQuiz = await Quiz.findByIdAndUpdate(
      id,
      { module, week, title, questions },
      { new: true }
    );

    if (!updatedQuiz) return res.status(404).json({ message: "Quiz not found" });

    res.json(updatedQuiz);
  } catch (err) {
    console.error("Update quiz error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;
