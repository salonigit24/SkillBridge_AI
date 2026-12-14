const Assessment = require("../models/Assessment");
const AssessmentResult = require("../models/AssessmentResult");
const Student = require("../models/Student");
const axios = require("axios");

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || "http://localhost:8000";

// @desc Get all available assessments (with optional category filter)
// @route GET /api/assessments
const getAssessments = async (req, res) => {
  try {
    const { category } = req.query;
    const query = category && category !== "All" ? { category } : {};
    const assessments = await Assessment.find(query).select("-questions.correctAnswerIndex -questions.explanation");
    res.json(assessments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get single assessment (for taking the test)
// @route GET /api/assessments/:id
const getAssessmentById = async (req, res) => {
  try {
    const assessment = await Assessment.findById(req.params.id).select(
      "-questions.correctAnswerIndex -questions.explanation"
    );
    if (!assessment) return res.status(404).json({ message: "Assessment not found" });
    res.json(assessment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Submit assessment answers, auto-grade, record review & verify skills
// @route POST /api/assessments/:id/submit
const submitAssessment = async (req, res) => {
  try {
    const { answers } = req.body; // array of selected option indices
    const assessment = await Assessment.findById(req.params.id);
    if (!assessment) return res.status(404).json({ message: "Assessment not found" });

    let score = 0;
    const skillsVerified = new Set();
    const detailedReview = [];

    assessment.questions.forEach((q, idx) => {
      const selected = answers ? answers[idx] : -1;
      const isCorrect = selected === q.correctAnswerIndex;
      if (isCorrect) {
        score += 1;
        if (q.skillTag) skillsVerified.add(q.skillTag);
      }
      detailedReview.push({
        questionText: q.questionText,
        options: q.options,
        selectedOption: selected,
        correctOption: q.correctAnswerIndex,
        isCorrect,
        explanation: q.explanation || "Correct answer based on standard reference documentation.",
      });
    });

    const maxScore = assessment.questions.length;
    const percentage = maxScore > 0 ? (score / maxScore) * 100 : 0;
    const passingPercentage = assessment.passingScorePercentage || 60;
    const passed = percentage >= passingPercentage;

    const student = await Student.findOne({ user: req.user._id });

    const result = await AssessmentResult.create({
      student: student._id,
      assessment: assessment._id,
      score,
      maxScore,
      percentage: Number(percentage.toFixed(2)),
      passed,
      answers: answers || [],
      detailedReview,
      skillsVerified: Array.from(skillsVerified),
    });

    // If passed, auto-add verified skills to student profile
    if (passed) {
      if (!student.verifiedSkills) student.verifiedSkills = [];
      if (assessment.category) {
        skillsVerified.add(assessment.category);
      }
      const verifiedArray = Array.from(skillsVerified);
      for (const skillName of verifiedArray) {
        if (!student.skills.some((s) => s.toLowerCase() === skillName.toLowerCase())) {
          student.skills.push(skillName);
        }
        if (!student.verifiedSkills.some((s) => s.toLowerCase() === skillName.toLowerCase())) {
          student.verifiedSkills.push(skillName);
        }
        const existingDetailed = student.detailedSkills.find((s) => s.name.toLowerCase() === skillName.toLowerCase());
        if (!existingDetailed) {
          student.detailedSkills.push({
            name: skillName,
            category: assessment.category || "Technical",
            experienceLevel: "Intermediate",
            rating: 4,
          });
        }
      }
    }
    await student.save();

    // Recompute placement readiness score
    const { recalculateStudentReadiness } = require("./studentController");
    await recalculateStudentReadiness(student);

    res.status(201).json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get logged-in student's assessment results
// @route GET /api/assessments/my-results
const getMyResults = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    const results = await AssessmentResult.find({ student: student._id })
      .populate("assessment", "title type category durationMinutes passingScorePercentage")
      .sort({ submittedAt: -1 });
    res.json(results);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get leaderboard of top assessment performers
// @route GET /api/assessments/leaderboard
const getLeaderboard = async (req, res) => {
  try {
    const leaderboard = await AssessmentResult.aggregate([
      {
        $group: {
          _id: "$student",
          totalScore: { $sum: "$score" },
          averagePercentage: { $avg: "$percentage" },
          testsTaken: { $sum: 1 },
          testsPassed: { $sum: { $cond: ["$passed", 1, 0] } },
        },
      },
      { $sort: { totalScore: -1, averagePercentage: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: "students",
          localField: "_id",
          foreignField: "_id",
          as: "studentInfo",
        },
      },
      { $unwind: "$studentInfo" },
      {
        $lookup: {
          from: "users",
          localField: "studentInfo.user",
          foreignField: "_id",
          as: "userInfo",
        },
      },
      { $unwind: "$userInfo" },
      {
        $project: {
          studentId: "$_id",
          studentName: "$userInfo.name",
          branch: "$studentInfo.branch",
          college: "$studentInfo.college",
          totalScore: 1,
          averagePercentage: { $round: ["$averagePercentage", 1] },
          testsTaken: 1,
          testsPassed: 1,
          readinessScore: "$studentInfo.placementReadinessScore",
        },
      },
    ]);

    res.json(leaderboard);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Create a new assessment (admin/placement officer)
// @route POST /api/assessments
const createAssessment = async (req, res) => {
  try {
    const assessment = await Assessment.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json(assessment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAssessments,
  getAssessmentById,
  submitAssessment,
  getMyResults,
  getLeaderboard,
  createAssessment,
};

