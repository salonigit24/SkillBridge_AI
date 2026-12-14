# SkillBridge AI – Complete System Architecture, Modules & Working Documentation

**Project Title**: SkillBridge AI – AI-Based Skill Gap Analysis and Smart Placement Platform  
**Target Audience**: Students, Recruiters, Placement Officers, and Academic Evaluators  
**Architecture**: React (Vite + Tailwind CSS) $\rightarrow$ Node.js + Express REST API $\rightarrow$ MongoDB Atlas $\rightarrow$ Python Flask AI Microservice  

---

## 1. Project Overview & Core Objectives

SkillBridge AI is an end-to-end smart campus placement readiness platform designed to bridge the gap between engineering students' current technical competencies and industry job requirements. 

### Key Capabilities:
1. **Student Profile & Skill Inventory**: Tracks verified technical skills, projects, certifications, and ATS-analyzed resume data.
2. **Deterministic Skill Gap Analysis**: Compares student competencies against real employer job descriptions using canonical technical skill normalization (e.g. `React` $\leftrightarrow$ `React.js`, `C++` $\leftrightarrow$ `cpp`, `DSA`).
3. **Personalized Learning Roadmap**: Generates structured, milestone-based curricula across Beginner, Intermediate, and Advanced tiers targeting missing skills.
4. **Adaptive MCQ Assessments**: Provides category-wise timed tests with instant auto-grading, answer reviews, leaderboards, and automatic skill verification upon passing.
5. **Sandboxed Coding Practice**: Real in-engine JavaScript execution using Node.js `vm` contexts that test algorithmic solutions against sample and hidden test cases without mock results.
6. **AI Mock Technical Interviewer**: Rubric-based natural language response evaluation measuring technical depth, industry terminology, and STAR formatting.
7. **Transparent 5-Pillar Placement Readiness Score**: A 100-point composite score evaluating Skill Match (30%), Assessments (25%), Coding Practice (20%), Mock Interviews (15%), and Roadmap Completion (10%).
8. **Placement Readiness Dossier**: An official, printable academic report summarizing candidate strengths, verified skills, and placement readiness.

---

## 2. Technology Stack & Port Mapping

| Layer | Technologies Used | Default Port / URL |
| :--- | :--- | :--- |
| **Frontend** | React 18, Vite, Tailwind CSS, Lucide React, Axios, React Router DOM | `http://localhost:5173` |
| **Backend** | Node.js, Express.js, Mongoose ODM, JWT, bcryptjs, Multer | `http://localhost:5000` |
| **Database** | MongoDB Atlas (Cloud Database Cluster) | Configured via `MONGO_URI` |
| **AI Microservice** | Python 3, Flask, Pandas, NumPy, Scikit-learn, PyPDF2 | `http://localhost:8000` |

---

## 3. Mathematical Scoring Formulas & Metrics

### 3.1 Skill Gap Evaluation Formula
$$\text{Skill Match \%} = \left( \frac{\text{Matched Required Skills}}{\text{Total Required Skills}} \right) \times 100$$
$$\text{Skill Gap \%} = 100 - \text{Skill Match \%}$$

* **High Readiness**: $\ge 80\%$ Match
* **Moderate Readiness**: $50\% - 79\%$ Match
* **Needs Improvement**: $< 50\%$ Match

### 3.2 Roadmap Completion Formula
$$\text{Roadmap Progress \%} = \left( \frac{\text{Completed Milestones}}{\text{Total Milestones}} \right) \times 100$$

### 3.3 Assessment Score Formula
$$\text{Assessment Percentage} = \left( \frac{\text{Correct Answers}}{\text{Total Questions}} \right) \times 100$$
* A student passes if $\text{Percentage} \ge 60\%$.
* Passing automatically grants verified status for the category skill on the student's profile.

### 3.4 The 5-Pillar Placement Readiness Score (Max 100 Points)

$$\text{Readiness Score} = P_1 + P_2 + P_3 + P_4 + P_5$$

