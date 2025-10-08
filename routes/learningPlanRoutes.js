const express = require("express");
const router = express.Router();
const LearningPlan = require("../model/LearningPlan");

// ➕ Create Learning Plan
router.post("/", async (req, res) => {
  try {
    const { educatorId, courseId, module, week, sessions } = req.body;
    const plan = new LearningPlan({ educatorId, courseId, module, week, sessions });
    await plan.save();
    res.status(201).json(plan.toObject()); // 👈 fix here
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 📖 Get all Learning Plans
router.get("/", async (req, res) => {
  try {
    const plans = await LearningPlan.find()
      .populate("educatorId", "username email")
      .populate("courseId", "title");
    res.json(plans);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/educator/:educatorId", async (req, res) => {
  try {
    const plans = await LearningPlan.find({ educatorId: req.params.educatorId })
      .populate("educatorId", "username email")
      .populate("courseId", "title");  // 🔹 Important: populate title here
    res.json(plans);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// 📖 Get Learning Plan by ID
router.get("/:id", async (req, res) => {
  try {
    const plan = await LearningPlan.findById(req.params.id)
      .populate("educatorId", "username email")
      .populate("courseId", "title");
    if (!plan) return res.status(404).json({ error: "Learning Plan not found" });
    res.json(plan);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✏️ Update Learning Plan
// ✏️ Update Learning Plan
router.put("/:id", async (req, res) => {
  try {
    const updated = await LearningPlan.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    )
    .populate("courseId", "title")    // 🔹 populate course title
    .populate("educatorId", "username email"); // optional

    if (!updated) return res.status(404).json({ error: "Learning Plan not found" });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// ❌ Delete Learning Plan
router.delete("/:id", async (req, res) => {
  try {
    const deleted = await LearningPlan.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Learning Plan not found" });
    res.json({ message: "Learning Plan deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
