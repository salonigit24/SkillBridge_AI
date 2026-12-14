const express = require("express");
const router = express.Router();
const {
  getDrives,
  createDrive,
  deleteDrive,
} = require("../controllers/placementDriveController");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

router.use(protect);

router.get("/", getDrives);
router.post("/", authorizeRoles("placementOfficer", "admin"), createDrive);
router.delete("/:id", authorizeRoles("placementOfficer", "admin"), deleteDrive);

module.exports = router;
