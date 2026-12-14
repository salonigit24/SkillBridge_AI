const Application = require("../models/Application");
const Student = require("../models/Student");
const Job = require("../models/Job");
const { analyzeSkillGap } = require("../utils/skillEvaluator");

// @desc Student applies to a job
// @route POST /api/applications/:jobId
const applyToJob = async (req, res) => {
  try {
    let student = await Student.findOne({ user: req.user._id });
    if (!student) {
      student = await Student.create({
        user: req.user._id,
        skills: [],
        detailedSkills: [],
      });
    }

    const job = await Job.findById(req.params.jobId).populate("company", "name");
    if (!job) return res.status(404).json({ message: "Job not found" });

    // Check for duplicate application
    const existing = await Application.findOne({ student: student._id, job: job._id });
    if (existing) {
      return res.status(400).json({ message: "You have already applied for this position." });
    }

    // Compute rule-based skill match percentage
    const gap = analyzeSkillGap(student.skills || [], job.requiredSkills || []);
    const skillMatchPercentage = gap.matchPercentage;

    const application = await Application.create({
      student: student._id,
      job: job._id,
      status: "Applied",
      skillMatchPercentage,
    });

    res.status(201).json({
      message: "Application submitted successfully.",
      application,
      skillMatchPercentage,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: "You have already applied for this position." });
    }
    res.status(500).json({ message: error.message });
  }
};

// @desc Get logged-in student's applications
// @route GET /api/applications/my
const getMyApplications = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.json([]);

    const applications = await Application.find({ student: student._id })
      .populate({
        path: "job",
        populate: { path: "company", select: "name industry isVerified website" },
      })
      .sort({ createdAt: -1 });

    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { applyToJob, getMyApplications };
