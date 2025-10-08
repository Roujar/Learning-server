const express = require("express");
const router = express.Router();
const CourseModel = require("../model/Course"); // use this instead of Course
const LearnerCourseAssign = require("../model/LearnerCourseAssign");

// GET course with modules/weeks by ID
// GET course with modules/weeks + assigned educator
router.get("/:id", async (req, res) => {
  try {
    const course = await CourseModel.findById(req.params.id).lean();
    if (!course) return res.status(404).json({ message: "Course not found" });

    // Fetch the assigned educator (if any) from LearnerCourseAssign
    const assignment = await LearnerCourseAssign.findOne({ courseId: course._id })
      .populate("educatorId", "username")
      .lean();

    course.educator = assignment?.educatorId || null; // assign educator to course object

    res.json(course);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});


// POST: Add new module to a course
router.post("/:id/modules", async (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ message: "Module name required" });

  try {
    const course = await CourseModel.findById(req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });

    const newModule = { name, weeks: [] };
    course.modules.push(newModule);
    await course.save();
    res.json(course);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// POST: Add new week to a module
router.post("/:courseId/modules/:moduleId/weeks", async (req, res) => {
  const { name, studyPlan, assignment, quiz } = req.body;
  if (!name) return res.status(400).json({ message: "Week name required" });

  try {
    const course = await CourseModel.findById(req.params.courseId);
    if (!course) return res.status(404).json({ message: "Course not found" });

    const module = course.modules.id(req.params.moduleId);
    if (!module) return res.status(404).json({ message: "Module not found" });

    module.weeks.push({ name, studyPlan, assignment, quiz });
    await course.save();
    res.json(course);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
