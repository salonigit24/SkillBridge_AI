const path = require("path");
const Student = require("../models/Student");
const User = require("../models/User");
const Job = require("../models/Job");
const Application = require("../models/Application");
const AssessmentResult = require("../models/AssessmentResult");
const LearningRoadmap = require("../models/LearningRoadmap");
const SkillGapReport = require("../models/SkillGapReport");
const axios = require("axios");

const { analyzeSkillGap, calculateReadinessScore } = require("../utils/skillEvaluator");
const { generateRoadmapItems } = require("../utils/roadmapGenerator");

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || "http://localhost:8000";

// Helper: Calculate profile completion percentage
const calculateProfileCompletion = (student, user) => {
  let points = 0;
  let total = 8;

  if (user?.name) points++;
  if (user?.email) points++;
  if (student?.college) points++;
  if (student?.branch && student?.graduationYear) points++;
  if (student?.cgpa) points++;
  if ((student?.skills && student.skills.length > 0) || (student?.detailedSkills && student.detailedSkills.length > 0)) points++;
  if (student?.projects && student.projects.length > 0) points++;
  if (student?.resumeUrl) points++;

  return Math.round((points / total) * 100);
};

// Helper: Synchronize skills (flat array) and detailedSkills (objects) bidirectional
const syncStudentSkills = (student) => {
  if (!student) return;
  if (!student.skills) student.skills = [];
  if (!student.detailedSkills) student.detailedSkills = [];

  // Sync detailedSkills -> skills
  student.detailedSkills.forEach((ds) => {
    if (ds && ds.name && typeof ds.name === "string" && ds.name.trim()) {
      const clean = ds.name.trim();
      if (!student.skills.some((s) => s.toLowerCase() === clean.toLowerCase())) {
        student.skills.push(clean);
      }
    }
  });

  // Sync skills -> detailedSkills
  student.skills.forEach((s) => {
    if (typeof s === "string" && s.trim()) {
      const clean = s.trim();
      if (!student.detailedSkills.some((ds) => ds.name.toLowerCase() === clean.toLowerCase())) {
        student.detailedSkills.push({
          name: clean,
          category: "Technical",
          experienceLevel: "Intermediate",
          rating: 3,
        });
      }
    }
  });
};

// Helper: Recalculate student readiness score transparently
const recalculateStudentReadiness = async (student) => {
  try {
    const results = await AssessmentResult.find({ student: student._id });
    const passedResults = results.filter((r) => r.passed);
    const avgScore =
      passedResults.length > 0
        ? passedResults.reduce((acc, r) => acc + (r.percentage || 0), 0) / passedResults.length
        : 0;

    const latestRoadmap = await LearningRoadmap.findOne({ student: student._id }).sort({ createdAt: -1 });
    let roadmapProgress = 0;
    if (latestRoadmap && latestRoadmap.items?.length > 0) {
      const completed = latestRoadmap.items.filter((i) => i.isCompleted || i.status === "Completed").length;
      roadmapProgress = Math.round((completed / latestRoadmap.items.length) * 100);
    }

    const mockInterviews = student.mockInterviews || [];
    const mockInterviewsCount = mockInterviews.length;
    const avgMockScore =
      mockInterviewsCount > 0
        ? mockInterviews.reduce((acc, m) => acc + (m.score || 0), 0) / mockInterviewsCount
        : 0;

    const evaluation = calculateReadinessScore({
      skillMatchPercentage: student.latestSkillGap?.matchPercentage,
      skillsCount: student.skills?.length || 0,
      projectsCount: student.projects?.length || 0,
      certificationsCount: student.certifications?.length || 0,
      passedAssessmentsCount: passedResults.length,
      averageAssessmentScore: avgScore,
      codingProblemsSolvedCount: student.codingProgress?.solvedProblems?.length || 0,
      mockInterviewsCount,
      averageMockInterviewScore: avgMockScore,
      roadmapProgress,
    });

    student.placementReadinessScore = evaluation.readinessScore;
    student.readinessBreakdown = {
      skillMatch: evaluation.breakdown?.skillMatch,
      assessments: evaluation.breakdown?.assessments,
      codingPractice: evaluation.breakdown?.codingPractice,
      mockInterview: evaluation.breakdown?.mockInterview,
      roadmap: evaluation.breakdown?.roadmap,
      status: evaluation.status,
      recommendations: evaluation.recommendations,
    };

    await student.save();
    return evaluation.readinessScore;
  } catch (err) {
    console.warn("Readiness score recalculation warning:", err.message);
    return student.placementReadinessScore || 0;
  }
};

