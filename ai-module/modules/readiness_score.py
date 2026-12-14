"""
Placement Readiness Score module.
Computes a weighted composite score (0-100) from:
  - Verified skills (via profile completeness)
  - Assessment results
  - Projects
  - Certifications
  - Resume quality
"""

WEIGHTS = {
    "skills": 0.20,
    "projects": 0.15,
    "certifications": 0.10,
    "resume": 0.15,
    "assessments": 0.40,
}

# Diminishing-returns caps so quantity alone can't max the score
MAX_SKILLS_FOR_FULL_SCORE = 10
MAX_PROJECTS_FOR_FULL_SCORE = 5
MAX_CERTS_FOR_FULL_SCORE = 5


def _capped_score(count, cap):
    return min(count / cap, 1.0) * 100


def compute_readiness_score(skills_count, projects_count, certifications_count, resume_score, assessment_scores):
    skills_score = _capped_score(skills_count, MAX_SKILLS_FOR_FULL_SCORE)
    projects_score = _capped_score(projects_count, MAX_PROJECTS_FOR_FULL_SCORE)
    certifications_score = _capped_score(certifications_count, MAX_CERTS_FOR_FULL_SCORE)
    resume_score = max(0, min(resume_score, 100))
    assessments_score = sum(assessment_scores) / len(assessment_scores) if assessment_scores else 0

    breakdown = {
        "skills": round(skills_score, 2),
        "projects": round(projects_score, 2),
        "certifications": round(certifications_score, 2),
        "resume": round(resume_score, 2),
        "assessments": round(assessments_score, 2),
    }

    readiness_score = (
        breakdown["skills"] * WEIGHTS["skills"]
        + breakdown["projects"] * WEIGHTS["projects"]
        + breakdown["certifications"] * WEIGHTS["certifications"]
        + breakdown["resume"] * WEIGHTS["resume"]
        + breakdown["assessments"] * WEIGHTS["assessments"]
    )

    return {
        "readinessScore": round(readiness_score, 2),
        "breakdown": breakdown,
    }
