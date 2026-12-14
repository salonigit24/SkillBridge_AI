import { useEffect, useState, useRef } from "react";
import Sidebar from "../../components/Sidebar";
import api from "../../services/api";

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

const CATEGORIES = [
  "All",
  "Java",
  "Python",
  "C++",
  "SQL",
  "React",
  "Node.js",
  "JavaScript",
  "HTML/CSS",
  "Aptitude",
  "DSA",
];

const Assessments = () => {
  const [assessments, setAssessments] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [viewMode, setViewMode] = useState("available"); // 'available', 'history', 'leaderboard'
  const [history, setHistory] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);

  // Active Test State
  const [active, setActive] = useState(null);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeftSeconds, setTimeLeftSeconds] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  const timerRef = useRef(null);

  const fetchAssessments = async (cat = "All") => {
    try {
      const url = cat === "All" ? "/assessments" : `/assessments?category=${encodeURIComponent(cat)}`;
      const { data } = await api.get(url);
      setAssessments(data);
    } catch (err) {
      console.error("Failed to load assessments", err);
    }
  };

  const fetchHistory = async () => {
    try {
      const { data } = await api.get("/assessments/my-results");
      setHistory(data);
    } catch (err) {
      console.error("Failed to load history", err);
    }
  };

  const fetchLeaderboard = async () => {
    try {
      const { data } = await api.get("/assessments/leaderboard");
      setLeaderboard(data);
    } catch (err) {
      console.error("Failed to load leaderboard", err);
    }
  };

  useEffect(() => {
    fetchAssessments(selectedCategory);
  }, [selectedCategory]);

  useEffect(() => {
    if (viewMode === "history") fetchHistory();
    if (viewMode === "leaderboard") fetchLeaderboard();
  }, [viewMode]);

  // Timer countdown handler
  useEffect(() => {
    if (active && !result && timeLeftSeconds > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeftSeconds((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            handleSubmitTest();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [active, result, timeLeftSeconds]);

  const startTest = async (id) => {
    try {
      const { data } = await api.get(`/assessments/${id}`);
      setActive(data);
      setCurrentQIndex(0);
      setAnswers({});
      setResult(null);
      setTimeLeftSeconds((data.durationMinutes || 20) * 60);
    } catch (err) {
      console.error("Failed to start assessment", err);
    }
  };

  const handleSubmitTest = async () => {
    if (!active) return;
    setSubmitting(true);
    clearInterval(timerRef.current);
    try {
      const answerArray = active.questions.map((_, idx) => (answers[idx] !== undefined ? answers[idx] : -1));
      const { data } = await api.post(`/assessments/${active._id}/submit`, { answers: answerArray });
      setResult(data);
    } catch (err) {
      console.error("Failed to submit test", err);
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div className="flex">
      <Sidebar links={links} />
      <main className="flex-1 p-6 max-w-5xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">MCQ Skill Assessments</h1>
            <p className="text-sm text-gray-500">
              Verify your technical proficiency with timed assessments to earn badges and boost your placement score.
            </p>
          </div>

          {!active && (
            <div className="flex bg-gray-100 p-1 rounded-lg text-xs font-semibold">
              <button
                onClick={() => setViewMode("available")}
                className={`px-3 py-1.5 rounded-md transition ${viewMode === "available" ? "bg-white text-primary-700 shadow-sm" : "text-gray-600"}`}
              >
                Assessments
              </button>
              <button
                onClick={() => setViewMode("history")}
                className={`px-3 py-1.5 rounded-md transition ${viewMode === "history" ? "bg-white text-primary-700 shadow-sm" : "text-gray-600"}`}
              >
                My History
              </button>
              <button
                onClick={() => setViewMode("leaderboard")}
                className={`px-3 py-1.5 rounded-md transition ${viewMode === "leaderboard" ? "bg-white text-primary-700 shadow-sm" : "text-gray-600"}`}
              >
                Leaderboard
              </button>
            </div>
          )}
        </div>

        {/* VIEW 1: AVAILABLE ASSESSMENTS */}
        {viewMode === "available" && !active && (
          <div className="space-y-6">
            {/* Category Filter Pills */}
            <div className="flex gap-2 overflow-x-auto pb-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${
                    selectedCategory === cat
                      ? "bg-primary-600 text-white"
                      : "bg-white border text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Assessment Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {assessments.map((test) => (
                <div key={test._id} className="bg-white border rounded-xl p-5 shadow-sm flex flex-col justify-between hover:border-primary-300 transition">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-base text-gray-900">{test.title}</h3>
                      <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-primary-50 text-primary-700 font-semibold uppercase">
                        {test.category || "Skill"}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-gray-500 mt-2">
                      <span>⏱ {test.durationMinutes || 20} Mins</span>
                      <span>📋 {test.questions?.length || 10} Questions</span>
                      <span>🎯 Pass: {test.passingScorePercentage || 60}%</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {(test.skillTags || []).map((t, i) => (
                        <span key={i} className="bg-gray-100 text-gray-600 text-[11px] px-2 py-0.5 rounded">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="border-t pt-3 mt-4 flex justify-end">
                    <button
                      onClick={() => startTest(test._id)}
                      className="bg-primary-600 hover:bg-primary-700 text-white px-5 py-2 rounded-md text-xs font-semibold transition shadow-sm"
                    >
                      Start Assessment →
                    </button>
                  </div>
                </div>
              ))}
              {assessments.length === 0 && (
                <div className="col-span-2 text-center py-12 bg-white border rounded-xl text-gray-400 text-sm">
                  No assessments found under "{selectedCategory}". Switch category or check back soon!
                </div>
              )}
            </div>
          </div>
        )}

        {/* VIEW 2: ACTIVE TEST IN PROGRESS */}
        {active && !result && (
          <div className="space-y-6 max-w-3xl">
            {/* Active Test Header & Countdown */}
            <div className="bg-white border rounded-xl p-4 shadow-sm flex items-center justify-between">
              <div>
                <h2 className="font-bold text-base text-gray-900">{active.title}</h2>
                <p className="text-xs text-gray-500">
                  Question {currentQIndex + 1} of {active.questions?.length}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={`text-sm font-mono font-bold px-3 py-1 rounded-lg ${
                    timeLeftSeconds < 120 ? "bg-red-100 text-red-700 animate-pulse" : "bg-primary-50 text-primary-700"
                  }`}
                >
                  ⏳ {formatTime(timeLeftSeconds)}
                </span>
                <button
                  onClick={() => {
                    if (window.confirm("Are you sure you want to finish and submit the assessment?")) {
                      handleSubmitTest();
                    }
                  }}
                  disabled={submitting}
                  className="bg-green-600 hover:bg-green-700 text-white px-4 py-1.5 rounded-md text-xs font-semibold transition"
                >
                  {submitting ? "Submitting..." : "Submit Test"}
                </button>
              </div>
            </div>

            {/* Question Card */}
            {active.questions?.[currentQIndex] && (
              <div className="bg-white border rounded-xl p-6 shadow-sm">
                <p className="font-semibold text-base text-gray-900 mb-4">
                  {currentQIndex + 1}. {active.questions[currentQIndex].questionText}
                </p>

                <div className="space-y-3">
                  {active.questions[currentQIndex].options?.map((opt, optIdx) => (
                    <label
                      key={optIdx}
                      className={`flex items-center gap-3 p-3.5 rounded-lg border text-sm cursor-pointer transition ${
                        answers[currentQIndex] === optIdx
                          ? "border-primary-500 bg-primary-50 text-primary-900 font-medium"
                          : "border-gray-200 hover:bg-gray-50 text-gray-700"
                      }`}
                    >
                      <input
                        type="radio"
                        name={`question-${currentQIndex}`}
                        checked={answers[currentQIndex] === optIdx}
                        onChange={() => setAnswers({ ...answers, [currentQIndex]: optIdx })}
                        className="w-4 h-4 text-primary-600 focus:ring-primary-500"
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>

                {/* Pagination Buttons */}
                <div className="flex justify-between items-center mt-6 pt-4 border-t">
                  <button
                    onClick={() => setCurrentQIndex((prev) => Math.max(prev - 1, 0))}
                    disabled={currentQIndex === 0}
                    className="border px-4 py-2 rounded-md text-xs font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-40"
                  >
                    ← Previous
                  </button>
                  <div className="flex gap-1.5 overflow-x-auto max-w-xs px-2">
                    {active.questions.map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setCurrentQIndex(i)}
                        className={`w-7 h-7 rounded-md text-xs font-bold transition ${
                          currentQIndex === i
                            ? "bg-primary-600 text-white"
                            : answers[i] !== undefined
                            ? "bg-primary-100 text-primary-700"
                            : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                        }`}
                      >
                        {i + 1}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() => setCurrentQIndex((prev) => Math.min(prev + 1, active.questions.length - 1))}
                    disabled={currentQIndex === active.questions.length - 1}
                    className="border px-4 py-2 rounded-md text-xs font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-40"
                  >
                    Next →
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* VIEW 3: TEST RESULT & DETAILED REVIEW */}
        {result && (
          <div className="space-y-6 max-w-3xl">
            <div className="bg-white border rounded-xl p-6 shadow-sm text-center">
              <div
                className={`inline-flex items-center justify-center w-16 h-16 rounded-full text-2xl mb-3 ${
                  result.passed ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                }`}
              >
                {result.passed ? "✓" : "✕"}
              </div>
              <h2 className="text-xl font-bold text-gray-900">
                {result.passed ? "Congratulations! Assessment Passed" : "Assessment Completed — Needs Improvement"}
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                You scored <strong className="text-gray-900">{result.score}</strong> out of{" "}
                <strong className="text-gray-900">{result.maxScore}</strong> ({result.percentage}%)
              </p>

              {result.skillsVerified?.length > 0 && (
                <div className="mt-4 flex items-center justify-center gap-2 flex-wrap">
                  <span className="text-xs font-semibold text-gray-600">Verified Skills Added:</span>
                  {result.skillsVerified.map((s) => (
                    <span key={s} className="bg-green-50 text-green-700 px-3 py-1 rounded-full text-xs font-bold border border-green-200">
                      ★ {s}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-6 flex justify-center gap-3">
                <button
                  onClick={() => {
                    setActive(null);
                    setResult(null);
                    setViewMode("available");
                    fetchAssessments(selectedCategory);
                  }}
                  className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-2 rounded-md text-xs font-semibold transition"
                >
                  Back to Assessments
                </button>
              </div>
            </div>

            {/* Answer Review */}
            <div className="bg-white border rounded-xl p-6 shadow-sm space-y-4">
              <h3 className="font-bold text-base text-gray-900 border-b pb-2">Review Your Answers</h3>
              {result.detailedReview?.map((rev, idx) => (
                <div
                  key={idx}
                  className={`p-4 rounded-xl border text-xs space-y-2 ${
                    rev.isCorrect ? "border-green-200 bg-green-50/40" : "border-red-200 bg-red-50/40"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-bold text-gray-900">
                      {idx + 1}. {rev.questionText}
                    </p>
                    <span className={`font-bold uppercase px-2 py-0.5 rounded text-[10px] ${
                      rev.isCorrect ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                    }`}>
                      {rev.isCorrect ? "Correct (+1)" : "Incorrect (0)"}
                    </span>
                  </div>

                  <div className="space-y-1 mt-2 text-gray-700">
                    {rev.options?.map((opt, optIdx) => (
                      <div
                        key={optIdx}
                        className={`p-2 rounded ${
                          optIdx === rev.correctOption
                            ? "bg-green-100 text-green-900 font-semibold"
                            : optIdx === rev.selectedOption && !rev.isCorrect
                            ? "bg-red-100 text-red-900 font-semibold"
                            : "bg-white text-gray-600"
                        }`}
                      >
                        {optIdx === rev.correctOption ? "✓ " : optIdx === rev.selectedOption && !rev.isCorrect ? "✕ " : "• "}
                        {opt}
                        {optIdx === rev.correctOption && " (Correct Answer)"}
                        {optIdx === rev.selectedOption && !rev.isCorrect && " (Your Choice)"}
                      </div>
                    ))}
                  </div>

                  {rev.explanation && (
                    <p className="text-[11px] text-gray-500 pt-1 italic">
                      <strong>Explanation:</strong> {rev.explanation}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* VIEW 4: ASSESSMENT HISTORY */}
        {viewMode === "history" && !active && (
          <div className="bg-white border rounded-xl p-5 shadow-sm">
            <h2 className="text-base font-bold text-gray-900 mb-4 border-b pb-2">Your Test History</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-gray-50 text-gray-500 uppercase">
                  <tr>
                    <th className="p-3">Assessment</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Score</th>
                    <th className="p-3">Percentage</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {history.map((h) => (
                    <tr key={h._id} className="hover:bg-gray-50">
                      <td className="p-3 font-semibold text-gray-900">{h.assessment?.title || "Assessment"}</td>
                      <td className="p-3">{h.assessment?.category || "Skill"}</td>
                      <td className="p-3">{h.score} / {h.maxScore}</td>
                      <td className="p-3 font-bold">{h.percentage}%</td>
                      <td className="p-3">
                        <span className={`px-2.5 py-0.5 rounded-full font-bold uppercase text-[10px] ${
                          h.passed ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                        }`}>
                          {h.passed ? "Passed" : "Failed"}
                        </span>
                      </td>
                      <td className="p-3 text-gray-400">{new Date(h.submittedAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                  {history.length === 0 && (
                    <tr>
                      <td colSpan={6} className="p-6 text-center text-gray-400">
                        No assessments taken yet. Take an assessment to record your test history!
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* VIEW 5: LEADERBOARD */}
        {viewMode === "leaderboard" && !active && (
          <div className="bg-white border rounded-xl p-5 shadow-sm">
            <h2 className="text-base font-bold text-gray-900 mb-1">Campus Skill Leaderboard</h2>
            <p className="text-xs text-gray-500 mb-4 border-b pb-2">Top performers ranked by total assessment points and readiness</p>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-gray-50 text-gray-500 uppercase">
                  <tr>
                    <th className="p-3">Rank</th>
                    <th className="p-3">Student Name</th>
                    <th className="p-3">Branch</th>
                    <th className="p-3">Total Points</th>
                    <th className="p-3">Avg %</th>
                    <th className="p-3">Tests Passed</th>
                    <th className="p-3">Placement Readiness</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {leaderboard.map((user, idx) => (
                    <tr key={user.studentId || idx} className={idx === 0 ? "bg-amber-50/50 font-medium" : "hover:bg-gray-50"}>
                      <td className="p-3 font-bold">
                        {idx === 0 ? "🥇 1" : idx === 1 ? "🥈 2" : idx === 2 ? "🥉 3" : `#${idx + 1}`}
                      </td>
                      <td className="p-3 font-semibold text-gray-900">{user.studentName}</td>
                      <td className="p-3 text-gray-500">{user.branch || "CSE"}</td>
                      <td className="p-3 font-extrabold text-primary-700">{user.totalScore} pts</td>
                      <td className="p-3">{user.averagePercentage}%</td>
                      <td className="p-3">{user.testsPassed} / {user.testsTaken}</td>
                      <td className="p-3 font-bold text-green-700">{user.readinessScore || 0}%</td>
                    </tr>
                  ))}
                  {leaderboard.length === 0 && (
                    <tr>
                      <td colSpan={7} className="p-6 text-center text-gray-400">
                        No leaderboard records available yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Assessments;

