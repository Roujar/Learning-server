const express = require("express");
const LearnerCourseAssign = require("../model/LearnerCourseAssign");
const CourseModel = require("../model/Course");
const learnerDetailModel = require("../model/learnerDetail");
const router = express.Router();

// Get specific learner's course details
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const course = await LearnerCourseAssign.findOne({ courseId: id })
      .populate("courseId") // CourseModel data
      .populate("educatorId", "username email mobile") // educator details
      .populate("learnerId", "username email mobile"); // learner details

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    res.json({
      _id: course.courseId._id,
      title: course.courseId.title,
      about: course.courseId.about,
      image: course.courseId.image,
      educator: course.educatorId,
      learner: course.learnerId,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
