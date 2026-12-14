const express = require("express");
const router = express.Router();
const {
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
} = require("../controllers/adminController");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

router.use(protect, authorizeRoles("admin"));

router.get("/stats", getAdminStats);
router.get("/users", getUsers);
router.put("/users/:id/status", updateUserStatus);
router.put("/users/:id/role", updateUserRole);
router.delete("/users/:id", deleteUser);

router.get("/companies", getCompanies);
router.get("/jobs", getAllJobs);
router.put("/jobs/:id/status", updateJobStatus);
router.get("/assessments", getAllAssessments);

router.get("/skills", getSkills);
router.post("/skills", createSkill);
router.delete("/skills/:id", deleteSkill);

module.exports = router;