| Pillar | Metric Evaluated | Component Weight | Formula / Calculation |
| :--- | :--- | :---: | :--- |
| **Pillar 1: Target Skill Match** | Role skill match % (or profile competency baseline) | **30%** | $\frac{\text{Skill Match \%}}{100} \times 30$ |
| **Pillar 2: Technical Assessments** | Passed tests ratio (40%) + average test score (60%) | **25%** | $\left( 0.4 \times \frac{\text{Passed}}{6} + 0.6 \times \frac{\text{Avg Score}}{100} \right) \times 25$ |
| **Pillar 3: Coding Practice** | Ratio of solved algorithmic problems | **20%** | $\left( \frac{\text{Solved Problems}}{\max(10, \text{Total})} \right) \times 20$ |
| **Pillar 4: AI Mock Interview** | Average score out of 10 across interview sessions | **15%** | $\left( \frac{\text{Average Mock Score}}{10} \right) \times 15$ |
| **Pillar 5: Learning Roadmap** | Completed roadmap milestones | **10%** | $\left( \frac{\text{Roadmap Progress \%}}{100} \right) \times 10$ |

---

## 4. Complete Module-by-Module Working

### Module 1: Authentication & Role-Based Access Control
* **Roles**: `student`, `recruiter`, `placement_officer`, `admin`.
* **Registration & Login**: Passwords hashed with `bcryptjs` (salt rounds: 10). Authentication generates a signed JSON Web Token (JWT) containing `{ id, role }`.
* **Route Protection**: `protect` middleware verifies the Bearer token in the `Authorization` header, and `authorizeRoles(...)` restricts endpoints based on user permission.
* **Auto-Profile Initialization**: When a student registers, an empty `Student` document is automatically created in MongoDB referencing the new `User` ID.

### Module 2: Student Profile & Skill Management
* **Dual-Layer Skill Synchronization**: Student skills are stored as both a flat string array (`skills: ["Python", "React"]`) and structured objects (`detailedSkills: [{ name, category, experienceLevel, rating }]`). The backend automatically synchronizes these lists so they never fall out of sync.
* **Instant 1-Click Quick Add**: Clicking any quick-add skill pill (`+ Python`, `+ React`, `+ SQL`) immediately calls `POST /api/students/skills` and persists it directly in MongoDB.
* **Comma-Separated Input**: Typing `Python, React, Node.js` into the skill name input automatically splits and adds each individual skill.
* **Skill Editing**: Allows modifying skill name, category, proficiency level, and star rating (1–5) via `PUT /api/students/skills/:id`.

### Module 3: Skill Gap Analysis Engine
* **Normalization & Alias Dictionary**: Uses `SKILL_ALIASES` mapping to normalize skills before comparison (e.g., `react.js` $\rightarrow$ `react`, `c++` $\rightarrow$ `cpp`, `golang` $\rightarrow$ `go`, `mongodb` $\rightarrow$ `mongodb`). This eliminates false positive substring matches (like `Java` matching `JavaScript`).
* **Zero-Skills Handling**: When a student profile has 0 recorded skills, the page displays an interactive Quick Add panel right on the page. Students can add skills in 1 click without leaving the page.
* **Gap Report Persistence**: Saves matched skills, missing skills, match percentage, and readiness status into MongoDB (`SkillGapReport` collection) and updates `student.latestSkillGap`.

### Module 4: Personalized Learning Roadmap
* **Targeted Milestones**: Uses the missing skills identified in Skill Gap Analysis to generate learning modules across Beginner, Intermediate, and Advanced stages.
* **Progress Tracking**: Students check off milestones as `In Progress` or `Completed`. Overall roadmap completion is calculated and saved in MongoDB (`LearningRoadmap`).
* **Duplicate Prevention**: Reuses existing roadmaps when viewing the same job target, preventing redundant database entries.

### Module 5: Adaptive Technical Assessments
* **Categorized Tests**: MCQ tests covering Python, Java, JavaScript, React, Node.js, SQL, C++, HTML/CSS, DSA, and Quantitative Aptitude.
* **Timer & Navigation**: Countdown timer based on `durationMinutes` with question navigation.
* **Instant Evaluation & Detailed Review**: Calculates test percentage and displays question-by-question explanations, selected answers, and correct answers.
* **Automated Skill Verification**: Passing a test ($\ge 60\%$) automatically marks the category skill as **Verified** with a checkmark badge on the student's profile.

