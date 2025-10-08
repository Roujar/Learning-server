const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const learnerDetailModel = require("../model/learnerDetail");
const LearnerCourseAssign = require("../model/LearnerCourseAssign");
const jwt = require("jsonwebtoken");

// Middleware to verify token
const verifyToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  if (!authHeader) {
    return res.status(401).json({ message: "No authorization header" });
  }
  const token = authHeader.split(" ")[1];
  if (!token) {
    return res.status(401).json({ message: "Token missing" });
  }
  try {
    const decoded = jwt.verify(token, "secretKey"); // ✅ same key as login
    req.userId = decoded.id;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid token" });
  }
};

// Update user details
router.put("/:id", verifyToken, async (req, res) => {
  try {
    const userId = req.params.id;
    const { username, email, mobile, role } = req.body;

    const user = await learnerDetailModel.findByIdAndUpdate(
      userId,
      { username, email, mobile, role },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ status: "error", message: "User not found" });
    }

    res.json({ status: "success", user });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
});

router.get("/username/:username", async (req, res) => {
  try {
    const user = await learnerDetailModel.findOne({ username: req.params.username });
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});


module.exports = router;
