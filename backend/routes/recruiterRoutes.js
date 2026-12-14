const express = require("express");
const router = express.Router();
const {
  postJob,
  getMyJobs,
  updateJob,
  deleteJob,
  getJobApplications,
  getCandidateProfile,
  updateApplicationStatus,
  scheduleInterview,
} = require("../controllers/recruiterController");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

router.use(protect, authorizeRoles("recruiter"));

router.post("/jobs", postJob);
router.get("/jobs", getMyJobs);
router.put("/jobs/:id", updateJob);
router.delete("/jobs/:id", deleteJob);
router.get("/jobs/:jobId/applications", getJobApplications);
router.get("/candidates/:studentId", getCandidateProfile);
router.put("/applications/:id/status", updateApplicationStatus);
router.put("/applications/:id/interview", scheduleInterview);

module.exports = router;
