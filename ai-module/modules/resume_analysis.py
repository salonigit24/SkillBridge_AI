"""
Resume Analysis module.
Extracts text from an uploaded resume (PDF/DOCX/TXT) and produces comprehensive
ATS compatibility scoring, skills detection (technical & soft), keyword gap analysis,
and actionable improvement suggestions.
"""

import os
import re

TECHNICAL_SKILLS_TAXONOMY = [
    # Languages
    "python", "java", "c++", "c", "c#", "javascript", "typescript", "go", "golang", "rust",
    "ruby", "php", "swift", "kotlin", "scala", "r", "dart", "sql", "bash", "shell",
    # Frontend
    "react", "react.js", "next.js", "vue", "vue.js", "angular", "html", "html5", "css",
    "css3", "tailwind", "tailwind css", "bootstrap", "redux", "graphql", "sass", "webpack",
    # Backend
    "node.js", "node", "express", "express.js", "django", "flask", "fastapi", "spring",
    "spring boot", "asp.net", "laravel", "rest api", "restful", "microservices",
    # Databases & Cloud
    "mongodb", "postgresql", "postgres", "mysql", "sqlite", "redis", "cassandra", "firebase",
    "aws", "amazon web services", "azure", "google cloud", "gcp", "docker", "kubernetes",
    "git", "github", "gitlab", "ci/cd", "jenkins", "linux",
    # AI/ML & Data
    "machine learning", "deep learning", "nlp", "computer vision", "pandas", "numpy",
    "scikit-learn", "tensorflow", "pytorch", "keras", "opencv", "power bi", "tableau",
    # CS Fundamentals
    "data structures", "algorithms", "dsa", "object oriented programming", "oop",
    "operating systems", "computer networks", "dbms", "system design"
]

SOFT_SKILLS_TAXONOMY = [
    "communication", "leadership", "teamwork", "collaboration", "problem solving",
    "critical thinking", "time management", "adaptability", "work ethic", "creativity",
    "interpersonal skills", "conflict resolution", "presentation", "analytical skills",
    "agile", "scrum", "mentoring", "negotiation", "decision making"
]

SECTION_KEYWORDS = {
    "education": ["education", "academic", "qualification", "degree", "university", "college"],
    "experience": ["experience", "employment", "work history", "internship", "work experience"],
    "projects": ["projects", "personal projects", "academic projects", "key projects"],
    "skills": ["skills", "technical skills", "technologies", "proficiencies", "competencies"],
    "certifications": ["certifications", "certificates", "licenses", "courses completed"],
}

ACTION_VERBS = [
    "built", "developed", "designed", "implemented", "engineered", "created", "optimized",
    "architected", "deployed", "spearheaded", "accelerated", "integrated", "automated",
    "reduced", "increased", "maximized", "managed", "led", "delivered", "mentored"
]


def _extract_text(file_path: str) -> str:
    if not file_path or not os.path.exists(file_path):
        return ""

    ext = os.path.splitext(file_path)[1].lower()
    text = ""

    try:
        if ext == ".pdf":
            from PyPDF2 import PdfReader
            reader = PdfReader(file_path)
            pages_text = []
            for page in reader.pages:
                extracted = page.extract_text()
                if extracted:
                    pages_text.append(extracted)
            text = "\n".join(pages_text)
        elif ext in (".doc", ".docx"):
            import docx
            document = docx.Document(file_path)
            text = "\n".join(p.text for p in document.paragraphs if p.text)
        elif ext in (".txt", ".md"):
            with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
                text = f.read()
    except Exception as e:
        print(f"Resume text extraction failed: {e}")

    return text


