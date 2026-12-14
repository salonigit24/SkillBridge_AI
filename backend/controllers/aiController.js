const axios = require("axios");

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || "http://localhost:8000";

// @desc Health check proxy to the Python AI microservice
// @route GET /api/ai/health
const checkAIServiceHealth = async (req, res) => {
  try {
    const response = await axios.get(`${AI_SERVICE_URL}/health`);
    res.json(response.data);
  } catch (error) {
    res.status(503).json({ message: "AI service unavailable", error: error.message });
  }
};

module.exports = { checkAIServiceHealth };
