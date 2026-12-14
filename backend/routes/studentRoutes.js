const express = require("express");
const router = express.Router();
const {
  getProfile,
  updateProfile,
  addSkill,
  updateSkill,
  deleteSkill,
  addProject,
  updateProject,
  deleteProject,
  addCertification,
  updateCertification,
  deleteCertification,
  uploadResume,
  getSkillGap,
  getRoadmap,
  generateRoadmapFromSkillGap,
  updateRoadmapItem,
  getReadinessScore,
  getRecommendedJobs,
  getDashboardStats,
  evaluateMockInterview,
  getMockInterviewHistory,
  assistantChat,
} = require("../controllers/studentController");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");
const upload = require("../utils/upload");

router.use(protect, authorizeRoles("student"));

// Profile
router.get("/profile", getProfile);
router.put("/profile", updateProfile);
router.post("/resume", upload.single("resume"), uploadResume);
router.get("/dashboard-stats", getDashboardStats);

// Skills CRUD
router.post("/skills", addSkill);
router.put("/skills/:id", updateSkill);
router.delete("/skills/:id", deleteSkill);

// Projects CRUD
router.post("/projects", addProject);
router.put("/projects/:id", updateProject);
router.delete("/projects/:id", deleteProject);

// Certifications CRUD
router.post("/certifications", addCertification);
router.put("/certifications/:id", updateCertification);
router.delete("/certifications/:id", deleteCertification);

// Skill Gap Analysis
router.get("/skill-gap/:jobId", getSkillGap);

// Learning Roadmap
router.get("/roadmap", getRoadmap);
router.get("/roadmap/:jobId", getRoadmap);
router.post("/roadmap/generate", generateRoadmapFromSkillGap);
router.put("/roadmap/:roadmapId/items/:itemId", updateRoadmapItem);
router.put("/roadmap/:roadmapId/items/:itemId/progress", updateRoadmapItem);

// Readiness & Recommendations
router.get("/readiness-score", getReadinessScore);
router.get("/recommended-jobs", getRecommendedJobs);

// Mock Interview & AI Assistant Copilot
router.get("/mock-interview/history", getMockInterviewHistory);
router.post("/mock-interview/evaluate", evaluateMockInterview);
router.post("/assistant-chat", assistantChat);

module.exports = router;
