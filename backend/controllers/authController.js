const User = require("../models/User");
const Student = require("../models/Student");
const Recruiter = require("../models/Recruiter");
const Company = require("../models/Company");
const PlacementOfficer = require("../models/PlacementOfficer");
const generateToken = require("../utils/generateToken");

// @desc Register a new user (student / recruiter / placementOfficer / admin)
// @route POST /api/auth/register
const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: "User already exists" });
    }

    const user = await User.create({ name, email, password, role });

    // Create role-specific profile
    if (role === "student") {
      await Student.create({ user: user._id, ...req.body.studentDetails });
    } else if (role === "recruiter") {
      const { companyName, industry, website } = req.body.companyDetails || {};
      const company = await Company.create({ name: companyName, industry, website });
      await Recruiter.create({ user: user._id, company: company._id, ...req.body.recruiterDetails });
    } else if (role === "placementOfficer") {
      await PlacementOfficer.create({ user: user._id, ...req.body.officerDetails });
    }

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id, user.role),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Login user
// @route POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id, user.role),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get logged-in user profile
// @route GET /api/auth/me
const getMe = async (req, res) => {
  res.json(req.user);
};

module.exports = { register, login, getMe };
