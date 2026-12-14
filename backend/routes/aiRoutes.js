const express = require("express");
const router = express.Router();
const { checkAIServiceHealth } = require("../controllers/aiController");
const { protect } = require("../middleware/authMiddleware");

router.get("/health", protect, checkAIServiceHealth);

module.exports = router;
