const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
  {
    company: { type: mongoose.Schema.Types.ObjectId, ref: "Company", required: true },
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true },
    description: String,
    requiredSkills: [{ type: String, required: true }],
    eligibility: {
      minCGPA: Number,
      branches: [String],
      graduationYear: [Number],
    },
    salary: {
      min: Number,
      max: Number,
      currency: { type: String, default: "INR" },
    },
    location: String,
    isRemote: { type: Boolean, default: false },
    jobType: { type: String, enum: ["full-time", "internship", "part-time"], default: "full-time" },
    experience: { type: String, default: "Fresher / 0-1 Years" },
    stipend: String,
    duration: String,
    deadline: Date,
    minReadinessScore: { type: Number, default: 0 },
    status: { type: String, enum: ["open", "closed"], default: "open" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Job", jobSchema);

