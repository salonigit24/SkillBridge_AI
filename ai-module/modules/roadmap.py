"""
Personalized Learning Roadmap module.
Generates structured multi-tier roadmaps (Beginner, Intermediate, Advanced)
with estimated hours, curated resources, and practice tasks for missing skills.
"""

from modules.skill_gap import analyze_skill_gap

SKILL_CURRICULUM = {
    "react": {
        "beginner": ["JSX, Components & Props", "State with useState", "Handling Events & Lists"],
        "intermediate": ["useEffect & Lifecycle", "Custom Hooks & Context API", "React Router & Form Handling"],
        "advanced": ["Performance Optimization (useMemo, useCallback)", "State Management (Redux/Zustand)", "SSR/SSG with Next.js"],
        "hours": 50,
        "resources": [
            {"title": "Official React Documentation", "url": "https://react.dev", "type": "Documentation"},
            {"title": "Full Stack Open - Modern Web", "url": "https://fullstackopen.com", "type": "Course"}
        ],
        "tasks": ["Build a Task Management App with filters", "Build an E-commerce Cart with Context API"]
    },
    "python": {
        "beginner": ["Variables, Data Types & Operators", "Control Flow & Functions", "Lists, Tuples, Dictionaries & Sets"],
        "intermediate": ["Object Oriented Programming (OOP)", "File Handling & Exception Handling", "List Comprehensions & Lambdas"],
        "advanced": ["Decorators, Generators & Context Managers", "Multithreading & Asyncio", "Package Building & PyTest"],
        "hours": 45,
        "resources": [
            {"title": "Official Python Tutorial", "url": "https://docs.python.org/3/tutorial/", "type": "Documentation"},
            {"title": "Automate the Boring Stuff with Python", "url": "https://automatetheboringstuff.com/", "type": "Book"}
        ],
        "tasks": ["Build a CLI Password Manager", "Web Scraper for Placement Opportunities with BeautifulSoup"]
    },
    "node.js": {
        "beginner": ["Node.js Runtime & Event Loop Basics", "Core Modules (fs, path, http)", "npm & Package Management"],
        "intermediate": ["Express.js Routing & Middleware", "RESTful API Design & Validation", "MongoDB / Mongoose Integration"],
        "advanced": ["Authentication with JWT & Cookies", "WebSockets / Real-time with Socket.io", "Error Handling & Logging (Winston)"],
        "hours": 55,
        "resources": [
            {"title": "Node.js Official Guides", "url": "https://nodejs.org/en/learn", "type": "Documentation"},
            {"title": "Express.js Guide", "url": "https://expressjs.com/", "type": "Documentation"}
        ],
        "tasks": ["Build a RESTful Student CRUD API", "Build a Real-time Chat or Notification Service"]
    },
    "sql": {
        "beginner": ["Relational Database Concepts", "SELECT, WHERE, ORDER BY, GROUP BY", "Aggregate Functions (COUNT, SUM, AVG)"],
        "intermediate": ["INNER, LEFT, RIGHT, FULL OUTER JOINs", "Subqueries & Common Table Expressions (CTEs)", "Database Constraints & Keys"],
        "advanced": ["Indexing & Query Optimization", "Stored Procedures & Triggers", "Transactions & ACID Compliance"],
        "hours": 35,
        "resources": [
            {"title": "SQLZoo Interactive Tutorial", "url": "https://sqlzoo.net/", "type": "Interactive"},
            {"title": "Mode Analytics SQL Tutorial", "url": "https://mode.com/sql-tutorial/", "type": "Tutorial"}
        ],
        "tasks": ["Design a Placement Management Schema", "Write 15 Complex Analytical SQL Queries with Joins & Aggregations"]
    },
    "dsa": {
        "beginner": ["Time & Space Complexity (Big O)", "Arrays, Strings & Two Pointers", "Hashing & Hash Maps"],
        "intermediate": ["Linked Lists, Stacks & Queues", "Binary Trees & Binary Search Trees", "Recursion & Backtracking"],
        "advanced": ["Graphs (BFS, DFS, Dijkstra)", "Dynamic Programming (1D & 2D)", "Trie & Disjoint Set (Union-Find)"],
        "hours": 70,
        "resources": [
            {"title": "NeetCode DSA Roadmap", "url": "https://neetcode.io/roadmap", "type": "Roadmap"},
            {"title": "GeeksforGeeks DSA", "url": "https://www.geeksforgeeks.org/dsa-tutorial-learn-data-structures-and-algorithms/", "type": "Tutorial"}
        ],
        "tasks": ["Solve 50 LeetCode Easy & Medium Problems", "Implement LRU Cache from scratch"]
    }
}


