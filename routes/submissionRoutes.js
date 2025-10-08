const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();
const Submission = require("../model/Submission");

// POST: submit or resubmit
// POST: submit or resubmit
router.post("/", async (req, res) => {
  try {
    const { assignmentId, studentId, driveLink } = req.body;

    let existing = await Submission.findOne({ assignmentId, studentId });

    if (existing) {
      // Normalize status
      const status = existing.status === "Fail" ? "Failed" : existing.status;

      if (status !== "Failed") {
        return res.status(400).json({ message: "Already submitted. Resubmit only if failed." });
      }

      // Resubmit
      existing.driveLink = driveLink;
      existing.status = "Review";
      existing.submittedAt = Date.now();
      existing.marks = null;
      await existing.save();
      return res.json({ message: "Resubmitted successfully", submission: existing });
    }

    // New submission
    const newSubmission = new Submission({ assignmentId, studentId, driveLink });
    await newSubmission.save();
    res.json({ message: "Submitted successfully", submission: newSubmission });

  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});


// GET: fetch submission by student + assignment
router.get("/:studentId/:assignmentId", async (req, res) => {
  try {
    const { studentId, assignmentId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(studentId) || !mongoose.Types.ObjectId.isValid(assignmentId)) {
      return res.json({ submission: null });
    }

    const submission = await Submission.findOne({ studentId, assignmentId });
    res.json({ submission: submission || null });
  } catch (err) {
    console.error(err);
    res.status(500).json({ submission: null, message: "Server error", error: err.message });
  }
});

// PUT: update submission status
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { status, marks, totalMarks } = req.body; // totalMarks added here

    // Map frontend "Pass"/"Fail" to backend "Passed"/"Failed"
    let backendStatus = status;
    if (status === "Pass") backendStatus = "Passed";
    if (status === "Fail") backendStatus = "Failed";

    if (!["Review", "Passed", "Failed"].includes(backendStatus)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const updateData = { status: backendStatus };

    if (backendStatus === "Passed") {
      if (marks === undefined || marks === null || totalMarks === undefined || totalMarks === null) {
        return res.status(400).json({ message: "Marks and totalMarks required when status is Passed" });
      }

      if (marks > totalMarks) {
        return res.status(400).json({ message: "Marks cannot exceed totalMarks" });
      }

      updateData.marks = marks;
      updateData.totalMarks = totalMarks;
    } else {
      updateData.marks = null;
      updateData.totalMarks = null;
    }

    const updated = await Submission.findByIdAndUpdate(
      id,
      updateData,
      { new: true }
    ).populate("studentId", "username email");

    if (!updated) return res.status(404).json({ message: "Submission not found" });

    res.json(updated);
  } catch (err) {
    console.error("Update submission status error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;
