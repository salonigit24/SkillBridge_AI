const express = require("express");
const router = express.Router();
const { getJobs, getJobById, toggleSaveJob } = require("../controllers/jobController");
const { protect } = require("../middleware/authMiddleware");

router.get("/", protect, getJobs);
router.get("/:id", protect, getJobById);
router.post("/:id/save", protect, toggleSaveJob);

module.exports = router;

