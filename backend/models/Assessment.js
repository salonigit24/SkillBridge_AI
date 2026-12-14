const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema({
  questionText: { type: String, required: true },
  options: [{ type: String, required: true }],
  correctAnswerIndex: { type: Number, required: true },
  skillTag: String,
  explanation: String,
});

const assessmentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    type: { type: String, enum: ["skill", "coding", "aptitude"], default: "skill" },
    category: {
      type: String,
      enum: ["Java", "Python", "C++", "SQL", "React", "Node.js", "JavaScript", "HTML/CSS", "Aptitude", "DSA", "Other"],
      default: "JavaScript",
    },
    skillTags: [String],
    durationMinutes: { type: Number, default: 20 },
    passingScorePercentage: { type: Number, default: 60 },
    questions: [questionSchema],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Assessment", assessmentSchema);

