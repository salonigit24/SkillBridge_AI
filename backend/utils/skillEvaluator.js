/**
 * SkillBridge AI - Transparent Skill Comparison & Placement Readiness Evaluation
 * Adheres strictly to academic placement guidelines and consistent mathematical formulas.
 */

// Canonical alias dictionary for accurate technical skill normalization
const SKILL_ALIASES = {
  "c++": "cpp",
  "cplusplus": "cpp",
  "cpp": "cpp",
  "c#": "csharp",
  "csharp": "csharp",
  "golang": "go",
  "go": "go",
  "react": "react",
  "react.js": "react",
  "reactjs": "react",
  "node": "node",
  "node.js": "node",
  "nodejs": "node",
  "express": "express",
  "express.js": "express",
  "expressjs": "express",
  "vue": "vue",
  "vue.js": "vue",
  "vuejs": "vue",
  "angular": "angular",
  "angular.js": "angular",
  "angularjs": "angular",
  "mongo": "mongodb",
  "mongodb": "mongodb",
  "postgres": "postgresql",
  "postgresql": "postgresql",
  "postgres sql": "postgresql",
  "mysql": "mysql",
  "sql server": "sqlserver",
  "mssql": "sqlserver",
  "dsa": "dsa",
  "data structures": "dsa",
  "data structures and algorithms": "dsa",
  "data structures & algorithms": "dsa",
  "html": "html",
  "html5": "html",
  "css": "css",
  "css3": "css",
  "html/css": "htmlcss",
  "html & css": "htmlcss",
  "javascript": "javascript",
  "js": "javascript",
  "typescript": "typescript",
  "ts": "typescript",
  "python": "python",
  "py": "python",
  "java": "java",
  "git": "git",
  "github": "github",
  "git/github": "git",
  "git & github": "git",
  "docker": "docker",
  "kubernetes": "kubernetes",
  "k8s": "kubernetes",
  "aws": "aws",
  "amazon web services": "aws",
  "gcp": "gcp",
  "google cloud": "gcp",
  "azure": "azure",
  "microsoft azure": "azure",
};

/**
 * Normalizes a skill string for comparison (lowercase, trimmed, canonical alias resolved)
 */
function normalizeSkill(s) {
  if (!s || typeof s !== "string") return "";
  const raw = s.trim().toLowerCase();
  if (SKILL_ALIASES[raw]) return SKILL_ALIASES[raw];

  // Strip punctuation and spacing
  const cleaned = raw.replace(/[._\-\s/&]/g, "");
  return SKILL_ALIASES[cleaned] || cleaned;
}

/**
 * Compares student skills against job required skills
 * Returns matchedSkills, missingSkills, matchPercentage, skillGapPercentage, readinessStatus
 */
function analyzeSkillGap(studentSkills = [], requiredSkills = []) {
  if (!Array.isArray(requiredSkills) || requiredSkills.length === 0) {
    return {
      matchedSkills: [],
      missingSkills: [],
      matchPercentage: 0,
      skillGapPercentage: 0,
      readinessStatus: "No Requirements Defined",
      message: "This role does not have defined required skills.",
    };
  }

  // Handle student with 0 skills
  if (!Array.isArray(studentSkills) || studentSkills.length === 0) {
    return {
      matchedSkills: [],
      missingSkills: [...requiredSkills],
      matchPercentage: 0,
      skillGapPercentage: 100,
      readinessStatus: "Needs Improvement",
      message: "Please add your skills to your profile before running skill gap analysis.",
    };
  }

  // Map student skills to normalized tokens
  const normStudentSkills = new Set(
    studentSkills
      .map(normalizeSkill)
      .filter((s) => s.length > 0)
  );

  const matchedSkills = [];
  const missingSkills = [];

  requiredSkills.forEach((reqSkill) => {
    const normReq = normalizeSkill(reqSkill);
    if (!normReq) return;

    if (normStudentSkills.has(normReq)) {
      matchedSkills.push(reqSkill);
    } else {
      missingSkills.push(reqSkill);
    }
  });

  const totalRequired = requiredSkills.length;
  const matchPercentage = Math.round((matchedSkills.length / totalRequired) * 100);
  const skillGapPercentage = 100 - matchPercentage;

  let readinessStatus = "Needs Improvement";
  if (matchPercentage >= 80) {
    readinessStatus = "High Readiness";
  } else if (matchPercentage >= 50) {
    readinessStatus = "Moderate Readiness";
  }

  return {
    matchedSkills,
    missingSkills,
    matchPercentage,
    skillGapPercentage,
    readinessStatus,
  };
}