def _slug(skill: str) -> str:
    return skill.strip().lower().replace(" ", "-")


def generate_roadmap(student_skills, required_skills):
    gap_result = analyze_skill_gap(student_skills, required_skills)
    missing_skills = gap_result["missingSkills"]

    items = []
    beginner_topics = []
    intermediate_topics = []
    advanced_topics = []
    resources = []
    practice_tasks = []
    total_hours = 0

    skills_to_process = missing_skills if missing_skills else (required_skills[:3] if required_skills else ["dsa", "react"])

    for skill in skills_to_process:
        slug = _slug(skill)
        curr = SKILL_CURRICULUM.get(slug)

        if curr:
            beginner_topics.extend([f"{skill}: {t}" for t in curr["beginner"]])
            intermediate_topics.extend([f"{skill}: {t}" for t in curr["intermediate"]])
            advanced_topics.extend([f"{skill}: {t}" for t in curr["advanced"]])
            total_hours += curr["hours"]
            resources.extend(curr["resources"])
            practice_tasks.extend(curr["tasks"])
        else:
            beginner_topics.extend([
                f"{skill}: Fundamentals, syntax, and architecture",
                f"{skill}: Basic tooling and environment setup"
            ])
            intermediate_topics.extend([
                f"{skill}: Core features and standard libraries",
                f"{skill}: Practical implementation in small modules"
            ])
            advanced_topics.extend([
                f"{skill}: Production readiness, performance tuning, and security"
            ])
            total_hours += 30
            resources.append({
                "title": f"{skill} Documentation & Search",
                "url": f"https://www.coursera.org/search?query={skill}",
                "type": "Course"
            })
            practice_tasks.append(f"Create a hands-on project utilizing {skill}")

        # Maintain flat items array for backwards compatibility
        items.append({
            "skill": skill,
            "recommendationType": "course",
            "title": f"Master {skill} - Fundamental Concepts",
            "resourceUrl": f"https://www.coursera.org/search?query={skill}",
            "priority": "high",
            "isCompleted": False,
        })
        items.append({
            "skill": skill,
            "recommendationType": "coding-practice",
            "title": f"Practice {skill} coding challenges",
            "resourceUrl": f"https://leetcode.com/problemset/all/?search={slug}",
            "priority": "medium",
            "isCompleted": False,
        })
        items.append({
            "skill": skill,
            "recommendationType": "project",
            "title": f"Build a portfolio project showcasing {skill}",
            "resourceUrl": "",
            "priority": "medium",
            "isCompleted": False,
        })

    # Add general placement preparation topics
    beginner_topics.append("General: Quantitative Aptitude & Logical Reasoning Basics")
    intermediate_topics.append("General: Data Interpretation & Verbal Ability")
    advanced_topics.append("General: Technical Mock Interviews & HR Behavioral Round Prep")
    total_hours += 15

    items.append({
        "skill": "General",
        "recommendationType": "aptitude",
        "title": "Daily Quantitative & Logical Reasoning Practice",
        "resourceUrl": "https://www.indiabix.com/",
        "priority": "medium",
        "isCompleted": False,
    })
    items.append({
        "skill": "General",
        "recommendationType": "interview-prep",
        "title": "Mock Technical & HR Placement Interview Prep",
        "resourceUrl": "",
        "priority": "medium",
        "isCompleted": False,
    })

    return {
        "items": items,
        "missingSkills": missing_skills,
        "missing_skills": missing_skills,
        "beginner_topics": beginner_topics,
        "intermediate_topics": intermediate_topics,
        "advanced_topics": advanced_topics,
        "estimated_hours": total_hours,
        "resources": resources,
        "practice_tasks": practice_tasks,
        "progress": 0,
    }

