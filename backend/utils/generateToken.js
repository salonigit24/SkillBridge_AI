const jwt = require("jsonwebtoken");

const generateToken = (id, role) => {
  const secret = process.env.JWT_SECRET || "skillbridge_ai_secret_key_2026";
  return jwt.sign({ id, role }, secret, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
};

module.exports = generateToken;
