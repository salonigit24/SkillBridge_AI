const Job = require("../models/Job");
const Student = require("../models/Student");

// @desc Get all open jobs (with rich filters & search)
// @route GET /api/jobs
const getJobs = async (req, res) => {
  try {
    const { branch, jobType, minSalary, location, remote, skill, search } = req.query;
    const filter = { status: "open" };

    if (branch) filter["eligibility.branches"] = branch;
    if (jobType && jobType !== "All") filter.jobType = jobType;
    if (minSalary) filter["salary.min"] = { $gte: Number(minSalary) };
    if (location && location !== "All") filter.location = { $regex: location, $options: "i" };
    if (remote === "true") filter.isRemote = true;
    if (skill) filter.requiredSkills = { $in: [new RegExp(skill, "i")] };

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { requiredSkills: { $in: [new RegExp(search, "i")] } },
      ];
    }

    const jobs = await Job.find(filter)
      .populate("company", "name industry isVerified website")
      .sort({ createdAt: -1 });

    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get single job by id
// @route GET /api/jobs/:id
const getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate("company", "name industry isVerified website description");
    if (!job) return res.status(404).json({ message: "Job not found" });
    res.json(job);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Toggle saving a job for later
// @route POST /api/jobs/:id/save
const toggleSaveJob = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ message: "Student not found" });

    const jobId = req.params.id;
    const index = (student.savedJobs || []).findIndex((id) => id.toString() === jobId);

    if (index > -1) {
      student.savedJobs.splice(index, 1);
    } else {
      student.savedJobs.push(jobId);
    }

    await student.save();
    res.json({ savedJobs: student.savedJobs });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getJobs, getJobById, toggleSaveJob };

