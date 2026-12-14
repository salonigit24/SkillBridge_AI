import { useState } from "react";
import { Link } from "react-router-dom";
import Sidebar from "../../components/Sidebar";

const links = [
  { to: "/student/dashboard", label: "Overview" },
  { to: "/student/profile", label: "My Profile" },
  { to: "/student/skill-gap", label: "Skill Gap Analysis" },
  { to: "/student/roadmap", label: "Learning Roadmap" },
  { to: "/student/assessments", label: "Assessments" },
  { to: "/student/coding-practice", label: "Coding Practice" },
  { to: "/student/jobs", label: "Jobs & Internships" },
  { to: "/student/mock-interview", label: "AI Mock Interview" },
  { to: "/student/company-prep", label: "Company Prep" },
  { to: "/student/report", label: "Readiness Report" },
];

const COMPANIES = [
  {
    id: "tcs",
    name: "TCS (Tata Consultancy Services)",
    logo: "🏢",
    tier: "Mass Recruiter & Digital",
    packageRange: "₹3.36 LPA (Ninja) · ₹7.0 LPA (Digital) · ₹9.0 LPA (Prime)",
    eligibility: "60% or 6.0 CGPA throughout 10th, 12th, and B.Tech. Max 1 active backlog.",
    rounds: [
      {
        roundNumber: 1,
        title: "Foundation Section (Cognitive)",
        duration: "75 Minutes",
        pattern: "Numerical Ability (20Q), Verbal Ability (25Q), Reasoning Ability (20Q)",
        negativeMarking: "No negative marking",
      },
      {
        roundNumber: 2,
        title: "Advanced Cognitive & Hands-on Coding",
        duration: "90 Minutes",
        pattern: "Advanced Quantitative (15Q), Advanced Reasoning (10Q), 2 Coding Questions (Strings, Arrays)",
        negativeMarking: "Partial marking for test cases",
      },
      {
        roundNumber: 3,
        title: "Technical + Managerial + HR Interview",
        duration: "30–45 Minutes",
        pattern: "Core CS Fundamentals (OOPs, DBMS, SQL, OS), Project Walkthrough, Resume Defense",
        negativeMarking: "N/A",
      },
    ],
    frequentTopics: [
      "Array manipulation & Two Pointers",
      "String reversals, anagrams, and palindromes",
      "SQL Joins & Group By queries",
      "Object-Oriented Programming (Java/C++/Python)",
      "Time complexity of sorting algorithms",
    ],
    recommendedPractice: {
      assessment: "Aptitude & Java",
      codingTopic: "Arrays & Strings",
    },
  },
  {
    id: "infosys",
    name: "Infosys",
    logo: "💼",
    tier: "IT Services & R&D",
    packageRange: "₹3.6 LPA (System Engineer) · ₹6.5 LPA (DSE) · ₹9.5 LPA (Specialist Programmer)",
    eligibility: "65% or 6.5 CGPA in B.Tech with no active backlogs.",
    rounds: [
      {
        roundNumber: 1,
        title: "Online Assessment (Cognitive & Pseudo-code)",
        duration: "100 Minutes",
        pattern: "Reasoning (15Q), Technical Mathematical Ability (10Q), Verbal (20Q), Pseudo-code (5Q), Numerical Puzzle (4Q)",
        negativeMarking: "No negative marking",
      },
      {
        roundNumber: 2,
        title: "HackWithInfy / SP Hands-on Coding",
        duration: "3 Hours (for DSE & SP roles)",
        pattern: "3 Algorithmic Problems: 1 Medium (Greedy/Two Pointers), 1 Hard (Dynamic Programming), 1 Hard (Graphs/Trees)",
        negativeMarking: "Strict time limits & memory limits",
      },
      {
        roundNumber: 3,
        title: "Technical & Behavioral Interview",
        duration: "30–40 Minutes",
        pattern: "Data structures, DBMS transactions, web frameworks, and final year project architecture",
        negativeMarking: "N/A",
      },
    ],
    frequentTopics: [
      "Dynamic Programming (0/1 Knapsack, Subsets)",
      "Tree Traversals (Inorder, Preorder, Postorder)",
      "Relational Database Normalization",
      "Exception handling & memory management",
      "RESTful API design concepts",
    ],
    recommendedPractice: {
      assessment: "Python & SQL",
      codingTopic: "Basic Algorithms & Arrays",
    },
  },
  {
    id: "amazon",
    name: "Amazon",
    logo: "📦",
    tier: "Product / FAANG",
    packageRange: "₹28 – 44 LPA (SDE-1) · ₹80,000/mo (Intern)",
    eligibility: "No strict percentage criteria; strong algorithmic and system design foundation required.",
    rounds: [
      {
        roundNumber: 1,
        title: "Online Assessment (OA 1 & OA 2)",
        duration: "90 Minutes",
        pattern: "2 Algorithmic Coding Questions (Hash Maps, Priority Queues, Sliding Window) + Work Style Simulation",
        negativeMarking: "Hidden test cases evaluation",
      },
      {
        roundNumber: 2,
        title: "Technical Video Round 1 (DSA)",
        duration: "60 Minutes",
        pattern: "Live coding on collaborative editor: Graph algorithms, Binary Search, Space & Time proofs",
        negativeMarking: "N/A",
      },
      {
        roundNumber: 3,
        title: "Technical Video Round 2 (Low-Level Design)",
        duration: "60 Minutes",
        pattern: "Object-Oriented Design (e.g. Design Parking Lot, Elevator) + Concurrency & Multi-threading",
        negativeMarking: "N/A",
      },
      {
        roundNumber: 4,
        title: "Bar Raiser Round (Leadership Principles)",
        duration: "60 Minutes",
        pattern: "Amazon 14 Leadership Principles (Customer Obsession, Ownership, Bias for Action) using STAR format",
        negativeMarking: "N/A",
      },
    ],
    frequentTopics: [
      "Two Sum variations & Hash Maps",
      "Graph BFS/DFS & Shortest Path",
      "Binary Trees & Lowest Common Ancestor",
      "Sliding Window Maximum & Two Pointers",
      "Amazon 14 Leadership Principles (Behavioral)",
    ],
    recommendedPractice: {
      assessment: "DSA & Core CS",
      codingTopic: "Arrays, Strings & Algorithms",
    },
  },
  {
    id: "google",
    name: "Google",
    logo: "🌐",
    tier: "Product / FAANG",
    packageRange: "₹30 – 52 LPA (Software Engineer) · ₹1,10,000/mo (Intern)",
    eligibility: "Open to all branches; exceptional problem-solving and clean algorithmic execution required.",
    rounds: [
      {
        roundNumber: 1,
        title: "Google Online Challenge (GOC)",
        duration: "60 Minutes",
        pattern: "2 Hard Algorithmic Questions (Advanced DP, Trees, Segment Trees, Bit Manipulation)",
        negativeMarking: "Strict time limits (1.0s - 2.0s)",
      },
      {
        roundNumber: 2,
        title: "Technical Phone Screen",
        duration: "45 Minutes",
        pattern: "Live Google Docs coding: Writing production-clean code with zero compiler assist",
        negativeMarking: "N/A",
      },
      {
        roundNumber: 3,
        title: "Onsite Technical Rounds (3-4 Rounds)",
        duration: "45 Minutes each",
        pattern: "Deep algorithmic problem solving, Big-O trade-offs, edge cases, followed by Googleyness behavioral round",
        negativeMarking: "N/A",
      },
    ],
    frequentTopics: [
      "Dynamic Programming on Trees & Graphs",
      "Topological Sort & Cycle Detection",
      "Trie Data Structure & String Algorithms",
      "Memory efficiency & cache locality",
      "Googleyness & Navigating Ambiguity",
    ],
    recommendedPractice: {
      assessment: "DSA",
      codingTopic: "All 10 Problems",
    },
  },
  {
    id: "cognizant",
    name: "Cognizant",
    logo: "⚡",
    tier: "IT Services",
    packageRange: "₹4.0 LPA (GenC) · ₹6.75 LPA (GenC Next)",
    eligibility: "60% or 6.0 CGPA throughout academics.",
    rounds: [
      {
        roundNumber: 1,
        title: "GenC Cognitive Assessment",
        duration: "80 Minutes",
        pattern: "Quantitative, Logical Reasoning, and Verbal Ability tests",
        negativeMarking: "No negative marking",
      },
      {
        roundNumber: 2,
        title: "GenC Next Technical Assessment",
        duration: "120 Minutes",
        pattern: "Full-Stack Web Development MCQs (HTML, CSS, JS, SQL) + 2 Medium Coding Questions",
        negativeMarking: "Partial test case points",
      },
      {
        roundNumber: 3,
        title: "Technical & HR Discussion",
        duration: "25–35 Minutes",
        pattern: "Discussion of college projects, database queries, and situational questions",
        negativeMarking: "N/A",
      },
    ],
    frequentTopics: [
      "HTML5, CSS3, JavaScript ES6 fundamentals",
      "SQL CRUD operations and indexing",
      "Array duplicates and sorting",
      "Client-server communication & HTTP methods",
    ],
    recommendedPractice: {
      assessment: "React, Node.js & SQL",
      codingTopic: "Arrays & Strings",
    },
  },
  {
    id: "wipro",
    name: "Wipro",
    logo: "💡",
    tier: "IT Services",
    packageRange: "₹3.5 LPA (Elite) · ₹6.5 LPA (Turbo)",
    eligibility: "60% throughout academics; maximum 1 standing backlog.",
    rounds: [
      {
        roundNumber: 1,
        title: "National Talent Hunt (NTH) Online Test",
        duration: "128 Minutes",
        pattern: "Aptitude (48m), WriteX Essay Writing (20m), Automata Coding 2 Questions (60m)",
        negativeMarking: "No negative marking",
      },
      {
        roundNumber: 2,
        title: "Technical Interview",
        duration: "30 Minutes",
        pattern: "Programming basics in C++/Java/Python, basic SQL queries, and project architecture",
        negativeMarking: "N/A",
      },
      {
        roundNumber: 3,
        title: "HR Interview",
        duration: "15 Minutes",
        pattern: "Relocation willingness, communication skills, and behavioral alignment",
        negativeMarking: "N/A",
      },
    ],
    frequentTopics: [
      "Basic Array & String algorithms",
      "SQL Primary Keys & Aggregations",
      "Object-Oriented Programming principles",
      "Written English grammar & sentence structure",
    ],
    recommendedPractice: {
      assessment: "Java & HTML/CSS",
      codingTopic: "Strings & Basic Algorithms",
    },
  },
];

