const express = require("express");
const router = express.Router();
const {
  getAssessments,
  getAssessmentById,
  submitAssessment,
  getMyResults,
  getLeaderboard,
  createAssessment,
} = require("../controllers/assessmentController");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

router.use(protect);

router.get("/", getAssessments);
router.get("/leaderboard", getLeaderboard);
router.get("/my-results", authorizeRoles("student"), getMyResults);
router.get("/:id", getAssessmentById);
router.post("/:id/submit", authorizeRoles("student"), submitAssessment);
router.post("/", authorizeRoles("admin", "placementOfficer"), createAssessment);

module.exports = router;

