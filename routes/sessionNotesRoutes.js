const express = require("express");
const router = express.Router();
const SessionNotes = require("../model/SessionNotes");
const Payment = require("../model/Payment"); // to check purchased courses

// ----------------------
// 1️⃣ Add Session Notes
// ----------------------
router.post("/add", async (req, res) => {
  try {
    const sessionNotes = new SessionNotes(req.body);
    await sessionNotes.save();
    res.status(201).json({ message: "Session Notes added successfully", sessionNotes });
  } catch (error) {
    console.error("Add Session Notes error:", error);
    res.status(500).json({ message: "Server Error" });
  }
});

// ----------------------
// 2️⃣ Get Courses assigned to educator (for dropdown)
// ----------------------
router.get("/courses/:educatorId", async (req, res) => {
  try {
    // Find all purchases where this educator is assigned
    const purchases = await Payment.find({ educatorId: req.params.educatorId })
      .populate("courseId", "title");

    // Send only unique courses
    const courses = purchases.map(p => ({
      _id: p.courseId._id,
      title: p.courseId.title,
      purchaseId: p._id // store purchase id for linking session
    }));

    res.status(200).json(courses);
  } catch (error) {
    console.error("Get educator courses error:", error);
    res.status(500).json({ message: "Server Error" });
  }
});

// ----------------------
// 3️⃣ Get Session Notes by educator
// ----------------------
router.get("/educator/:educatorId", async (req, res) => {
  try {
    const notes = await SessionNotes.find({ educatorId: req.params.educatorId })
      .populate("purchaseId", "userId courseId")
      .populate("educatorId", "username");
    res.status(200).json(notes);
  } catch (error) {
    console.error("Get Session Notes error:", error);
    res.status(500).json({ message: "Server Error" });
  }
});

// ----------------------
// 4️⃣ Get Session Notes by ID
// ----------------------
router.get("/:id", async (req, res) => {
  try {
    const note = await SessionNotes.findById(req.params.id)
      .populate("purchaseId", "userId courseId")
      .populate("educatorId", "username");
    if (!note) return res.status(404).json({ message: "Session Notes not found" });
    res.status(200).json(note);
  } catch (error) {
    console.error("Get Session Notes by ID error:", error);
    res.status(500).json({ message: "Server Error" });
  }
});

module.exports = router;