### Module 6: Sandboxed Coding Practice
* **Real Isolated Execution**: Node.js built-in `vm.createContext` evaluates submitted code with a 1000ms execution timeout against actual inputs and expected outputs.
* **Multi-Variable Parsing**: Parses inputs such as `nums = [2, 7, 11, 15], target = 9` using isolated runtime scoping.
* **Anti-Cheat Validation**: Rejects empty submissions, short stubs, or unmodified starter code. Only awards problem completion if all sample and hidden test cases pass.
* **Progress Tracking**: Tracks `solvedProblems`, `attemptedCount`, and problem accuracy percentage.

### Module 7: AI Mock Technical Interview
* **Domain Technical Rubrics**: Evaluates student responses across React, Node.js, Python, SQL, DSA, System Design, and Behavioral (STAR) topics.
* **Natural Language Critique**: Measures word count, detects presence of domain-specific keywords, and identifies missing terminology.
* **Ideal Answer Synthesis**: Provides benchmark technical answers demonstrating best-practice engineering terminology.
* **Database Persistence**: Stores each interview answer, score, topic, and feedback in `student.mockInterviews`, contributing 15% towards the overall Placement Readiness Score.

### Module 8: Jobs & Campus Placement Drives
* **Role Discovery**: Lists full-time jobs, campus drives, and internships posted by verified employers.
* **Dynamic Skill Match Ranking**: Automatically compares the student's skills against job requirements and ranks opportunities by match percentage.
* **Application Tracker**: Students can apply, save jobs, and monitor application status (`Applied`, `Shortlisted`, `Interview Scheduled`, `Selected`, `Rejected`).

### Module 9: Placement Readiness Dashboard & Report
* **5-Pillar Score Cards**: Visual progress bars and earned points for all 5 pillars.
* **Dynamic Recommendations**: Identifies specific next steps to boost the readiness score (e.g., *"Solve 3 more coding problems to gain up to 6.0 points"*).
* **Printable Readiness Dossier**: Clean, printable summary containing student credentials, verified skills, ATS resume metrics, assessment scores, and placement readiness classification.

---

## 5. Complete Database Collections & Schemas

### 1. `User` Collection
* `name`: String
* `email`: String (Unique)
* `password`: String (Bcrypt hash)
* `role`: String (`student`, `recruiter`, `placement_officer`, `admin`)
* `isActive`: Boolean

### 2. `Student` Collection
* `user`: ObjectId $\rightarrow$ `User`
* `college`, `branch`, `graduationYear`, `cgpa`, `phone`, `location`
* `skills`: `[String]`
* `detailedSkills`: `[{ name, category, experienceLevel, rating }]`
* `verifiedSkills`: `[String]`
* `projects`: `[{ title, description, techStack, githubLink, liveDemo, duration, status }]`
* `certifications`: `[{ title, issuer, year, credentialId, credentialUrl }]`
* `resumeUrl`: String
* `resumeAnalysis`: `{ score, atsScore, skillsFound, technicalSkills, suggestions }`
* `latestSkillGap`: `{ job, jobTitle, companyName, matchedSkills, missingSkills, matchPercentage, readinessStatus }`
* `codingProgress`: `{ solvedProblems: [ObjectId], attemptedCount: Number }`
* `mockInterviews`: `[{ topic, question, answer, score, maxScore, difficulty, feedback, idealAnswer, createdAt }]`
* `placementReadinessScore`: Number (0–100)
* `readinessBreakdown`: `{ skillMatch, assessments, codingPractice, mockInterview, roadmap, status, recommendations }`

### 3. `Job` Collection
* `title`: String
* `company`: ObjectId $\rightarrow$ `Company`
* `description`: String
* `requiredSkills`: `[String]`
* `jobType`: String (`Full-time`, `Internship`, `Part-time`)
* `location`: String
* `salaryRange`: String
* `status`: String (`open`, `closed`)