// @desc Get logged-in student's profile
// @route GET /api/students/profile
const getProfile = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id })
      .populate("user", "-password")
      .populate({
        path: "savedJobs",
        populate: { path: "company", select: "name industry isVerified website" },
      });
    if (!student) return res.status(404).json({ message: "Student profile not found" });

    // Guarantee synchronization between skills and detailedSkills
    syncStudentSkills(student);
    await student.save();

    const completion = calculateProfileCompletion(student, student.user);
    res.json({
      ...student.toObject(),
      profileCompletion: completion,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Update student profile
// @route PUT /api/students/profile
const updateProfile = async (req, res) => {
  try {
    const {
      college,
      branch,
      graduationYear,
      cgpa,
      phone,
      location,
      linkedin,
      github,
      portfolio,
      name,
      skills,
    } = req.body;

    // Update User name if provided
    if (name) {
      await User.findByIdAndUpdate(req.user._id, { name });
    }

    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ message: "Student not found" });

    if (college !== undefined) student.college = college;
    if (branch !== undefined) student.branch = branch;
    if (graduationYear !== undefined) student.graduationYear = Number(graduationYear);
    if (cgpa !== undefined) student.cgpa = Number(cgpa);
    if (phone !== undefined) student.phone = phone;
    if (location !== undefined) student.location = location;
    if (linkedin !== undefined) student.linkedin = linkedin;
    if (github !== undefined) student.github = github;
    if (portfolio !== undefined) student.portfolio = portfolio;

    if (skills !== undefined) {
      const skillsList = Array.isArray(skills)
        ? skills
        : typeof skills === "string"
        ? skills.split(",").map((s) => s.trim()).filter(Boolean)
        : [];
      if (!student.skills) student.skills = [];
      skillsList.forEach((sk) => {
        if (sk && !student.skills.some((s) => s.toLowerCase() === sk.toLowerCase())) {
          student.skills.push(sk);
        }
      });
    }

    syncStudentSkills(student);
    await student.save();
    await recalculateStudentReadiness(student);

    const updated = await Student.findOne({ user: req.user._id }).populate("user", "-password");
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// --- SKILLS SUB-RESOURCES ---

// @desc Add a skill to student profile (supports single or comma-separated skills)
// @route POST /api/students/skills
const addSkill = async (req, res) => {
  try {
    const { name, category, experienceLevel, rating } = req.body;
    if (!name || !name.trim()) return res.status(400).json({ message: "Skill name is required" });

    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ message: "Student not found" });

    if (!student.skills) student.skills = [];
    if (!student.detailedSkills) student.detailedSkills = [];

    // Support single or multiple comma-separated skills (e.g. "Python, React, Node.js")
    const rawNames = name
      .split(",")
      .map((n) => n.trim())
      .filter((n) => n.length > 0);

    let addedCount = 0;
    for (const cleanName of rawNames) {
      const existingIndex = student.detailedSkills.findIndex(
        (s) => s.name.toLowerCase() === cleanName.toLowerCase()
      );

      if (existingIndex === -1) {
        student.detailedSkills.push({
          name: cleanName,
          category: category || "Technical",
          experienceLevel: experienceLevel || "Intermediate",
          rating: Number(rating) || 3,
        });

        if (!student.skills.some((s) => s.toLowerCase() === cleanName.toLowerCase())) {
          student.skills.push(cleanName);
        }
        addedCount++;
      }
    }

    if (addedCount === 0 && rawNames.length === 1) {
      return res.status(400).json({ message: `Skill "${rawNames[0]}" already exists in your profile` });
    }

    syncStudentSkills(student);
    await student.save();
    await recalculateStudentReadiness(student);

    res.status(201).json(student.detailedSkills);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Update an existing skill
// @route PUT /api/students/skills/:id
const updateSkill = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ message: "Student not found" });

    const skill = student.detailedSkills.id(req.params.id);
    if (!skill) return res.status(404).json({ message: "Skill not found" });

    const oldName = skill.name;
    if (req.body.name) skill.name = req.body.name.trim();
    if (req.body.category) skill.category = req.body.category;
    if (req.body.experienceLevel) skill.experienceLevel = req.body.experienceLevel;
    if (req.body.rating) skill.rating = Number(req.body.rating);

    // Keep flat array in sync
    const idx = student.skills.findIndex((s) => s.toLowerCase() === oldName.toLowerCase());
    if (idx > -1) {
      student.skills[idx] = skill.name;
    } else {
      student.skills.push(skill.name);
    }

    await student.save();
    await recalculateStudentReadiness(student);

    res.json(student.detailedSkills);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Delete a skill
