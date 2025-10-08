const mongoose = require("mongoose");

const submissionSchema = new mongoose.Schema({
  assignmentId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "Assignment", 
    required: true 
  },
  studentId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "learnerdetail", 
    required: true 
  },
  driveLink: { type: String, required: true },
  submittedAt: { type: Date, default: Date.now },

  // Allowed values: "Review" (default), "Pass", "Fail"
  status: { 
    type: String, 
    enum: ["Review", "Passed", "Failed"], 
    default: "Review" 
  },

  marks: { 
    type: Number, 
    default: null 
  },

  totalMarks: { 
    type: Number, 
    default: null 
  }
  
});

module.exports = mongoose.model("Submission", submissionSchema);
