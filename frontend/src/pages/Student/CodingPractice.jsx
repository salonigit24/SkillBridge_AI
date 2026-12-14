import { useEffect, useState } from "react";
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

const TOPICS = ["All", "Arrays", "Strings", "Basic Algorithms", "Linked List", "Trees", "Graphs", "Dynamic Programming"];
const DIFFICULTIES = ["All", "Easy", "Medium", "Hard"];

const DEFAULT_STARTER_CODE = {
  javascript: `/**
 * @param {any} input
 * @return {any}
 */
function solution(input) {
  // Write your code here
  
}
`,
  python: `def solution(input_data):
    # Write your code here
    pass
`,
  java: `class Solution {
    public static void main(String[] args) {
        // Write your solution here
    }
}
`,
  cpp: `#include <iostream>
using namespace std;

int main() {
    // Write your solution here
    return 0;
}
`,
};

const CodingPractice = () => {
  const [questions, setQuestions] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState("All");
  const [selectedDifficulty, setSelectedDifficulty] = useState("All");
  const [activeQuestion, setActiveQuestion] = useState(null);

  // Student progress state
  const [progressData, setProgressData] = useState({
    solvedProblemIds: [],
    solvedCount: 0,
    totalQuestions: 10,
    attemptedCount: 0,
    accuracy: 0,
  });

  // Editor State
  const [language, setLanguage] = useState("javascript");
  const [code, setCode] = useState(DEFAULT_STARTER_CODE.javascript);
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [consoleOutput, setConsoleOutput] = useState("");
  const [testResults, setTestResults] = useState(null);
  const [submissionResult, setSubmissionResult] = useState(null);

  // AI Hint State
  const [hintLevel, setHintLevel] = useState(1);
  const [hints, setHints] = useState([]);
  const [fetchingHint, setFetchingHint] = useState(false);

  const fetchProgress = async () => {
    try {
      const { data } = await api.get("/coding-questions/my-progress");
      setProgressData(data);
    } catch (err) {
      console.error("Failed to load progress", err);
    }
  };

  const fetchQuestions = async () => {
    try {
      let query = [];
      if (selectedTopic !== "All") query.push(`topic=${encodeURIComponent(selectedTopic)}`);
      if (selectedDifficulty !== "All") query.push(`difficulty=${encodeURIComponent(selectedDifficulty)}`);
      const url = `/coding-questions${query.length > 0 ? "?" + query.join("&") : ""}`;

      const { data } = await api.get(url);
      setQuestions(data);
    } catch (err) {
      console.error("Failed to load questions", err);
    }
  };

  useEffect(() => {
    fetchProgress();
  }, []);

  useEffect(() => {
    fetchQuestions();
  }, [selectedTopic, selectedDifficulty]);

  const selectQuestion = async (identifier) => {
    try {
      const { data } = await api.get(`/coding-questions/${identifier}`);
      setActiveQuestion(data);
      const starter = data.starterCode?.[language] || DEFAULT_STARTER_CODE[language];
      setCode(starter);
      setConsoleOutput("");
      setTestResults(null);
      setSubmissionResult(null);
      setHints([]);
      setHintLevel(1);
    } catch (err) {
      console.error("Failed to load question details", err);
    }
  };

  const handleLanguageChange = (newLang) => {
    setLanguage(newLang);
    const starter = activeQuestion?.starterCode?.[newLang] || DEFAULT_STARTER_CODE[newLang];
    setCode(starter);
  };

  const handleRunCode = async () => {
    if (!activeQuestion) return;
    setRunning(true);
    setSubmissionResult(null);
    try {
      const { data } = await api.post(`/coding-questions/${activeQuestion._id}/run`, {
        code,
        language,
      });
      setTestResults(data.results);
      setConsoleOutput(data.outputConsole);
    } catch (err) {
      setConsoleOutput("Execution Error: " + (err.response?.data?.outputConsole || err.response?.data?.message || err.message));
    } finally {
      setRunning(false);
    }
  };

  const handleSubmitCode = async () => {
    if (!activeQuestion) return;
    setSubmitting(true);
    try {
      const { data } = await api.post(`/coding-questions/${activeQuestion._id}/submit`, {
        code,
        language,
      });
      setSubmissionResult(data);
      setConsoleOutput(data.message);
      // Refresh progress metrics
      fetchProgress();
    } catch (err) {
      setConsoleOutput("Submission Error: " + (err.response?.data?.message || err.message));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGetAIHint = async () => {
    if (!activeQuestion) return;
    setFetchingHint(true);
    try {
      const { data } = await api.post(`/coding-questions/${activeQuestion._id}/hint`, {
        userCode: code,
        hintLevel,
      });
      setHints((prev) => [...prev, data.hint]);
      setHintLevel((prev) => prev + 1);
    } catch (err) {
      console.error("Failed to get hint", err);
    } finally {
      setFetchingHint(false);
    }
  };

  const totalQuestions = progressData.totalQuestions || questions.length || 10;
  const solvedCount = progressData.solvedCount || 0;
  const progressPercent = Math.round((solvedCount / Math.max(totalQuestions, 1)) * 100);

  return (
    <div className="flex bg-gray-50 min-h-[calc(100vh-64px)]">
      <Sidebar links={links} />

      <main className="flex-1 p-6 md:p-8 max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 border-b border-gray-200 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Placement Coding Practice</h1>
            <p className="text-sm text-gray-500 mt-1">
              Hone your algorithmic problem-solving skills across classical campus coding problems with multi-language starter code and test verification.
            </p>
          </div>

          {activeQuestion && (
            <button
              onClick={() => setActiveQuestion(null)}
              className="bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-lg text-xs font-semibold shadow-sm transition"
            >
              ← Back to Problem List
            </button>
          )}
        </div>

        {/* Coding Practice Progress Banner */}
        <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm space-y-3">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wider">
                Coding Practice Progress
              </h2>
              <p className="text-xs text-gray-500">
                Solved: <strong>{solvedCount} / {totalQuestions}</strong> problems • Accuracy: <strong>{progressData.accuracy}%</strong> ({progressData.attemptedCount} total submissions)
              </p>
            </div>

            <div className="flex items-center gap-4 text-xs font-semibold">
              <span className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                ✓ Solved: {solvedCount}
              </span>
              <span className="text-primary-700 bg-primary-50 border border-primary-200 px-3 py-1 rounded-full">
                🎯 Accuracy: {progressData.accuracy}%
              </span>
            </div>
          </div>

          <div className="w-full bg-gray-100 rounded-full h-2.5">
            <div
              className="bg-emerald-600 h-2.5 rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>
        </div>

        {!activeQuestion ? (
          /* QUESTION BROWSER VIEW */
          <div className="space-y-6">
            {/* Filters Bar */}
            <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
              {/* Topic Filters */}
              <div className="flex gap-2 overflow-x-auto w-full md:w-auto pb-1">
                {TOPICS.map((top) => (
                  <button
                    key={top}
                    onClick={() => setSelectedTopic(top)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${
                      selectedTopic === top ? "bg-primary-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    {top}
                  </button>
                ))}
              </div>

              {/* Difficulty Dropdown */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-500 font-medium">Difficulty:</span>
                <select
                  className="border rounded-md px-3 py-1.5 text-xs bg-white font-medium focus:ring-2 focus:ring-primary-500 focus:outline-none"
                  value={selectedDifficulty}
                  onChange={(e) => setSelectedDifficulty(e.target.value)}
                >
                  {DIFFICULTIES.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Questions Table */}
            <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
              <table className="w-full text-xs text-left">
                <thead className="bg-gray-50 text-gray-500 uppercase border-b">
                  <tr>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5">Problem Title</th>
                    <th className="p-3.5">Topic</th>
                    <th className="p-3.5">Difficulty</th>
                    <th className="p-3.5">Concepts & Tags</th>
                    <th className="p-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {questions.map((q) => {
                    const isSolved = (progressData.solvedProblemIds || []).includes(q._id?.toString());

                    return (
                      <tr key={q._id} className="hover:bg-gray-50 transition">
                        <td className="p-3.5">
                          {isSolved ? (
                            <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 w-max">
                              <span>✓</span> Solved
                            </span>
                          ) : (
                            <span className="text-gray-300 text-sm font-bold">○</span>
                          )}
                        </td>

                        <td className="p-3.5">
                          <button
                            onClick={() => selectQuestion(q.slug || q._id)}
                            className="font-bold text-gray-900 hover:text-primary-600 text-sm text-left transition"
                          >
                            {q.title}
                          </button>
                        </td>

                        <td className="p-3.5 text-gray-600 font-medium">{q.topic || "Algorithms"}</td>

                        <td className="p-3.5">
                          <span
                            className={`px-2.5 py-0.5 rounded-full font-bold uppercase text-[10px] ${
                              q.difficulty === "Easy"
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : q.difficulty === "Medium"
                                ? "bg-amber-50 text-amber-700 border border-amber-200"
                                : "bg-rose-50 text-rose-700 border border-rose-200"
                            }`}
                          >
                            {q.difficulty}
                          </span>
                        </td>

                        <td className="p-3.5">
                          <div className="flex gap-1 flex-wrap">
                            {(q.tags || []).map((t, i) => (
                              <span key={i} className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded text-[10px]">
                                {t}
                              </span>
                            ))}
                          </div>
                        </td>

                        <td className="p-3.5 text-right">
                          <button
                            onClick={() => selectQuestion(q.slug || q._id)}
                            className="bg-primary-600 hover:bg-primary-700 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold shadow-sm transition"
                          >
                            {isSolved ? "Review" : "Solve"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          /* WORKSPACE VIEW: PROBLEM DESCRIPTION + CODE EDITOR */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Problem Details & Examples */}
            <div className="lg:col-span-5 bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-5 max-h-[calc(100vh-200px)] overflow-y-auto">
              <div className="flex justify-between items-start border-b pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-gray-900">{activeQuestion.title}</h2>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                        activeQuestion.difficulty === "Easy"
                          ? "bg-emerald-100 text-emerald-800"
                          : activeQuestion.difficulty === "Medium"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-rose-100 text-rose-800"
                      }`}
                    >
                      {activeQuestion.difficulty}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">Topic: {activeQuestion.topic}</p>
                </div>
              </div>

              {/* Problem Description */}
              <div>
                <h3 className="text-xs font-bold uppercase text-gray-700 mb-1.5">Problem Statement</h3>
                <p className="text-sm text-gray-700 whitespace-pre-line leading-relaxed">
                  {activeQuestion.problemStatement}
                </p>
              </div>

              {/* Sample Test Cases / Examples */}
              {activeQuestion.sampleTestCases && activeQuestion.sampleTestCases.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase text-gray-700 mb-2">Sample Test Cases</h3>
                  <div className="space-y-2.5">
                    {activeQuestion.sampleTestCases.map((tc, idx) => (
                      <div key={idx} className="bg-gray-50 border rounded-xl p-3 text-xs space-y-1 font-mono">
                        <p className="text-gray-800">
                          <strong className="text-gray-500 font-sans">Input:</strong> {tc.input}
                        </p>
                        <p className="text-gray-800">
                          <strong className="text-gray-500 font-sans">Expected Output:</strong> {tc.output}
                        </p>
                        {tc.explanation && (
                          <p className="text-[11px] text-gray-500 font-sans pt-1 border-t">
                            💡 {tc.explanation}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* AI Hints Assistant */}
              <div className="border-t pt-4 space-y-3">
                <div className="flex justify-between items-center">
                  <h3 className="text-xs font-bold uppercase text-primary-700 flex items-center gap-1.5">
                    <span>💡 Algorithmic Hint Assistant</span>
                  </h3>
                  <button
                    onClick={handleGetAIHint}
                    disabled={fetchingHint || hintLevel > 3}
                    className="text-xs text-primary-600 hover:text-primary-800 font-semibold disabled:opacity-40"
                  >
                    {fetchingHint ? "Thinking..." : hintLevel > 3 ? "All hints viewed" : `Get Hint ${hintLevel} of 3`}
                  </button>
                </div>

                {hints.length > 0 && (
                  <div className="space-y-2">
                    {hints.map((hint, idx) => (
                      <div key={idx} className="bg-primary-50/60 border border-primary-200 rounded-xl p-3 text-xs text-primary-900 leading-relaxed">
                        {hint}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Code Editor & Console */}
            <div className="lg:col-span-7 space-y-4">
              {/* Editor Header Bar */}
              <div className="bg-white border border-gray-200 rounded-xl p-3 shadow-sm flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-gray-500">Language:</span>
                  <select
                    value={language}
                    onChange={(e) => handleLanguageChange(e.target.value)}
                    className="border rounded-lg px-2.5 py-1 text-xs font-bold text-gray-800 bg-gray-50 focus:ring-2 focus:ring-primary-500 focus:outline-none"
                  >
                    <option value="python">Python</option>
                    <option value="javascript">JavaScript</option>
                    <option value="java">Java</option>
                    <option value="cpp">C++</option>
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleRunCode}
                    disabled={running || submitting}
                    className="bg-gray-100 hover:bg-gray-200 text-gray-800 px-4 py-1.5 rounded-lg text-xs font-semibold transition disabled:opacity-50"
                  >
                    {running ? "Running..." : "▶ Run Code"}
                  </button>

                  <button
                    onClick={handleSubmitCode}
                    disabled={running || submitting}
                    className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-1.5 rounded-lg text-xs font-bold shadow-sm transition disabled:opacity-50"
                  >
                    {submitting ? "Submitting..." : "Submit Solution"}
                  </button>
                </div>
              </div>

              {/* Code Textarea Editor */}
              <div className="border border-gray-300 rounded-2xl overflow-hidden shadow-sm bg-gray-900 text-gray-100 font-mono text-xs">
                <div className="bg-gray-800 px-4 py-2 border-b border-gray-700 flex justify-between items-center text-[11px] text-gray-400">
                  <span>solution.{language === "python" ? "py" : language === "javascript" ? "js" : language === "java" ? "java" : "cpp"}</span>
                  <span>UTF-8</span>
                </div>
                <textarea
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  rows={14}
                  spellCheck="false"
                  className="w-full bg-gray-900 text-gray-100 p-4 font-mono text-xs focus:outline-none resize-y leading-relaxed"
                />
              </div>

              {/* Execution Console & Test Case Results */}
              <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm space-y-3">
                <div className="flex justify-between items-center border-b pb-2">
                  <h3 className="text-xs font-bold uppercase text-gray-600">Console & Test Execution</h3>
                  {submissionResult && (
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                        submissionResult.status === "Accepted"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-rose-100 text-rose-800"
                      }`}
                    >
                      {submissionResult.status} ({submissionResult.passedTestCases}/{submissionResult.totalTestCases} Passed)
                    </span>
                  )}
                </div>

                {/* Test Cases Results Pills */}
                {testResults && (
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      {testResults.map((tc) => (
                        <div
                          key={tc.testCaseIndex}
                          className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] px-3 py-1 rounded-lg font-semibold flex items-center gap-1"
                        >
                          <span>✓ Case {tc.testCaseIndex}</span>
                          <span className="text-[10px] text-emerald-600 font-normal">({tc.executionTimeMs}ms)</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Console Output Window */}
                <div className="bg-gray-900 text-emerald-400 font-mono text-[11px] p-3 rounded-xl min-h-[60px] whitespace-pre-wrap">
                  {consoleOutput || "Output will appear here after clicking Run Code or Submit Solution..."}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default CodingPractice;
