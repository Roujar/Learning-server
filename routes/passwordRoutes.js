const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const learnerDetailModel = require("../model/learnerDetail");

const router = express.Router();

router.post("/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;
    const user = await learnerDetailModel.findOne({ email });

    if (!user) return res.json({ status: "user not found" });

    const token = jwt.sign({ id: user._id }, "secretKey", { expiresIn: "15m" });

    return res.json({
      status: "success",
      message: "Reset link generated",
      resetLink: `http://localhost:5173/reset-password/${token}`
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: "error", message: "Server error" });
  }
});

router.post("/reset-password/:token", async (req, res) => {
  try {
    console.log("📩 Body:", req.body);
    console.log("🪪 Token param:", req.params.token);

    const decoded = jwt.verify(req.params.token, "secretKey");
    console.log("🔑 Decoded token:", decoded);

    const user = await learnerDetailModel.findById(decoded.id);
    console.log("👤 User found:", user);

    if (!user) return res.json({ status: "invalid user" });

    const hashedPassword = await bcrypt.hash(req.body.newPassword, 10);
    user.password = hashedPassword;
    await user.save();

    return res.json({ status: "success", message: "Password updated" });
  } catch (err) {
    console.error("❌ Reset Password Error:", err);
    if (err.name === "TokenExpiredError") {
      return res.status(400).json({ status: "error", message: "Token expired" });
    }
    if (err.name === "JsonWebTokenError") {
      return res.status(400).json({ status: "error", message: "Invalid token" });
    }
    res.status(500).json({ status: "error", message: "Server error" });
  }
});


module.exports = router;
