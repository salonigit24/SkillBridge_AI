const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    job: { type: mongoose.Schema.Types.ObjectId, ref: "Job", required: true },
    status: {
      type: String,
      enum: [
        "applied",
        "Applied",
        "under-review",
        "Under Review",
        "shortlisted",
        "Shortlisted",
        "interview-scheduled",
        "Interview Scheduled",
        "rejected",
        "Rejected",
        "selected",
        "Selected",
      ],
      default: "Applied",
    },
    interview: {
      scheduledAt: Date,
      mode: { type: String, enum: ["online", "offline"], default: "online" },
      notes: String,
    },
    skillMatchPercentage: { type: Number, default: 0 },
  },
  { timestamps: true }
);

applicationSchema.index({ student: 1, job: 1 }, { unique: true });

module.exports = mongoose.model("Application", applicationSchema);
