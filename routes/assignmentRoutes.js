const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");

// Models
const Assignment = require("../model/Assignment");
const LearnerCourseAssign = require("../model/LearnerCourseAssign");
const learnerDetailModel = require("../model/learnerDetail");
const CourseModel = require("../model/Course");
const Submission = require("../model/Submission");


// ----------------------------
// Add Assignment
// ----------------------------
router.post("/add", async (req, res) => {
  try {
    const { educatorId, courseId, module, week, title, description, dueDate } = req.body;

    // Validate required fields
    if (!educatorId || !courseId || !title || !description) {
      return res.status(400).json({ message: "Missing required fields." });
    }

    const newAssignment = new Assignment({
      educatorId,
      courseId,
      module,
      week,
      title,
      description,
      dueDate: dueDate ? new Date(dueDate) : null,
    });

    await newAssignment.save();
    res.status(201).json({ message: "Assignment added successfully." });
  } catch (error) {
    console.error("Add assignment error:", error);
    res.status(500).json({ message: "Server error." });
  }
});

// ----------------------------
// Get all assignments
// ----------------------------
router.get("/", async (req, res) => {
  try {
    const assignments = await Assignment.find()
      .populate("educatorId", "username _id")
      .populate("courseId", "title _id");
    res.json(assignments);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error." });
  }
});

// ----------------------------
// Get purchased courses for an educator
// ----------------------------
router.get("/purchased/:educatorId", async (req, res) => {
  try {
    const { educatorId } = req.params;

    // Find all LearnerCourseAssign where educatorId matches
    const assignedCourses = await LearnerCourseAssign.find({ educatorId })
    .populate("courseId","title _id")
    .populate("educatorId","username _id");

    // Extract unique courses
    const uniqueCoursesMap = {};
    assignedCourses.forEach((assign) => {
      if (assign.courseId) uniqueCoursesMap[assign.courseId._id] = assign.courseId;
    });

    const uniqueCourses = Object.values(uniqueCoursesMap);
    res.json(uniqueCourses);
  } catch (error) {
    console.error("Fetch purchased courses error:", error);
    res.status(500).json({ message: "Server error." });
  }
});

// ----------------------------
// Get assignments by educator
// ----------------------------
router.get("/educator/:educatorId", async (req, res) => {
  try {
    const { educatorId } = req.params;
    const assignments = await Assignment.find({ educatorId })
    .populate("courseId","title _id")
    .populate("educatorId","username _id");
    res.json(assignments);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error." });
  }
});

// ----------------------------
// Get assignments by course
// ----------------------------
router.get("/course/:courseId", async (req, res) => {
  try {
    const { courseId } = req.params;
    const assignments = await Assignment.find({ courseId })
    .populate("courseId","title _id")
    .populate("educatorId","username _id");
    res.json(assignments);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error." });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const updatedAssignment = await Assignment.findByIdAndUpdate(
      id,
      {
        module: req.body.module,
        week: req.body.week,
        title: req.body.title,
        description: req.body.description,
        dueDate: req.body.dueDate,
      },
      { new: true } // return updated document
    );

    if (!updatedAssignment) {
      return res.status(404).json({ message: "Assignment not found" });
    }

    res.json(updatedAssignment);
  } catch (err) {
    console.error("Error updating assignment:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// Get submissions of an assignment
// ----------------------------
router.get("/:assignmentId/submissions", async (req, res) => {
  try {
    const { assignmentId } = req.params;

    const submissions = await Submission.find({ assignmentId })
      .populate("studentId", "username email") // student details
      .sort({ submittedAt: -1 });

    res.json(submissions);
  } catch (err) {
    console.error("Fetch submissions error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// Delete Assignment
// ----------------------------
router.delete("/:id", async (req, res) => {
  console.log("DELETE assignment id:", req.params.id);
  try {
    const { id } = req.params;
    const deletedAssignment = await Assignment.findByIdAndDelete(id);
    if (!deletedAssignment) {
      console.log("Assignment not found in DB");
      return res.status(404).json({ message: "Assignment not found" });
    }
    console.log("Assignment deleted:", deletedAssignment);
    res.json({ message: "Assignment deleted successfully" });
  } catch (err) {
    console.error("Error deleting assignment:", err);
    res.status(500).json({ message: "Server error" });
  }
});


module.exports = router;
