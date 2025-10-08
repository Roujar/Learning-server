const express = require("express");
const router = express.Router();
const Payment = require("../model/Payment");
const Razorpay = require("razorpay");
const crypto = require("crypto");

// Razorpay instance
const razorpay = new Razorpay({
  key_id: "rzp_test_RIMmOEXXHEZ7Fw",
  key_secret: "cRjCdY5deCwv48qOHHBWnTfC"
});

// ----------------- Payments -----------------

// GET all payments (for coordinator)
router.get("/", async (req, res) => {
  try {
    const payments = await Payment.find()
      .populate("userId", "username email mobile role")
      .populate("courseId", "title period")
      .lean();

    const validPayments = payments.filter(p => p.userId && p.courseId);
    res.json(validPayments);
  } catch (error) {
    console.error("GET /api/payments error:", error);
    res.status(500).json({ error: "Something went wrong" });
  }
});

// GET payments for a user
router.get("/user/:userId", async (req, res) => {
  try {
    const payments = await Payment.find({ userId: req.params.userId })
      .populate("userId", "username email mobile role")
      .populate("courseId", "title period")
      .lean();

    const validPayments = payments.filter(p => p.userId && p.courseId);
    res.json(validPayments);
  } catch (error) {
    console.error("GET /api/payments/user/:userId error:", error);
    res.status(500).json({ error: "Something went wrong" });
  }
});

// GET purchased courses for a user
router.get("/mycourses/:userId", async (req, res) => {
  try {
    const payments = await Payment.find({ userId: req.params.userId })
      .populate("courseId", "title image author _id period") // course details include
      .populate("userId","username _id");

    res.json(payments);
  } catch (err) {
    res.status(500).json({ message: "Error fetching purchased courses", error: err });
  }
});

// Create Razorpay order
router.post("/create-order", async (req, res) => {
  const { amount } = req.body;
  const options = {
    amount: amount * 100,
    currency: "INR",
    receipt: "receipt_" + Math.random().toString(36).substring(2)
  };
  try {
    const order = await razorpay.orders.create(options);
    res.json(order);
  } catch (error) {
    console.error("Order creation error:", error);
    res.status(500).json({ error: "Something went wrong" });
  }
});

// Verify Razorpay payment
router.post("/verify-payment", async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, userId, courseId, amount } = req.body;

  const hmac = crypto.createHmac('sha256', "cRjCdY5deCwv48qOHHBWnTfC");
  hmac.update(razorpay_order_id + "|" + razorpay_payment_id);
  const generated_signature = hmac.digest('hex');

  if (generated_signature === razorpay_signature) {
    try {
      const payment = new Payment({
        userId,
        courseId,
        razorpay_order_id,
        razorpay_payment_id,
        amount,
        status: "success"
      });
      await payment.save();

      res.json({ status: "success" });
    } catch (error) {
      console.error("Saving payment error:", error);
      res.status(500).json({ status: "failed", message: "Database error" });
    }
  } else {
    res.status(400).json({ status: "failed", message: "Invalid signature" });
  }
});

module.exports = router;