// @route DELETE /api/students/skills/:id
const deleteSkill = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ message: "Student not found" });

    const skill = student.detailedSkills.id(req.params.id);
    if (!skill) return res.status(404).json({ message: "Skill not found" });

    student.detailedSkills.pull({ _id: req.params.id });
    student.skills = student.detailedSkills.map((s) => s.name);

    await student.save();
    await recalculateStudentReadiness(student);

    res.json(student.detailedSkills);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// --- PROJECTS SUB-RESOURCES ---

// @desc Add a project
// @route POST /api/students/projects
const addProject = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ message: "Student not found" });

    const { title, description, techStack, githubLink, liveDemo, duration, status } = req.body;
    if (!title) return res.status(400).json({ message: "Project title is required" });

    student.projects.push({
      title,
      description,
      techStack: Array.isArray(techStack) ? techStack : (techStack || "").split(",").map((t) => t.trim()).filter(Boolean),
      githubLink,
      liveDemo,
      link: liveDemo || githubLink || "",
      duration,
      status: status || "Completed",
    });

    await student.save();
    await recalculateStudentReadiness(student);

    res.status(201).json(student.projects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Update a project
// @route PUT /api/students/projects/:id
const updateProject = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ message: "Student not found" });

    const project = student.projects.id(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found" });

    Object.assign(project, req.body);
    if (req.body.techStack && typeof req.body.techStack === "string") {
      project.techStack = req.body.techStack.split(",").map((t) => t.trim()).filter(Boolean);
    }

    await student.save();
    await recalculateStudentReadiness(student);

    res.json(student.projects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Delete a project
// @route DELETE /api/students/projects/:id
const deleteProject = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ message: "Student not found" });

    student.projects.pull({ _id: req.params.id });
    await student.save();
    await recalculateStudentReadiness(student);

    res.json(student.projects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// --- CERTIFICATIONS SUB-RESOURCES ---

// @desc Add a certification
// @route POST /api/students/certifications
const addCertification = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ message: "Student not found" });

    const { title, issuer, year, credentialId, credentialUrl } = req.body;
    if (!title) return res.status(400).json({ message: "Certification title is required" });

    student.certifications.push({
      title,
      issuer,
      year: Number(year) || new Date().getFullYear(),
      credentialId,
      credentialUrl,
    });

    await student.save();
    await recalculateStudentReadiness(student);

    res.status(201).json(student.certifications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Update certification
// @route PUT /api/students/certifications/:id
const updateCertification = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ message: "Student not found" });

    const cert = student.certifications.id(req.params.id);
    if (!cert) return res.status(404).json({ message: "Certification not found" });

    Object.assign(cert, req.body);
    await student.save();
    await recalculateStudentReadiness(student);

    res.json(student.certifications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Delete certification
// @route DELETE /api/students/certifications/:id
const deleteCertification = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ message: "Student not found" });

    student.certifications.pull({ _id: req.params.id });
    await student.save();
    await recalculateStudentReadiness(student);

    res.json(student.certifications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Upload resume & process ATS parsing
// @route POST /api/students/resume
const uploadResume = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "Please upload a resume file" });

    const resumeUrl = req.file.path.replace(/\\/g, "/");
    let resumeAnalysis = {
      score: 65,
      atsScore: 70,
      skillsFound: [],
      technicalSkills: [],
      softSkills: [],
      missingKeywords: [],
      suggestions: [
        "Include more quantifiable achievements with percentages and numbers.",
        "Add standard sections for Projects and Technical Skills.",
      ],
    };

    try {
      const fullPath = path.resolve(req.file.path);
      const aiResponse = await axios.post(
        `${AI_SERVICE_URL}/resume-analyze`,
        { filePath: fullPath, file_path: fullPath },
        { timeout: 5000 }
      );
      const data = aiResponse.data || {};
      resumeAnalysis = {
        score: data.score || data.resume_score || 65,
        atsScore: data.ats_compatibility_score || data.atsScore || 70,
        skillsFound: data.skills_found || [],
        technicalSkills: data.technical_skills || [],
        softSkills: data.soft_skills || [],
        missingKeywords: data.missing_keywords || [],
        suggestions: data.improvement_suggestions || data.suggestions || [],
      };
    } catch (aiError) {
      console.warn("AI resume analysis fallback used:", aiError.message);
    }

    const student = await Student.findOne({ user: req.user._id });
    student.resumeUrl = resumeUrl;
    student.resumeAnalysis = resumeAnalysis;

    // Automatically incorporate extracted skills if student has none
    if ((!student.skills || student.skills.length === 0) && resumeAnalysis.technicalSkills?.length > 0) {
      student.skills = resumeAnalysis.technicalSkills;
      student.detailedSkills = resumeAnalysis.technicalSkills.map((name) => ({
        name,
        category: "Technical",
        experienceLevel: "Intermediate",
        rating: 3,
      }));
    }

    await student.save();
    await recalculateStudentReadiness(student);

    res.json(student);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get skill gap analysis against a specific job
