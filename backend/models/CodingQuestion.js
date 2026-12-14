const mongoose = require("mongoose");

const sampleTestCaseSchema = new mongoose.Schema({
  input: String,
  output: String,
  explanation: String,
});

const codingQuestionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    topic: {
      type: String,
      enum: ["Arrays", "Strings", "Linked List", "Trees", "Graphs", "Dynamic Programming"],
      required: true,
    },
    difficulty: {
      type: String,
      enum: ["Easy", "Medium", "Hard"],
      default: "Easy",
    },
    problemStatement: { type: String, required: true },
    inputFormat: String,
    outputFormat: String,
    constraints: String,
    sampleTestCases: [sampleTestCaseSchema],
    hiddenTestCases: [{ input: String, output: String }],
    starterCode: {
      javascript: String,
      python: String,
      java: String,
      cpp: String,
    },
    tags: [String],
  },
  { timestamps: true }
);

module.exports = mongoose.model("CodingQuestion", codingQuestionSchema);
