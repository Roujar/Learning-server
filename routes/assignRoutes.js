const express = require("express");
const router = express.Router();
const learnerDetailModel = require("../model/learnerDetail");
const LearnerCourseAssign = require("../model/LearnerCourseAssign");
const Payment = require("../model/Payment");
const CourseModel = require("../model/Course");

router.get("/learners", async (req, res) => {
  try {
    const learners = await learnerDetailModel.find({ role: "learner" }).lean();
    const assignments = await LearnerCourseAssign.find()
      .populate("courseId", "_id title period")
      .populate("educatorId", "username _id")
      .lean();

    const payments = await Payment.find({ status: "success" }).populate("courseId", "title").lean();

    const learnersWithData = learners.map((learner) => {
      // Assigned courses
      const learnerAssignments = assignments.filter(
        (a) => a.learnerId.toString() === learner._id.toString()
      );

      // Purchased courses
      const learnerPurchases = payments.filter(
        (p) => p.userId.toString() === learner._id.toString()
      );

      return {
        ...learner,
        assignedCourses: learnerAssignments.map((a) => ({
          _id: a._id,
          courseId: a.courseId,
          educatorId: a.educatorId,
          joinDate: a.joinDate,
          endDate: a.endDate,
        })),
        purchases: learnerPurchases.map((p) => ({
          _id: p._id,
          courseId: p.courseId,
        })),
      };
    });

    res.json(learnersWithData);
  } catch (err) {
    console.error("Learners Fetch Error:", err);
    res.status(500).json({ message: err.message });
  }
});

// 🔹 Get all educators
router.get("/educators", async (req, res) => {
  try {
    const educators = await learnerDetailModel.find({ role: "educator" });
    res.json(educators);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 🔹 Get all courses assigned to a specific educator
router.get("/educators/:educatorId/courses", async (req, res) => {
  try {
    const { educatorId } = req.params;

    const assignedCourses = await LearnerCourseAssign.find({ educatorId })
      .populate("courseId", "title period")  // only get course details
      .populate("learnerId","username _id")
      .lean();

    // extract only unique courses (in case same educator assigned multiple learners to same course)
    const uniqueCourses = [];
    const seen = new Set();

    assignedCourses.forEach((a) => {
      if (a.courseId && !seen.has(a.courseId._id.toString())) {
        seen.add(a.courseId._id.toString());
        uniqueCourses.push(a.courseId);
      }
    });

    res.json(uniqueCourses);
  } catch (err) {
    console.error("Educator Courses Fetch Error:", err);
    res.status(500).json({ message: err.message });
  }
});

// 🔹 Assign course + educator to learner
router.post("/assign", async (req, res) => {
  try {
    const { learnerId, courseId, educatorId, joinDate, endDate } = req.body;

    const assign = new LearnerCourseAssign({
      learnerId,
      courseId,
      educatorId,
      joinDate,
      endDate,
    });

    await assign.save();

    res.status(201).json({ message: "Assigned successfully", assign });
  } catch (err) {
    res.status(500).json({ message: "Error assigning course", error: err.message });
  }
});

// PUT /api/assign/assign/:id
router.put("/assign/:id", async (req, res) => {
  const { educatorId, joinDate, endDate } = req.body;
  try {
    const updated = await LearnerCourseAssign.findByIdAndUpdate(req.params.id, {
      educatorId,
      joinDate,
      endDate
    }, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: "Error updating assignment", error: err });
  }
});

// DELETE /api/assign/assign/:id
router.delete("/assign/:id", async (req, res) => {
  try {
    await LearnerCourseAssign.findByIdAndDelete(req.params.id);
    res.json({ message: "Assignment deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Error deleting assignment", error: err });
  }
});

/* educator page la learner details get panna */
router.get("/educator/:educatorId/students", async (req, res) => {
  try {
    const { educatorId } = req.params;

    const assignedStudents = await LearnerCourseAssign.find({ educatorId })
      .populate("learnerId", "username email mobile")
      .populate("courseId", "title");

    res.json(assignedStudents);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
});

module.exports = router;