// @route GET /api/students/skill-gap/:jobId
const getSkillGap = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ message: "Student profile not found" });

    // Synchronize skills if either skills or detailedSkills has items
    syncStudentSkills(student);
    await student.save();

    // Validate that student has added skills
    if (!student.skills || student.skills.length === 0) {
      return res.status(400).json({
        message: "Please add your skills to your profile before running skill gap analysis.",
        noSkills: true,
      });
    }

    const job = await Job.findById(req.params.jobId).populate("company", "name industry");
    if (!job) return res.status(404).json({ message: "Job not found" });

    // Perform rule-based skill gap evaluation
    const gapResult = analyzeSkillGap(student.skills, job.requiredSkills || []);

    // Try Flask AI enrichment if available
    let strongSkills = [];
    let weakSkills = [];
    try {
      const aiResponse = await axios.post(
        `${AI_SERVICE_URL}/skill-gap`,
        { studentSkills: student.skills, requiredSkills: job.requiredSkills },
        { timeout: 3000 }
      );
      if (aiResponse.data) {
        strongSkills = aiResponse.data.strong_skills || [];
        weakSkills = aiResponse.data.weak_skills || [];
      }
    } catch {
      // Rule-based classification fallback
      strongSkills = gapResult.matchedSkills;
      weakSkills = gapResult.missingSkills;
    }

    // Persist SkillGapReport
    const report = await SkillGapReport.create({
      student: student._id,
      job: job._id,
      matchedSkills: gapResult.matchedSkills,
      missingSkills: gapResult.missingSkills,
      matchPercentage: gapResult.matchPercentage,
    });

    // Save latest analysis onto student document for seamless Learning Roadmap generation
    student.latestSkillGap = {
      job: job._id,
      jobTitle: job.title,
      companyName: job.company?.name || "",
      matchedSkills: gapResult.matchedSkills,
      missingSkills: gapResult.missingSkills,
      matchPercentage: gapResult.matchPercentage,
      readinessStatus: gapResult.readinessStatus,
      analyzedAt: new Date(),
    };
    await student.save();

    res.json({
      ...report.toObject(),
      jobTitle: job.title,
      companyName: job.company?.name || "",
      location: job.location || "Remote",
      requiredSkills: job.requiredSkills || [],
      matchedSkills: gapResult.matchedSkills,
      missingSkills: gapResult.missingSkills,
      matchPercentage: gapResult.matchPercentage,
      skillGapPercentage: gapResult.skillGapPercentage,
      readinessStatus: gapResult.readinessStatus,
      strongSkills,
      weakSkills,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get or generate learning roadmap based on missing skills
// @route GET /api/students/roadmap OR GET /api/students/roadmap/:jobId
const getRoadmap = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ message: "Student profile not found" });

    const jobId = req.params.jobId;

    // Case 1: Specific Job requested
    if (jobId) {
      const job = await Job.findById(jobId).populate("company", "name");
      if (!job) return res.status(404).json({ message: "Job not found" });

      // Reuse existing roadmap for this job if already generated
      let existingForJob = await LearningRoadmap.findOne({ student: student._id, basedOnJob: job._id });
      if (existingForJob) {
        return res.json(existingForJob);
      }

      const gapResult = analyzeSkillGap(student.skills || [], job.requiredSkills || []);
      const items = generateRoadmapItems(gapResult.missingSkills);

      const roadmap = await LearningRoadmap.create({
        student: student._id,
        basedOnJob: job._id,
        jobTitle: job.title,
        companyName: job.company?.name || "",
        items,
        overallProgress: 0,
      });

      return res.json(roadmap);
    }

    // Case 2: General / Student's current active roadmap
    const existingRoadmap = await LearningRoadmap.findOne({ student: student._id }).sort({ createdAt: -1 });
    if (existingRoadmap) {
      return res.json(existingRoadmap);
    }

    // If no roadmap yet, check if student has a latestSkillGap to generate from
    if (student.latestSkillGap && student.latestSkillGap.missingSkills?.length > 0) {
      const items = generateRoadmapItems(student.latestSkillGap.missingSkills);
      const newRoadmap = await LearningRoadmap.create({
        student: student._id,
        basedOnJob: student.latestSkillGap.job,
        jobTitle: student.latestSkillGap.jobTitle || "Target Career Track",
        companyName: student.latestSkillGap.companyName || "Placement Preparation",
        items,
        overallProgress: 0,
      });
      return res.json(newRoadmap);
    }

    // No skill gap analysis found yet
    return res.status(404).json({
      message: "Analyze a job first to generate your personalized learning roadmap.",
      needsAnalysis: true,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Explicitly generate roadmap from latest skill gap
// @route POST /api/students/roadmap/generate
const generateRoadmapFromSkillGap = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ message: "Student profile not found" });

    const { jobId } = req.body;
    let missingSkills = [];
    let jobTitle = "Target Placement Track";
    let companyName = "SkillBridge AI";
    let basedOnJob = null;

    if (jobId) {
      const job = await Job.findById(jobId).populate("company", "name");
      if (job) {
        const gap = analyzeSkillGap(student.skills || [], job.requiredSkills || []);
        missingSkills = gap.missingSkills;
        jobTitle = job.title;
        companyName = job.company?.name || "";
        basedOnJob = job._id;
      }
    } else if (student.latestSkillGap && student.latestSkillGap.missingSkills?.length > 0) {
      missingSkills = student.latestSkillGap.missingSkills;
      jobTitle = student.latestSkillGap.jobTitle || jobTitle;
      companyName = student.latestSkillGap.companyName || companyName;
      basedOnJob = student.latestSkillGap.job || null;
    }

    if (missingSkills.length === 0) {
      return res.status(400).json({
        message: "No skill gaps identified. Either analyze a job with missing skills or update your target role.",
      });
    }

    const items = generateRoadmapItems(missingSkills);
    const roadmap = await LearningRoadmap.create({
      student: student._id,
      basedOnJob,
      jobTitle,
      companyName,
      items,
      overallProgress: 0,
    });

    res.status(201).json(roadmap);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Update learning roadmap item status & progress
