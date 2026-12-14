const mongoose = require("mongoose");

const detailedSkillSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, default: "Technical" },
  experienceLevel: { type: String, enum: ["Beginner", "Intermediate", "Advanced"], default: "Intermediate" },
  rating: { type: Number, min: 1, max: 5, default: 3 },
});

const projectSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  techStack: [String],
  link: String,
  githubLink: String,
  liveDemo: String,
  duration: String,
  status: { type: String, enum: ["Completed", "In Progress", "Planned"], default: "Completed" },
  image: String,
});

const certificationSchema = new mongoose.Schema({
  title: { type: String, required: true },
  issuer: String,
  year: Number,
  credentialId: String,
  credentialUrl: String,
  pdfUrl: String,
});

const mockInterviewSchema = new mongoose.Schema({
  topic: { type: String, required: true },
  question: { type: String, required: true },
  answer: { type: String, required: true },
  score: { type: Number, required: true },
  maxScore: { type: Number, default: 10 },
  difficulty: { type: String, default: "Medium" },
  feedback: String,
  strengths: [String],
  areasForImprovement: [String],
  missingKeywords: [String],
  idealAnswer: String,
  createdAt: { type: Date, default: Date.now },
});

const studentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    rollNumber: String,
    college: { type: String, default: "" },
    branch: { type: String, default: "" },
    graduationYear: { type: Number, default: 2026 },
    cgpa: { type: Number, default: 0 },
    phone: { type: String, default: "" },
    location: { type: String, default: "" },
    linkedin: { type: String, default: "" },
    github: { type: String, default: "" },
    portfolio: { type: String, default: "" },
    profilePicture: { type: String, default: "" },
    skills: [{ type: String }],
    detailedSkills: [detailedSkillSchema],
    projects: [projectSchema],
    certifications: [certificationSchema],
    resumeUrl: String,
    resumeAnalysis: {
      score: Number,
      atsScore: Number,
      skillsFound: [String],
      technicalSkills: [String],
      softSkills: [String],
      missingKeywords: [String],
      suggestions: [String],
    },
    verifiedSkills: [{ type: String }],
    latestSkillGap: {
      job: { type: mongoose.Schema.Types.ObjectId, ref: "Job" },
      jobTitle: String,
      companyName: String,
      matchedSkills: [String],
      missingSkills: [String],
      matchPercentage: Number,
      readinessStatus: String,
      analyzedAt: { type: Date, default: Date.now },
    },
    codingProgress: {
      solvedProblems: [{ type: mongoose.Schema.Types.ObjectId, ref: "CodingQuestion" }],
      attemptedCount: { type: Number, default: 0 },
    },
    placementReadinessScore: { type: Number, default: 0 },
    readinessBreakdown: {
      skillMatch: { type: mongoose.Schema.Types.Mixed },
      assessments: { type: mongoose.Schema.Types.Mixed },
      codingPractice: { type: mongoose.Schema.Types.Mixed },
      mockInterview: { type: mongoose.Schema.Types.Mixed },
      roadmap: { type: mongoose.Schema.Types.Mixed },
      status: { type: String, default: "Needs Initial Assessment" },
      recommendations: [{ type: String }],
    },
    mockInterviews: [mockInterviewSchema],
    isPlaced: { type: Boolean, default: false },
    savedJobs: [{ type: mongoose.Schema.Types.ObjectId, ref: "Job" }],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Student", studentSchema);