### 4. `Application` Collection
* `student`: ObjectId $\rightarrow$ `Student`
* `job`: ObjectId $\rightarrow$ `Job`
* `status`: String (`applied`, `reviewing`, `shortlisted`, `rejected`, `accepted`)
* `appliedAt`: Date

### 5. `Assessment` & `AssessmentResult` Collections
* `title`, `category`, `durationMinutes`, `passingScorePercentage`
* `questions`: `[{ questionText, options, correctAnswerIndex, explanation, skillTag }]`
* Results: `{ student, assessment, score, maxScore, percentage, passed, detailedReview, skillsVerified }`

### 6. `CodingQuestion` Collection
* `title`, `slug`, `topic`, `difficulty`, `problemStatement`
* `sampleTestCases`: `[{ input, output, explanation }]`
* `hiddenTestCases`: `[{ input, output }]`
* `starterCode`: `{ javascript, python, java, cpp }`

### 7. `LearningRoadmap` Collection
* `student`: ObjectId $\rightarrow$ `Student`
* `basedOnJob`: ObjectId $\rightarrow$ `Job`
* `jobTitle`, `companyName`
* `overallProgress`: Number (0–100)
* `items`: `[{ skillName, level, topics, status, progress, isCompleted }]`

---

## 6. Complete REST API Reference

### Student Endpoints
* `GET /api/students/profile`: Get logged-in student's full profile and skills.
* `PUT /api/students/profile`: Update personal, academic, or social links.
* `POST /api/students/skills`: Add skill (single name or comma-separated).
* `PUT /api/students/skills/:id`: Update skill name, level, or rating.
* `DELETE /api/students/skills/:id`: Remove skill from profile.
* `GET /api/students/skill-gap/:jobId`: Run skill gap analysis for a job.
* `GET /api/students/roadmap`: Get active learning roadmap.
* `GET /api/students/roadmap/:jobId`: Get or create roadmap for a target job.
* `PUT /api/students/roadmap/:roadmapId/items/:itemId`: Update roadmap milestone status.
* `GET /api/students/dashboard-stats`: Fetch comprehensive dashboard metrics and 5-pillar breakdown.
* `POST /api/students/mock-interview/evaluate`: Evaluate mock interview answer and persist in MongoDB.
* `GET /api/students/mock-interview/history`: Retrieve full mock interview history.
* `POST /api/students/assistant-chat`: Query AI placement copilot assistant.

### Coding Practice Endpoints
* `GET /api/coding-questions`: List all coding problems with topic/difficulty filters.
* `GET /api/coding-questions/:identifier`: Get problem description and starter code.
* `POST /api/coding-questions/:id/run`: Run code in sandbox against sample test cases.
* `POST /api/coding-questions/:id/submit`: Submit solution against all test cases.
* `GET /api/coding-questions/my-progress`: Get student's solved problems and accuracy.
* `POST /api/coding-questions/:id/hint`: Get AI algorithmic hint.

### Assessment Endpoints
* `GET /api/assessments`: List available MCQ tests.
* `GET /api/assessments/:id`: Fetch assessment questions.
* `POST /api/assessments/:id/submit`: Submit answers, calculate score, and verify skills.
* `GET /api/assessments/my-results`: View personal assessment history.
* `GET /api/assessments/leaderboard`: View top student leaderboard.

---

## 7. How to Run the Entire Application

### Step 1: Start the Backend Server (Port 5000)
```powershell
cd c:\Users\Admin\Downloads\skillbridge-ai1\skillbridge-ai\skillbridge-ai\backend
npm start
```

### Step 2: Start the Frontend Client (Port 5173)
```powershell
cd c:\Users\Admin\Downloads\skillbridge-ai1\skillbridge-ai\skillbridge-ai\frontend
npm run dev
```

### Step 3: (Optional) Start the Flask AI Microservice (Port 8000)
```powershell
cd c:\Users\Admin\Downloads\skillbridge-ai1\skillbridge-ai\skillbridge-ai\ai-module
python app.py
```
*(Note: If the Flask service is not started, the Node.js backend seamlessly uses its built-in deterministic evaluation fallbacks.)*
