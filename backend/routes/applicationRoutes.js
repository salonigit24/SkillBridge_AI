const express = require("express");
const router = express.Router();
const { applyToJob, getMyApplications } = require("../controllers/applicationController");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

router.use(protect, authorizeRoles("student"));

router.post("/:jobId", applyToJob);
router.get("/my", getMyApplications);

module.exports = router;
