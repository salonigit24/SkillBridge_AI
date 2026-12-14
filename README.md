# SkillBridge AI – AI-Based Skill Gap Analysis and Smart Placement Readiness Platform

A full-stack, role-based platform that makes campus placement **skill-based instead of
certificate-based**. Students get an AI-driven skill gap analysis, a personalized
learning roadmap, and a placement readiness score; recruiters post jobs and shortlist
candidates using verified skill data; placement officers monitor progress and generate
reports; admins manage the platform.

## Tech Stack

| Layer     | Technology                          |
|-----------|--------------------------------------|
| Frontend  | React.js (Vite) + Tailwind CSS + React Router |
| Backend   | Node.js + Express.js                |
| Database  | MongoDB (Mongoose)                  |
| Auth      | JWT (role-based access control)     |
| AI Module | Python + Flask + Scikit-learn       |

## Project Structure

```
skillbridge-ai/
├── backend/            # Node.js + Express REST API
│   ├── config/         # DB connection
│   ├── controllers/    # Route handlers (business logic)
│   ├── middleware/     # JWT auth + role-based access control
│   ├── models/         # Mongoose schemas
│   ├── routes/         # Express routers
│   ├── utils/          # Token generation, file upload (multer)
│   └── server.js
├── frontend/            # React (Vite) SPA
│   └── src/
│       ├── components/  # Navbar, Sidebar, ProtectedRoute
│       ├── context/     # AuthContext (JWT session)
│       ├── pages/        # Student / Recruiter / PlacementOfficer / Admin / Auth
│       └── services/     # Axios API client
└── ai-module/            # Python Flask microservice
    ├── app.py             # REST endpoints
    └── modules/
        ├── skill_gap.py          # TF-IDF + cosine similarity skill matching
        ├── readiness_score.py    # Weighted placement readiness score
        ├── roadmap.py            # Personalized learning roadmap generator
        ├── job_recommendation.py # Ranks jobs by fit
        └── resume_analysis.py    # Resume text extraction + heuristic scoring
```

## How the Pieces Connect

1. **Frontend (React)** talks only to the **Node/Express backend** over REST (`/api/...`),
   using a JWT stored in `localStorage` and attached via an Axios interceptor.
2. **Backend (Node/Express)** owns MongoDB, authentication, and role-based authorization.
   For any AI-powered feature (skill gap, roadmap, readiness score, job recommendation,
   resume analysis), it calls out to the **Python AI microservice** over HTTP and stores
   the result in MongoDB.
3. **AI Module (Python/Flask)** is stateless — it receives plain JSON, runs scikit-learn /
   heuristic logic, and returns JSON. It does not talk to MongoDB directly, which keeps
   the AI layer swappable and independently testable.

```
React (Vite, :3000) → Express API (:5000) → MongoDB
                              ↓
                    Flask AI Service (:8000)
```

## Getting Started

### 1. Backend
```bash
cd backend
cp .env.example .env      # fill in MONGO_URI, JWT_SECRET, etc.
npm install
npm run dev                # starts on http://localhost:5000
```

### 2. AI Module
```bash
cd ai-module
python -m venv venv && source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
python app.py               # starts on http://localhost:8000
```

### 3. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev                 # starts on http://localhost:3000
```

Run all three simultaneously (three terminals) for the full app to work end to end.

## Roles & Flow

- **Student** → register → build profile (skills, projects, certifications, resume) →
  run Skill Gap Analysis against a job → get a Learning Roadmap → take Skill Assessments →
  see Placement Readiness Score → get Job Recommendations → apply.
- **Recruiter** → register company → post jobs (skills, eligibility, salary) → view
  applications with skill-match % and assessment scores → shortlist → schedule interviews.
- **Placement Officer** → verify companies → monitor all students' readiness scores →
  generate placement reports.
- **Admin** → manage users, companies, jobs, assessments platform-wide.

## What's Implemented vs. What to Extend

This scaffold is **fully wired end-to-end** (auth, models, routes, controllers, AI
endpoints, and matching React pages/dashboards for every role) so it runs out of the box
against an empty database. For a final-year submission you'll likely want to extend:

- Seed data script (sample students/companies/jobs/assessments) for demos.
- Richer skill-gap matching (embeddings instead of TF-IDF) and a real resource dataset
  for the roadmap (currently uses templated Coursera/LeetCode links).
- File storage for resumes (currently local disk via multer; swap for S3/Cloudinary in
  production).
- Email notifications (interview scheduling, shortlist alerts).
- Unit/integration tests and CI.
- Deployment configs (Docker Compose tying frontend/backend/AI module together).

## Default Ports

| Service        | Port |
|----------------|------|
| Frontend (Vite)| 3000 |
| Backend (Express) | 5000 |
| AI Module (Flask) | 8000 |
