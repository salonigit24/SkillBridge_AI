const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    try {
      token = req.headers.authorization.split(" ")[1];
      const secret = process.env.JWT_SECRET || "skillbridge_ai_secret_key_2026";
      const decoded = jwt.verify(token, secret);
      req.user = await User.findById(decoded.id).select("-password");
      if (!req.user) {
        return res.status(401).json({ message: "User account not found. Please register or log in again." });
      }
      return next();
    } catch (error) {
      console.warn("Auth token failed:", error.name, error.message);
      return res.status(401).json({ message: "Session expired or invalid token. Please log out and log in again." });
    }
  }

  if (!token) {
    return res.status(401).json({ message: "Not authorized, no token provided. Please log in." });
  }
};

module.exports = { protect };
