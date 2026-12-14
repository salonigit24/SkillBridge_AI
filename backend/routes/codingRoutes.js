const express = require("express");
const router = express.Router();
const {
  getCodingQuestions,
  getCodingQuestion,
  runCode,
  submitCode,
  getMyCodingProgress,
  getAIHint,
} = require("../controllers/codingController");
const { protect } = require("../middleware/authMiddleware");

router.use(protect);

router.get("/my-progress", getMyCodingProgress);
router.get("/", getCodingQuestions);
router.get("/:identifier", getCodingQuestion);
router.post("/:id/run", runCode);
router.post("/:id/submit", submitCode);
router.post("/:id/hint", getAIHint);

module.exports = router;
