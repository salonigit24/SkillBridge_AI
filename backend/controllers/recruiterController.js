const Job = require("../models/Job");
const Recruiter = require("../models/Recruiter");
const Application = require("../models/Application");
const Student = require("../models/Student");
const { createNotification } = require("./notificationController");

// @desc Post a new job
// @route POST /api/recruiters/jobs
const postJob = async (req, res) => {
  try {
    const recruiter = await Recruiter.findOne({ user: req.user._id });
    if (!recruiter) return res.status(404).json({ message: "Recruiter profile not found" });

    const job = await Job.create({
      ...req.body,
      company: recruiter.company,
      postedBy: req.user._id,
    });

    res.status(201).json(job);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get jobs posted by the logged-in recruiter
// @route GET /api/recruiters/jobs
const getMyJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ postedBy: req.user._id }).sort({ createdAt: -1 });
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Update a job
// @route PUT /api/recruiters/jobs/:id
const updateJob = async (req, res) => {
  try {
    const job = await Job.findOneAndUpdate(
      { _id: req.params.id, postedBy: req.user._id },
      { ...req.body },
      { new: true }
    );
    if (!job) return res.status(404).json({ message: "Job not found or unauthorized" });
    res.json(job);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Delete a job
// @route DELETE /api/recruiters/jobs/:id
const deleteJob = async (req, res) => {
  try {
    const job = await Job.findOneAndDelete({ _id: req.params.id, postedBy: req.user._id });
    if (!job) return res.status(404).json({ message: "Job not found or unauthorized" });
    res.json({ message: "Job deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc View applications + skill reports for a job
// @route GET /api/recruiters/jobs/:jobId/applications
const getJobApplications = async (req, res) => {
  try {
    const applications = await Application.find({ job: req.params.jobId })
      .populate({
        path: "student",
        populate: { path: "user", select: "name email" },
      })
      .populate("job", "title requiredSkills");

    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get candidate full profile
// @route GET /api/recruiters/candidates/:studentId
const getCandidateProfile = async (req, res) => {
  try {
    const student = await Student.findById(req.params.studentId).populate("user", "name email");
    if (!student) return res.status(404).json({ message: "Candidate profile not found" });
    res.json(student);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Shortlist / update application status
// @route PUT /api/recruiters/applications/:id/status
const updateApplicationStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const application = await Application.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    )
      .populate({
        path: "student",
        populate: { path: "user", select: "_id name email" },
      })
      .populate("job", "title");

    if (!application) return res.status(404).json({ message: "Application not found" });

    // Send notification to student
    if (application.student?.user?._id) {
      await createNotification(
        application.student.user._id,
        `Application Status: ${application.job?.title || "Job"}`,
        `Your application status has been updated to "${status}".`,
        "application",
        "/student/jobs"
      );
    }

    res.json(application);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Schedule interview
// @route PUT /api/recruiters/applications/:id/interview
const scheduleInterview = async (req, res) => {
  try {
    const { scheduledAt, mode, notes } = req.body;
    const application = await Application.findByIdAndUpdate(
      req.params.id,
      {
        status: "interview-scheduled",
        interview: { scheduledAt, mode, notes },
      },
      { new: true }
    )
      .populate({
        path: "student",
        populate: { path: "user", select: "_id name email" },
      })
      .populate("job", "title");

    if (!application) return res.status(404).json({ message: "Application not found" });

    // Send notification to student
    if (application.student?.user?._id) {
      await createNotification(
        application.student.user._id,
        `Interview Scheduled: ${application.job?.title || "Job"}`,
        `An interview has been scheduled on ${new Date(scheduledAt).toLocaleString()} (${mode}). Notes: ${notes || "Check email or dashboard for meeting details."}`,
        "interview",
        "/student/jobs"
      );
    }

    res.json(application);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  postJob,
  getMyJobs,
  updateJob,
  deleteJob,
  getJobApplications,
  getCandidateProfile,
  updateApplicationStatus,
  scheduleInterview,
};
