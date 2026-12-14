"""
Smart Job Recommendation module.
Ranks open jobs for a student by combining:
  - Skill match percentage (via skill_gap module)
  - Whether the student meets the job's minimum readiness score
Returns job IDs sorted by relevance (best match first).
"""

from modules.skill_gap import analyze_skill_gap


def recommend_jobs(student_skills, readiness_score, jobs, top_n=10):
    scored_jobs = []

    for job in jobs:
        min_readiness = job.get("minReadinessScore", 0)
        if readiness_score < min_readiness:
            continue

        gap_result = analyze_skill_gap(student_skills, job.get("requiredSkills", []))
        scored_jobs.append({
            "jobId": job["id"],
            "matchPercentage": gap_result["matchPercentage"],
        })

    scored_jobs.sort(key=lambda j: j["matchPercentage"], reverse=True)
    recommended_job_ids = [j["jobId"] for j in scored_jobs[:top_n]]

    return {"recommendedJobIds": recommended_job_ids, "scoredJobs": scored_jobs[:top_n]}
