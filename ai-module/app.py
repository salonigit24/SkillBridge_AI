"""
SkillBridge AI - Python AI Microservice
Exposes AI features as REST endpoints consumed by the Node.js backend:
  - Skill Gap Analysis (/skill-gap, /predict-skill-gap)
  - Placement Readiness Score (/readiness-score, /placement-score)
  - Personalized Learning Roadmap (/roadmap, /generate-roadmap)
  - Smart Job Recommendation (/job-recommendation, /recommend-jobs)
  - Resume Analysis (/resume-analysis, /resume-analyze)
  - Coding Practice AI Hint (/coding-hint)
"""

from flask import Flask, request, jsonify
from flask_cors import CORS

from modules.skill_gap import analyze_skill_gap
from modules.readiness_score import compute_readiness_score
from modules.roadmap import generate_roadmap
from modules.job_recommendation import recommend_jobs
from modules.resume_analysis import analyze_resume
from modules.coding_hint import generate_coding_hint

app = Flask(__name__)
CORS(app)


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "service": "SkillBridge AI Module"})


@app.route("/skill-gap", methods=["POST"])
@app.route("/predict-skill-gap", methods=["POST"])
def skill_gap():
    data = request.get_json() or {}
    student_skills = data.get("studentSkills", data.get("student_skills", []))
    required_skills = data.get("requiredSkills", data.get("required_skills", []))
    result = analyze_skill_gap(student_skills, required_skills)
    return jsonify(result)


@app.route("/readiness-score", methods=["POST"])
@app.route("/placement-score", methods=["POST"])
def readiness_score():
    data = request.get_json() or {}
    result = compute_readiness_score(
        skills_count=data.get("skillsCount", data.get("skills_count", 0)),
        projects_count=data.get("projectsCount", data.get("projects_count", 0)),
        certifications_count=data.get("certificationsCount", data.get("certifications_count", 0)),
        resume_score=data.get("resumeScore", data.get("resume_score", 0)),
        assessment_scores=data.get("assessmentScores", data.get("assessment_scores", [])),
    )
    return jsonify(result)


@app.route("/roadmap", methods=["POST"])
@app.route("/generate-roadmap", methods=["POST"])
def roadmap():
    data = request.get_json() or {}
    student_skills = data.get("studentSkills", data.get("student_skills", []))
    required_skills = data.get("requiredSkills", data.get("required_skills", []))
    result = generate_roadmap(student_skills, required_skills)
    return jsonify(result)


@app.route("/job-recommendation", methods=["POST"])
@app.route("/recommend-jobs", methods=["POST"])
def job_recommendation():
    data = request.get_json() or {}
    result = recommend_jobs(
        student_skills=data.get("studentSkills", data.get("student_skills", [])),
        readiness_score=data.get("readinessScore", data.get("readiness_score", 0)),
        jobs=data.get("jobs", []),
    )
    return jsonify(result)


@app.route("/resume-analysis", methods=["POST"])
@app.route("/resume-analyze", methods=["POST"])
def resume_analysis():
    data = request.get_json() or {}
    file_path = data.get("filePath", data.get("file_path"))
    result = analyze_resume(file_path)
    return jsonify(result)


@app.route("/coding-hint", methods=["POST"])
def coding_hint():
    data = request.get_json() or {}
    result = generate_coding_hint(
        problem_slug=data.get("problemSlug", data.get("slug", "")),
        problem_title=data.get("problemTitle", data.get("title", "")),
        topic=data.get("topic", ""),
        user_code=data.get("userCode", ""),
        hint_level=data.get("hintLevel", 1),
    )
    return jsonify(result)


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8000, debug=True)