// @route PUT /api/students/roadmap/:roadmapId/items/:itemId
const updateRoadmapItem = async (req, res) => {
  try {
    const { status, progress, isCompleted } = req.body;
    const roadmap = await LearningRoadmap.findById(req.params.roadmapId);
    if (!roadmap) return res.status(404).json({ message: "Roadmap not found" });

    const item = roadmap.items.id(req.params.itemId);
    if (!item) return res.status(404).json({ message: "Roadmap item not found" });

    if (status !== undefined) item.status = status;
    if (progress !== undefined) item.progress = Number(progress);
    if (isCompleted !== undefined) item.isCompleted = !!isCompleted;

    // Automatic synchronizations
    if (item.status === "Completed" || item.isCompleted) {
      item.status = "Completed";
      item.progress = 100;
      item.isCompleted = true;
    } else if (item.status === "In Progress" && item.progress === 0) {
      item.progress = 30;
      item.isCompleted = false;
    } else if (item.status === "Not Started") {
      item.progress = 0;
      item.isCompleted = false;
    }

    // Calculate overall roadmap progress
    const totalItems = roadmap.items.length || 1;
    const completedItems = roadmap.items.filter((i) => i.isCompleted || i.status === "Completed").length;
    roadmap.overallProgress = Math.round((completedItems / totalItems) * 100);
    roadmap.isCompleted = completedItems === totalItems;

    await roadmap.save();

    // Recalculate student readiness
    const student = await Student.findOne({ user: req.user._id });
    if (student) {
      await recalculateStudentReadiness(student);
    }

    res.json(roadmap);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Recompute and get placement readiness score
// @route GET /api/students/readiness-score
const getReadinessScore = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ message: "Student profile not found" });

    const score = await recalculateStudentReadiness(student);
    res.json({ readinessScore: score });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get recommended jobs ranked by skill match
