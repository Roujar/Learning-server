const mongoose = require("mongoose");

// Single session schema
const SessionSchema = new mongoose.Schema({
  topic: { type: String, required: true },
  sessionType: { type: String, required: true },
  date: { type: Date, required: true },
  educatorName: { type: String, required: true },
  status: { type: String, default: "Pending" },
});

// Pre-save hook: auto update status based on date
SessionSchema.pre("save", function (next) {
  const today = new Date();
  if (this.date <= today) {
    this.status = "Completed";
  } else {
    this.status = "Pending";
  }
  next();
});

const SessionNotesSchema = new mongoose.Schema({
  purchaseId: { type: mongoose.Schema.Types.ObjectId, ref: "Payment", required: true }, // link to learner purchase
  educatorId: { type: mongoose.Schema.Types.ObjectId, ref: "learnerdetail", required: true },
  module: { type: String, required: true },
  week: { type: String, required: true },
  sessions: [SessionSchema],
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("SessionNotes", SessionNotesSchema);