/**
 * Documented 5-Pillar Placement Readiness Score Formula (Max 100 Points)
 * Weights:
 *   1. Target Skill Match / Profile Competency: 30%
 *   2. Technical Assessment Performance:        25%
 *   3. Coding Practice Challenges Solved:       20%
 *   4. AI Mock Technical Interview:             15%
 *   5. Learning Roadmap Completion:             10%
 * Total: 30 + 25 + 20 + 15 + 10 = 100%
 */
function calculateReadinessScore({
  skillMatchPercentage = null,
  skillsCount = 0,
  projectsCount = 0,
  certificationsCount = 0,
  passedAssessmentsCount = 0,
  totalAssessmentsAvailable = 6,
  averageAssessmentScore = 0,
  codingProblemsSolvedCount = 0,
  totalCodingProblemsAvailable = 10,
  mockInterviewsCount = 0,
  averageMockInterviewScore = 0, // out of 10
  roadmapProgress = 0, // 0 - 100
}) {
  // 1. Skill Match & Profile (Weight: 30%)
  let skillMatchComponentScore = 0;
  let skillMatchDetail = "";
  if (typeof skillMatchPercentage === "number" && skillMatchPercentage >= 0) {
    skillMatchComponentScore = Math.min(100, Math.max(0, skillMatchPercentage));
    skillMatchDetail = `${skillMatchComponentScore}% Match with Target Role`;
  } else {
    // Baseline profile calculation if no skill gap target analyzed yet
    const skillsBase = Math.min(60, (skillsCount / 5) * 60);
    const projectsBase = projectsCount > 0 ? Math.min(25, projectsCount * 12.5) : 0;
    const certsBase = certificationsCount > 0 ? Math.min(15, certificationsCount * 7.5) : 0;
    skillMatchComponentScore = Math.min(100, Math.round(skillsBase + projectsBase + certsBase));
    skillMatchDetail = `${skillsCount} Skills, ${projectsCount} Projects, ${certificationsCount} Certifications`;
  }
  const earnedSkillMatch = Number(((skillMatchComponentScore / 100) * 30).toFixed(1));

  // 2. Technical Assessments (Weight: 25%)
  let assessmentComponentScore = 0;
  let assessmentDetail = "No assessments passed yet";
  if (passedAssessmentsCount > 0) {
    const testsRatio = Math.min(1, passedAssessmentsCount / Math.max(totalAssessmentsAvailable, 1));
    const scoreRatio = Math.min(1, Math.max(0, averageAssessmentScore / 100));
    assessmentComponentScore = Math.min(100, Math.round(testsRatio * 40 + scoreRatio * 60));
    assessmentDetail = `${passedAssessmentsCount} Passed (Avg: ${Math.round(averageAssessmentScore)}%)`;
  }
  const earnedAssessments = Number(((assessmentComponentScore / 100) * 25).toFixed(1));

  // 3. Coding Practice (Weight: 20%)
  const codingTotal = Math.max(totalCodingProblemsAvailable, 1);
  const codingComponentScore = Math.min(100, Math.round((codingProblemsSolvedCount / codingTotal) * 100));
  const earnedCoding = Number(((codingComponentScore / 100) * 20).toFixed(1));
  const codingDetail = `${codingProblemsSolvedCount} of ${codingTotal} Problems Solved`;

  // 4. AI Mock Interview (Weight: 15%)
  let mockInterviewComponentScore = 0;
  let mockInterviewDetail = "No mock interviews completed yet";
  if (mockInterviewsCount > 0) {
    mockInterviewComponentScore = Math.min(100, Math.round((averageMockInterviewScore / 10) * 100));
    mockInterviewDetail = `${mockInterviewsCount} Taken (Avg: ${averageMockInterviewScore.toFixed(1)}/10)`;
  }
  const earnedMockInterview = Number(((mockInterviewComponentScore / 100) * 15).toFixed(1));

  // 5. Learning Roadmap Completion (Weight: 10%)
  const roadmapComponentScore = Math.min(100, Math.max(0, Math.round(roadmapProgress)));
  const earnedRoadmap = Number(((roadmapComponentScore / 100) * 10).toFixed(1));
  const roadmapDetail = `${roadmapComponentScore}% Milestones Completed`;

  // Total Composite Score
  const totalRaw = earnedSkillMatch + earnedAssessments + earnedCoding + earnedMockInterview + earnedRoadmap;
  const readinessScore = Math.min(100, Math.max(0, Math.round(totalRaw)));

  // Status and Readiness Classification
  const totalActivitiesCompleted =
    (passedAssessmentsCount > 0 ? 1 : 0) +
    (codingProblemsSolvedCount > 0 ? 1 : 0) +
    (mockInterviewsCount > 0 ? 1 : 0) +
    (roadmapProgress > 0 ? 1 : 0);

  let status = "Needs Initial Assessment";
  if (totalActivitiesCompleted === 0 && skillsCount === 0) {
    status = "Not Enough Data";
  } else if (readinessScore >= 75) {
    status = "High Readiness";
  } else if (readinessScore >= 45) {
    status = "Moderate Readiness";
  } else {
    status = "Needs Core Preparation";
  }

  // Construct Actionable Recommendations to improve score
  const recommendations = [];
  if (codingProblemsSolvedCount < codingTotal) {
    const diff = codingTotal - codingProblemsSolvedCount;
    recommendations.push(`Solve ${diff} more coding problem${diff > 1 ? "s" : ""} to gain up to ${(20 - earnedCoding).toFixed(1)} points.`);
  }
  if (mockInterviewsCount === 0) {
    recommendations.push("Complete an AI Mock Technical Interview to earn up to 15.0 points.");
  }
  if (passedAssessmentsCount === 0) {
    recommendations.push("Attempt and pass a technical assessment to verify your skills and gain up to 25.0 points.");
  }
  if (roadmapProgress < 100) {
    recommendations.push(`Progress on your learning roadmap milestones to gain up to ${(10 - earnedRoadmap).toFixed(1)} points.`);
  }
  if (skillMatchPercentage !== null && skillMatchPercentage < 80) {
    recommendations.push("Bridge missing competencies identified in Skill Gap Analysis to boost your skill match.");
  }

  return {
    readinessScore,
    status,
    weights: {
      skillMatch: 30,
      assessments: 25,
      codingPractice: 20,
      mockInterview: 15,
      roadmap: 10,
    },
    breakdown: {
      skillMatch: {
        weight: 30,
        score: skillMatchComponentScore,
        earned: earnedSkillMatch,
        detail: skillMatchDetail,
      },
      assessments: {
        weight: 25,
        score: assessmentComponentScore,
        earned: earnedAssessments,
        detail: assessmentDetail,
      },
      codingPractice: {
        weight: 20,
        score: codingComponentScore,
        earned: earnedCoding,
        detail: codingDetail,
      },
      mockInterview: {
        weight: 15,
        score: mockInterviewComponentScore,
        earned: earnedMockInterview,
        detail: mockInterviewDetail,
      },
      roadmap: {
        weight: 10,
        score: roadmapComponentScore,
        earned: earnedRoadmap,
        detail: roadmapDetail,
      },
    },
    recommendations,
  };
}

module.exports = {
  normalizeSkill,
  analyzeSkillGap,
  calculateReadinessScore,
  SKILL_ALIASES,
};
