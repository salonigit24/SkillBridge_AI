"""
Skill Gap Analysis module.
Compares a student's skills against a job's required skills using
TF-IDF + cosine similarity so near-matches (e.g. "ReactJS" vs "React")
are recognized. Identifies strong skills, weak skills, skill gap percentage,
and overall readiness.
"""

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


def _normalize(skill: str) -> str:
    return skill.strip().lower().replace(".", "").replace("js", " js").replace("-", " ")


def analyze_skill_gap(student_skills, required_skills, similarity_threshold=0.5):
    if not required_skills:
        return {
            "matchedSkills": [],
            "matching_skills": [],
            "missingSkills": [],
            "missing_skills": [],
            "matchPercentage": 0,
            "skill_gap_percentage": 100,
            "readiness_score": 0,
            "strong_skills": [],
            "weak_skills": [],
        }

    student_norm = [_normalize(s) for s in (student_skills or [])]
    matched_skills = []
    missing_skills = []
    strong_skills = []
    weak_skills = []

    vectorizer = None
    student_vectors = None
    if student_norm:
        all_terms = list(set(student_norm + [_normalize(s) for s in required_skills]))
        vectorizer = TfidfVectorizer().fit(all_terms)
        student_vectors = vectorizer.transform(student_norm)

    for req_skill in required_skills:
        req_norm = _normalize(req_skill)
        is_exact = False
        is_close = False

        # Exact or substring match
        if any(req_norm == s or req_norm in s or s in req_norm for s in student_norm):
            is_exact = True
        elif student_norm and vectorizer is not None:
            req_vector = vectorizer.transform([req_norm])
            similarities = cosine_similarity(req_vector, student_vectors)
            max_sim = similarities.max() if similarities.size > 0 else 0
            if max_sim >= 0.75:
                is_exact = True
            elif max_sim >= similarity_threshold:
                is_close = True

        if is_exact:
            matched_skills.append(req_skill)
            strong_skills.append(req_skill)
        elif is_close:
            matched_skills.append(req_skill)
            weak_skills.append(req_skill)
        else:
            missing_skills.append(req_skill)
            weak_skills.append(req_skill)

    match_percentage = round((len(matched_skills) / len(required_skills)) * 100, 2)
    gap_percentage = round(100.0 - match_percentage, 2)
    readiness_score = round(match_percentage * 0.9 + (len(strong_skills) / max(len(required_skills), 1)) * 10, 1)
    readiness_score = min(readiness_score, 100.0)

    return {
        "matchedSkills": matched_skills,
        "matching_skills": matched_skills,
        "missingSkills": missing_skills,
        "missing_skills": missing_skills,
        "matchPercentage": match_percentage,
        "skill_gap_percentage": gap_percentage,
        "readiness_score": readiness_score,
        "strong_skills": strong_skills,
        "weak_skills": weak_skills,
    }

