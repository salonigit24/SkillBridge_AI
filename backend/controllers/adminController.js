const User = require("../models/User");
const Company = require("../models/Company");
const Job = require("../models/Job");
const Assessment = require("../models/Assessment");
const Application = require("../models/Application");
const Student = require("../models/Student");
const Skill = require("../models/Skill");

// @desc Get all users
// @route GET /api/admin/users
const getUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Activate/deactivate a user
// @route PUT /api/admin/users/:id/status
const updateUserStatus = async (req, res) => {
  try {
    const { isActive } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive },
      { new: true }
    ).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Change user role
// @route PUT /api/admin/users/:id/role
const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    if (!["student", "recruiter", "placementOfficer", "admin"].includes(role)) {
      return res.status(400).json({ message: "Invalid role specified" });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    ).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Delete a user
// @route DELETE /api/admin/users/:id
const deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "User removed successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get all companies
// @route GET /api/admin/companies
const getCompanies = async (req, res) => {
  try {
    const companies = await Company.find().sort({ createdAt: -1 });
    res.json(companies);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get all jobs
// @route GET /api/admin/jobs
const getAllJobs = async (req, res) => {
  try {
    const jobs = await Job.find().populate("company", "name").sort({ createdAt: -1 });
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Close/remove a job
// @route PUT /api/admin/jobs/:id/status
const updateJobStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const job = await Job.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!job) return res.status(404).json({ message: "Job not found" });
    res.json(job);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get all assessments
// @route GET /api/admin/assessments
const getAllAssessments = async (req, res) => {
  try {
    const assessments = await Assessment.find().sort({ createdAt: -1 });
    res.json(assessments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get platform statistics overview
// @route GET /api/admin/stats
const getAdminStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalStudents,
      totalRecruiters,
      totalJobs,
      totalApplications,
      totalAssessments,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: "student" }),
      User.countDocuments({ role: "recruiter" }),
      Job.countDocuments(),
      Application.countDocuments(),
      Assessment.countDocuments(),
    ]);

    res.json({
      totalUsers,
      totalStudents,
      totalRecruiters,
      totalJobs,
      totalApplications,
      totalAssessments,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Skills catalog management
// @route GET /api/admin/skills
const getSkills = async (req, res) => {
  try {
    const skills = await Skill.find().sort({ category: 1, name: 1 });
    res.json(skills);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Add skill to catalog
// @route POST /api/admin/skills
const createSkill = async (req, res) => {
  try {
    const { name, category, description, demandLevel } = req.body;
    if (!name) return res.status(400).json({ message: "Skill name is required" });

    const exists = await Skill.findOne({ name: new RegExp(`^${name.trim()}$`, "i") });
    if (exists) return res.status(400).json({ message: "Skill already exists in catalog" });

    const skill = await Skill.create({
      name: name.trim(),
      category: category || "Frontend",
      description,
      demandLevel: demandLevel || "High",
    });

    res.status(201).json(skill);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Delete skill from catalog
// @route DELETE /api/admin/skills/:id
const deleteSkill = async (req, res) => {
  try {
    await Skill.findByIdAndDelete(req.params.id);
    res.json({ message: "Skill removed from catalog" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getUsers,
  updateUserStatus,
  updateUserRole,
  deleteUser,
  getCompanies,
  getAllJobs,
  updateJobStatus,
  getAllAssessments,
  getAdminStats,
  getSkills,
  createSkill,
  deleteSkill,
};
