const mongoose = require("mongoose");

const skillSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    category: {
      type: String,
      enum: [
        "Frontend",
        "Backend",
        "Fullstack",
        "Database",
        "AI/ML & Data Science",
        "DevOps & Cloud",
        "Core CS & Algorithms",
        "Mobile Development",
        "Testing & Security",
        "Soft Skills",
      ],
      default: "Frontend",
    },
    description: { type: String },
    demandLevel: { type: String, enum: ["High", "Medium", "Emerging"], default: "High" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Skill", skillSchema);