const CompanyPrep = () => {
  const [selectedCompanyId, setSelectedCompanyId] = useState("tcs");

  const company =
    COMPANIES.find((c) => c.id === selectedCompanyId) || COMPANIES[0];

  return (
    <div className="flex bg-gray-50 min-h-[calc(100vh-64px)]">
      <Sidebar links={links} />

      <main className="flex-1 p-6 md:p-8 max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary-700 to-primary-600 rounded-2xl p-6 text-white shadow-md flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-2xl">🏢</span>
              <h1 className="text-2xl font-bold">Campus Placement Preparation Kits</h1>
              <span className="text-[11px] bg-primary-800 text-primary-200 px-2.5 py-0.5 rounded-full font-bold uppercase">
                Company Kits
              </span>
            </div>
            <p className="text-primary-100 text-xs md:text-sm mt-1">
              Test patterns, selection rounds, packages, and direct practice links for top campus recruiters.
            </p>
          </div>

          <Link
            to="/student/mock-interview"
            className="bg-white text-primary-700 hover:bg-primary-50 px-4 py-2 rounded-xl text-xs font-bold shadow transition whitespace-nowrap"
          >
            🎙️ Launch AI Mock Interview
          </Link>
        </div>

        {/* Company Selector Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
          {COMPANIES.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedCompanyId(c.id)}
              className={`p-3 rounded-xl border text-center transition flex flex-col items-center justify-center gap-1 ${
                selectedCompanyId === c.id
                  ? "bg-primary-50 border-primary-500 shadow-sm text-primary-700 font-bold"
                  : "bg-white border-gray-200 text-gray-700 hover:border-gray-300"
              }`}
            >
              <span className="text-2xl">{c.logo}</span>
              <span className="text-xs font-semibold leading-tight line-clamp-1">{c.name.split(" ")[0]}</span>
              <span className="text-[9px] text-gray-400 uppercase">{c.tier.split(" ")[0]}</span>
            </button>
          ))}
        </div>

        {/* Selected Company Blueprint */}
        <div className="bg-white border rounded-2xl p-6 md:p-8 shadow-sm space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center pb-6 border-b gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-3xl">{company.logo}</span>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">{company.name}</h2>
                  <p className="text-xs text-gray-500">{company.tier} · Campus Recruitment Drive 2026</p>
                </div>
              </div>
            </div>

            <div className="text-left md:text-right bg-emerald-50 border border-emerald-200 px-4 py-2.5 rounded-xl">
              <span className="text-[10px] text-emerald-700 font-bold uppercase block">Compensation Package</span>
              <span className="text-sm md:text-base font-extrabold text-emerald-900">{company.packageRange}</span>
            </div>
          </div>

          {/* Eligibility Criteria */}
          <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-4 text-xs text-blue-900 flex items-start gap-3">
            <span className="text-base">📋</span>
            <div>
              <strong className="block font-bold mb-0.5">Eligibility & Academic Cutoff:</strong>
              <p>{company.eligibility}</p>
            </div>
          </div>

          {/* Selection Rounds Breakdown */}
          <div className="space-y-4">
            <h3 className="font-bold text-sm text-gray-900 uppercase tracking-wider flex items-center gap-2">
              <span>🎯</span> Recruitment Rounds & Examination Patterns
            </h3>

            <div className="grid grid-cols-1 gap-3">
              {company.rounds.map((r) => (
                <div key={r.roundNumber} className="border border-gray-200 rounded-xl p-4 bg-gray-50/60 hover:bg-gray-50 transition text-xs space-y-1.5">
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-1">
                    <div className="flex items-center gap-2">
                      <span className="bg-primary-600 text-white font-black text-[11px] px-2 py-0.5 rounded-md">
                        Round {r.roundNumber}
                      </span>
                      <h4 className="font-bold text-gray-900 text-sm">{r.title}</h4>
                    </div>
                    <span className="text-gray-500 font-medium">⏱️ {r.duration}</span>
                  </div>

                  <p className="text-gray-700 font-medium pt-1">
                    <span className="text-gray-400 font-normal">Pattern: </span>{r.pattern}
                  </p>

                  <p className="text-gray-500 text-[11px]">
                    <span className="text-gray-400">Marking: </span>{r.negativeMarking}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* High Priority Topics */}
          <div className="space-y-3">
            <h3 className="font-bold text-sm text-gray-900 uppercase tracking-wider flex items-center gap-2">
              <span>🔥</span> Most Frequently Tested Concepts
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {company.frequentTopics.map((topic, i) => (
                <div key={i} className="flex items-center gap-2 p-2.5 rounded-lg border bg-white text-xs text-gray-800">
                  <span className="text-emerald-500 font-bold">✔</span>
                  <span>{topic}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Direct Practice Launchpad */}
          <div className="bg-primary-50 border border-primary-200 rounded-xl p-5 space-y-3">
            <div className="flex justify-between items-center">
              <div>
                <h4 className="font-bold text-primary-900 text-sm">Recommended Preparation Action</h4>
                <p className="text-xs text-primary-700 mt-0.5">
                  Start practicing these modules now to maximize your match percentage for {company.name.split(" ")[0]}.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/student/coding-practice"
                className="bg-primary-600 hover:bg-primary-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-sm transition flex items-center gap-2"
              >
                <span>💻 Practice Coding ({company.recommendedPractice.codingTopic})</span>
              </Link>
              <Link
                to="/student/assessments"
                className="bg-white text-primary-700 border border-primary-300 hover:bg-primary-50 font-bold text-xs px-4 py-2.5 rounded-xl shadow-sm transition flex items-center gap-2"
              >
                <span>📝 Take {company.recommendedPractice.assessment} Assessment</span>
              </Link>
              <Link
                to="/student/mock-interview"
                className="bg-primary-800 hover:bg-primary-900 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-sm transition flex items-center gap-2"
              >
                <span>🎙️ Mock Interview for {company.name.split(" ")[0]}</span>
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default CompanyPrep;