def analyze_resume(file_path: str):
    text = _extract_text(file_path).strip()

    if not text:
        return {
            "score": 0,
            "resume_score": 0,
            "ats_compatibility_score": 0,
            "skills_found": [],
            "technical_skills": [],
            "soft_skills": [],
            "missing_keywords": ["education", "experience", "projects", "skills"],
            "suggestions": ["Could not extract text from the resume file. Please ensure it is an ATS-readable PDF or DOCX."],
            "improvement_suggestions": ["Could not extract text from the resume file. Please ensure it is an ATS-readable PDF or DOCX."]
        }

    lower_text = text.lower()
    suggestions = []

    # 1. Section Presence Analysis (30 points)
    sections_detected = []
    missing_sections = []
    for section, variants in SECTION_KEYWORDS.items():
        if any(re.search(rf"\b{re.escape(v)}\b", lower_text) for v in variants):
            sections_detected.append(section)
        else:
            missing_sections.append(section)

    section_score = (len(sections_detected) / len(SECTION_KEYWORDS)) * 30
    if missing_sections:
        suggestions.append(f"Add clear standard headings for missing sections: {', '.join(s.title() for s in missing_sections)}.")

    # 2. Skills Extraction (30 points)
    tech_skills_found = []
    for skill in TECHNICAL_SKILLS_TAXONOMY:
        pattern = rf"\b{re.escape(skill)}\b"
        if re.search(pattern, lower_text):
            tech_skills_found.append(skill.title())

    soft_skills_found = []
    for skill in SOFT_SKILLS_TAXONOMY:
        pattern = rf"\b{re.escape(skill)}\b"
        if re.search(pattern, lower_text):
            soft_skills_found.append(skill.title())

    # Deduplicate preserving order
    tech_skills_found = list(dict.fromkeys(tech_skills_found))
    soft_skills_found = list(dict.fromkeys(soft_skills_found))
    all_skills_found = tech_skills_found + soft_skills_found

    skills_score = min(len(tech_skills_found) / 8.0, 1.0) * 20 + min(len(soft_skills_found) / 4.0, 1.0) * 10
    if len(tech_skills_found) < 5:
        suggestions.append("Enrich your technical skills section with more core tools, frameworks, and languages you have used.")
    if len(soft_skills_found) < 2:
        suggestions.append("Highlight soft skills like Teamwork, Problem Solving, or Agile methodology in your project descriptions.")

    # 3. Action Verbs & Impact / Metrics (20 points)
    verbs_count = sum(1 for v in ACTION_VERBS if re.search(rf"\b{re.escape(v)}\b", lower_text))
    verb_score = min(verbs_count / 5.0, 1.0) * 10

    # Quantifiable metrics detection (numbers with %, $, k, or metric benchmarks)
    metric_matches = re.findall(r"\b(?:\d+%\s*|\d+\+\s*|\d+\s*(?:users|clients|stars|downloads|ms|seconds|x|percent))\b", lower_text)
    metric_score = min(len(metric_matches) / 3.0, 1.0) * 10

    if verbs_count < 4:
        suggestions.append("Start bullet points with strong impact action verbs (e.g., Developed, Engineered, Optimized, Architected).")
    if len(metric_matches) < 2:
        suggestions.append("Include measurable achievements with numbers and percentages (e.g., 'Improved query latency by 35%').")

    # 4. Length, Readability & Formatting (20 points)
    words = re.findall(r"\b\w+\b", lower_text)
    word_count = len(words)
    if 300 <= word_count <= 850:
        length_score = 20
    elif word_count < 300:
        length_score = max(5, (word_count / 300.0) * 20)
        suggestions.append("Your resume appears brief. Add more detailed bullet points describing your project contributions.")
    else:
        length_score = 14
        suggestions.append("Your resume exceeds standard 1-page length for entry-level / campus placements. Aim for 400-700 concise words.")

    # ATS Compatibility Score Calculation
    ats_score = round(section_score + (skills_score * 0.7) + verb_score + metric_score + (length_score * 0.8), 1)
    ats_score = min(max(ats_score, 10.0), 98.0)

    # Composite Resume Score
    total_resume_score = round(section_score + skills_score + verb_score + metric_score + length_score, 1)
    total_resume_score = min(max(total_resume_score, 15.0), 99.0)

    # Missing Recommended Keywords
    recommended_pool = ["git", "rest api", "testing", "agile", "sql", "linux", "cloud", "docker"]
    missing_keywords = [kw for kw in recommended_pool if kw not in lower_text]

    return {
        "score": total_resume_score,
        "resume_score": total_resume_score,
        "ats_compatibility_score": ats_score,
        "skills_found": all_skills_found,
        "technical_skills": tech_skills_found,
        "soft_skills": soft_skills_found,
        "missing_keywords": missing_keywords,
        "suggestions": suggestions,
        "improvement_suggestions": suggestions,
    }
