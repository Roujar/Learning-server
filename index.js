require('dotenv').config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const passwordRoutes = require("./routes/passwordRoutes");
const userRoutes = require("./routes/userRoutes");
const courseRoutes = require("./routes/courseRoutes");
const assignRoutes = require("./routes/assignRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const myCoursesRoutes = require("./routes/myCoursesRoutes")
const planRoutes = require("./routes/planRoutes");
const quizRoutes = require("./routes/quizRoutes");
const assignmentRoutes = require("./routes/assignmentRoutes")
const submissionRoutes = require("./routes/submissionRoutes")
const quizResultRoutes = require("./routes/quizResultRoutes");
const sessionNotesRoutes = require("./routes/sessionNotesRoutes")
const learningPlanRoutes = require("./routes/learningPlanRoutes")



const app = express();
app.use(express.json());
app.use(cors());

const PORT = process.env.PORT || 5000;

// ----------------- MongoDB -----------------
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.log("MongoDB connection error:", err));

// ----------------- Routes -----------------
app.use("/auth", authRoutes);
app.use("/password", passwordRoutes);
app.use("/api/user", userRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/assign", assignRoutes);
app.use("/api/payments", paymentRoutes);
app.use('/api/mycourses', myCoursesRoutes)
app.use("/api/plan", planRoutes)
app.use("/api/assignments", assignmentRoutes);
app.use("/api/submissions", submissionRoutes)
app.use("/api/quiz", quizRoutes);
app.use("/api/quizresult", quizResultRoutes);
app.use("/api/sessionnotes", sessionNotesRoutes)
app.use("/api/learningplans", learningPlanRoutes);

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
