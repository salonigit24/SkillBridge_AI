const mongoose = require("mongoose");

const assessmentResultSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    assessment: { type: mongoose.Schema.Types.ObjectId, ref: "Assessment", required: true },
    score: { type: Number, required: true },
    maxScore: { type: Number, required: true },
    percentage: Number,
    passed: { type: Boolean, default: false },
    answers: [Number],
    detailedReview: [
      {
        questionText: String,
        options: [String],
        selectedOption: Number,
        correctOption: Number,
        isCorrect: Boolean,
        explanation: String,
      },
    ],
    skillsVerified: [String],
    submittedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model("AssessmentResult", assessmentResultSchema);

