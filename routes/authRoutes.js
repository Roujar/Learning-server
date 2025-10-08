const express = require("express");
const router = express.Router();
const learnerDetailModel = require("../model/learnerDetail");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Signup
router.post("/signup", async (req, res) => {
  try {
    const { username, email, password, mobile, role } = req.body;
    const existingUser = await learnerDetailModel.findOne({ email });
    if (existingUser) return res.json("user exists");

    const hashedPassword = await bcrypt.hash(password, 10);
    await learnerDetailModel.create({ username, email, password: hashedPassword, mobile, role });

    return res.json("success");
  } catch (err) {
    console.error("Signup error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// Login
router.post("/login", async (req, res) => {
  try {
    const email = req.body.email.trim().toLowerCase();
    const password = req.body.password.trim();

    const user = await learnerDetailModel.findOne({ email });
    if (!user) return res.json({ status: "user not found" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.json({ status: "incorrect password" });

    const token = jwt.sign({ id: user._id }, "secretKey", { expiresIn: "1d" });

    return res.json({
      status: "success",
      token: token,   // ✅ token key name must be 'token'
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        mobile: user.mobile,
        role: user.role
      }
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ status: "error", message: "Server error" });
  }
});

module.exports = router;
