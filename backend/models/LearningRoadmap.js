const mongoose = require("mongoose");

const learningResourceSchema = new mongoose.Schema({
  title: { type: String, required: true },
  url: { type: String, required: true },
  type: { type: String, default: "Documentation" },
});

const roadmapItemSchema = new mongoose.Schema({
  skill: { type: String, required: true },
  title: String,
  description: String,
  topics: [{ type: String }],
  learningResources: [learningResourceSchema],
  duration: { type: String, default: "5 days" },
  status: {
    type: String,
    enum: ["Not Started", "In Progress", "Completed"],
    default: "Not Started",
  },
  progress: { type: Number, default: 0, min: 0, max: 100 },
  isCompleted: { type: Boolean, default: false },
  priority: { type: String, enum: ["high", "medium", "low"], default: "medium" },
  recommendationType: { type: String, default: "course" },
  resourceUrl: String,
});

const learningRoadmapSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    basedOnJob: { type: mongoose.Schema.Types.ObjectId, ref: "Job" },
    jobTitle: String,
    companyName: String,
    items: [roadmapItemSchema],
    overallProgress: { type: Number, default: 0 },
    isCompleted: { type: Boolean, default: false },
    generatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model("LearningRoadmap", learningRoadmapSchema);