// @route GET /api/students/recommended-jobs
const getRecommendedJobs = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    const studentSkills = student?.skills || [];

    const jobs = await Job.find({ status: "open" })
      .populate("company", "name industry isVerified website")
      .lean();

    // Rank jobs using rule-based match percentage
    const rankedJobs = jobs.map((job) => {
      const gap = analyzeSkillGap(studentSkills, job.requiredSkills || []);
      return {
        ...job,
        matchPercentage: gap.matchPercentage,
        matchedSkills: gap.matchedSkills,
        missingSkills: gap.missingSkills,
        readinessStatus: gap.readinessStatus,
      };
    });

    rankedJobs.sort((a, b) => b.matchPercentage - a.matchPercentage);
    res.json(rankedJobs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get comprehensive dashboard statistics
// @route GET /api/students/dashboard-stats
const getDashboardStats = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id }).populate("user", "name email");
    if (!student) return res.status(404).json({ message: "Student profile not found" });

    const [applications, assessments, latestRoadmap] = await Promise.all([
      Application.find({ student: student._id }).populate({ path: "job", select: "title company" }),
      AssessmentResult.find({ student: student._id }).populate("assessment", "title type category"),
      LearningRoadmap.findOne({ student: student._id }).sort({ createdAt: -1 }),
    ]);

    let roadmapProgress = 0;
    if (latestRoadmap && latestRoadmap.items?.length > 0) {
      const completed = latestRoadmap.items.filter((i) => i.isCompleted || i.status === "Completed").length;
      roadmapProgress = Math.round((completed / latestRoadmap.items.length) * 100);
    }

    // Build timeline of recent activity
    const activities = [];
    applications.slice(0, 3).forEach((app) => {
      activities.push({
        title: `Applied to ${app.job?.title || "Job"}`,
        time: app.createdAt,
        type: "application",
        status: app.status,
      });
    });

    assessments.slice(0, 3).forEach((ass) => {
      activities.push({
        title: `Completed ${ass.assessment?.title || "Assessment"} (${ass.percentage?.toFixed(0)}%)`,
        time: ass.submittedAt || ass.createdAt,
        type: "assessment",
        score: ass.score,
        status: ass.passed ? "Passed" : "Attempted",
      });
    });

    activities.sort((a, b) => new Date(b.time) - new Date(a.time));

    // Ensure readiness is up-to-date
    const readinessScore = await recalculateStudentReadiness(student);

    res.json({
      readinessScore,
      placementReadinessScore: readinessScore,
      readinessBreakdown: student.readinessBreakdown,
      skillsCount: student.skills?.length || 0,
      projectsCount: student.projects?.length || 0,
      certificationsCount: student.certifications?.length || 0,
      assessmentsCount: assessments.length,
      passedAssessmentsCount: assessments.filter((a) => a.passed).length,
      codingProblemsSolvedCount: student.codingProgress?.solvedProblems?.length || 0,
      mockInterviewsCount: student.mockInterviews?.length || 0,
      jobsAppliedCount: applications.length,
      roadmapProgress,
      recentActivities: activities.slice(0, 5),
      profileCompletion: calculateProfileCompletion(student, student.user),
      latestRoadmap,
      latestSkillGap: student.latestSkillGap,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Evaluate Mock Interview Answer
// @route POST /api/students/mock-interview/evaluate
const evaluateMockInterview = async (req, res) => {
  try {
    const { topic = "General", question = "", answer = "", difficulty = "Medium" } = req.body;
    if (!answer || answer.trim().length < 5) {
      return res.status(400).json({ message: "Please provide a more detailed response to evaluate." });
    }

    const trimmed = answer.trim();
    const wordCount = trimmed.split(/\s+/).length;

    // Intelligent domain evaluation rubrics
    const topicKeywords = {
      React: ["component", "state", "props", "hook", "effect", "virtual dom", "re-render", "lifecycle", "jsx", "memo", "callback", "performance"],
      "Node.js": ["event loop", "asynchronous", "non-blocking", "middleware", "express", "req", "res", "stream", "buffer", "npm", "cluster", "worker"],
      Python: ["dynamic", "list", "dict", "tuple", "generator", "decorator", "comprehension", "gil", "memory", "class", "lambda", "module"],
      SQL: ["select", "join", "index", "primary key", "foreign key", "table", "query", "acid", "transaction", "aggregate", "group by", "normalization"],
      DSA: ["time complexity", "space complexity", "big-o", "array", "pointer", "tree", "graph", "hash", "recursion", "dynamic programming", "stack", "queue"],
      "System Design": ["scalability", "load balancer", "cache", "database", "sharding", "microservices", "latency", "throughput", "consistency", "availability", "cdn"],
      Behavioral: ["situation", "task", "action", "result", "star", "team", "challenge", "communicated", "conflict", "learned", "delivered", "outcome"]
    };

    const targetList = topicKeywords[topic] || topicKeywords["React"];
    const lower = trimmed.toLowerCase();
    const matchedKeywords = targetList.filter((k) => lower.includes(k));
    const missingKeywords = targetList.filter((k) => !lower.includes(k)).slice(0, 4);

    // Compute Score (1 to 10)
    let baseScore = 4;
    if (wordCount > 30) baseScore += 2;
    else if (wordCount > 15) baseScore += 1;

    const keywordBonus = Math.min(4, Math.round((matchedKeywords.length / (targetList.length * 0.4)) * 4));
    const totalScore = Math.min(10, Math.max(2, baseScore + keywordBonus));

    // Curated feedback
    const strengths = [];
    if (wordCount >= 25) strengths.push("Provided a structured and articulate explanation.");
    if (matchedKeywords.length > 0) strengths.push(`Effectively referenced core concepts: ${matchedKeywords.slice(0, 3).join(", ")}.`);
    if (lower.includes("example") || lower.includes("for instance")) strengths.push("Used practical examples to anchor technical reasoning.");
    if (strengths.length === 0) strengths.push("Addressed the central question directly.");

    const areasForImprovement = [];
    if (wordCount < 30) areasForImprovement.push("Expand on the underlying mechanics and edge cases.");
    if (missingKeywords.length > 0) areasForImprovement.push(`Incorporate key industry terms: ${missingKeywords.slice(0, 3).join(", ")}.`);
    areasForImprovement.push("Relate your answer to a real-world scenario or project experience.");

    // Model answer synthesis based on topic
    let idealAnswer = "";
    if (topic === "React") {
      idealAnswer = "In React, state represents internal mutable data that triggers component re-renders when updated via setter functions or hooks like useState and useReducer. Props are read-only inputs passed from parent to child components, enabling unidirectional data flow. For performance-critical renders, memoization hooks such as useMemo and useCallback help avoid unnecessary recalculations.";
    } else if (topic === "Node.js") {
      idealAnswer = "Node.js uses a single-threaded event loop architecture built on Google's V8 engine and libuv. It handles asynchronous I/O non-blockingly using an event demultiplexer and thread pool for system tasks. Middleware functions in Express act as a pipeline intercepting requests (req) and responses (res) to manage authentication, logging, and error handling.";
    } else if (topic === "Python") {
      idealAnswer = "Python is an interpreted, dynamically typed language supporting multiple paradigms. Key features include list comprehensions for concise transformations, generators with 'yield' for lazy evaluation and low memory consumption, and decorators for metaprogramming. Memory management is handled automatically via reference counting and cyclic garbage collection.";
    } else if (topic === "SQL") {
      idealAnswer = "Relational databases enforce ACID properties (Atomicity, Consistency, Isolation, Durability) to ensure reliable transactions. Queries utilize indexes (B-Trees) to accelerate lookup times from O(N) to O(log N). Joins (INNER, LEFT, RIGHT) combine normalized tables based on primary and foreign key constraints without redundant data duplication.";
    } else if (topic === "DSA") {
      idealAnswer = "When solving this algorithmic problem, we first analyze time and space complexity. An optimal approach leverages appropriate data structures (e.g. Hash Maps for O(1) lookups or Two Pointers for sorted arrays) rather than brute-force O(N^2) iterations. Always clarify constraints, handle edge cases (empty input, negatives, duplicates), and state Big-O tradeoffs.";
    } else {
      idealAnswer = "A strong response uses the STAR framework: describe the Situation and Task, specify your specific Action using active verbs, and highlight the measurable Result achieved. Emphasize collaboration, technical problem-solving, and what you learned from the experience.";
    }

    const feedback = totalScore >= 8 
      ? "Excellent response! Clear technical precision and depth."
      : totalScore >= 6 
      ? "Good answer. With a few more specific technical keywords, this would be interview-ready." 
      : "Needs more technical depth. Practice incorporating the suggested keywords and structure.";

    // Persist mock interview in student document
    const student = await Student.findOne({ user: req.user._id });
    if (student) {
      if (!student.mockInterviews) student.mockInterviews = [];
      student.mockInterviews.unshift({
        topic,
        question,
        answer: trimmed,
        score: totalScore,
        maxScore: 10,
        difficulty,
        feedback,
        strengths,
        areasForImprovement,
        missingKeywords,
        idealAnswer,
        createdAt: new Date(),
      });
      await student.save();
      await recalculateStudentReadiness(student);
    }

    res.json({
      score: totalScore,
      maxScore: 10,
      topic,
      difficulty,
      wordCount,
      strengths,
      areasForImprovement,
      missingKeywords,
      idealAnswer,
      feedback,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get student's mock interview history
// @route GET /api/students/mock-interview/history
const getMockInterviewHistory = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id }).select("mockInterviews");
    if (!student) return res.status(404).json({ message: "Student profile not found" });

    res.json(student.mockInterviews || []);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc AI Placement Assistant Chatbot
// @route POST /api/students/assistant-chat
const assistantChat = async (req, res) => {
  try {
    const { message = "" } = req.body;
    if (!message.trim()) {
      return res.status(400).json({ message: "Message is required." });
    }

    const query = message.trim().toLowerCase();
    let reply = "";
    let suggestions = [];

    if (query.includes("score") || query.includes("readiness")) {
      reply = "Your Placement Readiness Score is calculated across 4 pillars (Max 100):\n• Profile & Skills (Up to 30 pts)\n• Technical Assessments (Up to 25 pts)\n• Coding Practice Problems (Up to 25 pts)\n• Learning Roadmap Milestones (Up to 20 pts)\n\nTip: Take an assessment on React or Python to verify your skills and quickly gain +8 to +16 points!";
      suggestions = ["How do I verify a skill?", "Practice coding questions", "Analyze my skill gap"];
    } else if (query.includes("skill gap") || query.includes("job")) {
      reply = "The Skill Gap Analysis module evaluates your current skills against any target job posting. It identifies matched skills and missing skills, calculates your match percentage, and automatically generates a tailored learning roadmap to bridge those gaps!";
      suggestions = ["Open Skill Gap Analysis", "Explore Recommended Jobs", "Generate Learning Roadmap"];
    } else if (query.includes("two sum") || query.includes("coding") || query.includes("algorithm")) {
      reply = "For the Two Sum problem, the brute force approach is O(N^2) using nested loops. The optimal approach uses a Hash Map (Dictionary) in O(N) time and O(N) space: for each element `x`, check if `target - x` exists in your map. If yes, return indices; otherwise, store `x` with its index!";
      suggestions = ["Open Coding Practice", "Hint for Reverse String", "How to prepare DSA?"];
    } else if (query.includes("resume") || query.includes("ats")) {
      reply = "To improve your Resume ATS score:\n1. Include clear section headers (Technical Skills, Projects, Education).\n2. Add quantifiable metrics (e.g. 'Improved speed by 35%').\n3. Use action verbs (Engineered, Architected, Optimized).\n4. Ensure skills from your target job description are explicitly mentioned in your profile.";
      suggestions = ["Upload resume for ATS scan", "What keywords are missing?", "View Readiness Dossier"];
    } else if (query.includes("interview") || query.includes("mock")) {
      reply = "For technical interviews, structure your responses cleanly:\n1. State the core concept directly in 1-2 sentences.\n2. Explain how it works under the hood (e.g. Virtual DOM, Event Loop).\n3. Mention real-world tradeoffs and performance considerations.\n4. Use the new AI Mock Interview module in SkillBridge AI to practice live questions!";
      suggestions = ["Start a Mock Interview", "TCS Placement Pattern", "Amazon SDE Preparation"];
    } else if (query.includes("tcs") || query.includes("infosys") || query.includes("amazon")) {
      reply = "Top campus recruiter patterns:\n• TCS: Cognitive Aptitude + Advanced Coding in Java/Python/C++.\n• Infosys: Hands-on Coding + Reasoning & Pseudo-code.\n• Amazon: 2 Hard/Medium DSA problems on Hash Maps, Trees, or Graphs + 14 Leadership Principles.\nCheck out the Company Prep section for full syllabus and direct practice links!";
      suggestions = ["View Company Placement Kits", "Practice DSA Questions", "Take Java Assessment"];
    } else {
      reply = `I'm your SkillBridge AI Placement Copilot! I can help you with:\n• Identifying your skill gaps for any engineering role\n• Guided hints for coding problems (DSA, Strings, Arrays)\n• Explaining technical concepts (React, Node, Python, SQL)\n• Boosting your Placement Readiness Score toward 100%\n• Practicing with our AI Mock Interviewer\n\nWhat would you like to prepare right now?`;
      suggestions = ["How do I improve my readiness score?", "Give me a coding hint", "How to prepare for campus placements?"];
    }

    res.json({ reply, suggestions });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getProfile,
  updateProfile,
  addSkill,
  updateSkill,
  deleteSkill,
  addProject,
  updateProject,
  deleteProject,
  addCertification,
  updateCertification,
  deleteCertification,
  uploadResume,
  getSkillGap,
  getRoadmap,
  generateRoadmapFromSkillGap,
  updateRoadmapItem,
  toggleRoadmapItem: updateRoadmapItem,
  getReadinessScore,
  getRecommendedJobs,
  getDashboardStats,
  recalculateStudentReadiness,
  evaluateMockInterview,
  getMockInterviewHistory,
  assistantChat,
};
