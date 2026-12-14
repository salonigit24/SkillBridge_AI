const express = require("express");
const router = express.Router();
const {
  verifyCompany,
  getCompanies,
  monitorStudents,
  togglePlaced,
  generateReport,
  exportStudentsCSV,
} = require("../controllers/placementOfficerController");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

router.use(protect, authorizeRoles("placementOfficer"));

router.get("/companies", getCompanies);
router.put("/companies/:id/verify", verifyCompany);
router.get("/students", monitorStudents);
router.put("/students/:id/placed", togglePlaced);
router.get("/reports", generateReport);
router.get("/export/csv", exportStudentsCSV);

module.exports = router;
