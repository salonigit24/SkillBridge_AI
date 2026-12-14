const mongoose = require("mongoose");

const skillGapReportSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    job: { type: mongoose.Schema.Types.ObjectId, ref: "Job" },
    matchedSkills: [String],
    missingSkills: [String],
    matchPercentage: Number,
    generatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model("SkillGapReport", skillGapReportSchema);
