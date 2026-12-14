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

const INTERVIEW_TOPICS = [
  {
    id: "React",
    name: "React.js Frontend",
    icon: "⚛️",
    questions: [
      {
        q: "Explain how React's Virtual DOM works and how reconciliation optimizes DOM updates.",
        difficulty: "Medium",
      },
      {
        q: "What is the difference between useEffect, useMemo, and useCallback? When would you use each?",
        difficulty: "Medium",
      },
      {
        q: "Explain state management in React: when is component state sufficient vs using Context API or Redux?",
        difficulty: "Hard",
      },
      {
        q: "What are React Keys in lists, and why shouldn't array indices be used as keys when items can be re-ordered?",
        difficulty: "Easy",
      },
    ],
  },
  {
    id: "Node.js",
    name: "Node.js & Backend",
    icon: "🟢",
    questions: [
      {
        q: "Describe the Node.js Event Loop architecture. What are the phases (Timers, Poll, Check, Close)?",
        difficulty: "Hard",
      },
      {
        q: "How does Express middleware work? How do you implement global error handling middleware?",
        difficulty: "Medium",
      },
      {
        q: "What is the difference between synchronous, asynchronous callbacks, Promises, and async/await?",
        difficulty: "Easy",
      },
      {
        q: "How do you handle authentication securely in a Node/Express backend using JWT and HTTP-only cookies?",
        difficulty: "Medium",
      },
    ],
  },
  {
    id: "Python",
    name: "Python Programming",
    icon: "🐍",
    questions: [
      {
        q: "What is the Global Interpreter Lock (GIL) in CPython, and how does it impact multi-threaded CPU-bound programs?",
        difficulty: "Hard",
      },
      {
        q: "Explain the difference between mutable and immutable data types in Python with examples.",
        difficulty: "Easy",
      },
      {
        q: "What are Python Generators and the 'yield' statement? How do they help with memory efficiency?",
        difficulty: "Medium",
      },
      {
        q: "How do decorators work in Python? Give an example of a decorator that measures execution time.",
        difficulty: "Medium",
      },
    ],
  },
  {
    id: "SQL",
    name: "SQL & Databases",
    icon: "🗄️",
    questions: [
      {
        q: "Explain ACID properties in relational databases and give an example of transaction rollback.",
        difficulty: "Medium",
      },
      {
        q: "What is database indexing? How does a B-Tree index speed up SELECT queries while slowing down INSERTs?",
        difficulty: "Hard",
      },
      {
        q: "What is the difference between INNER JOIN, LEFT JOIN, and FULL OUTER JOIN?",
        difficulty: "Easy",
      },
      {
        q: "Explain database normalization up to Third Normal Form (3NF) and why it prevents data anomalies.",
        difficulty: "Medium",
      },
    ],
  },
  {
    id: "DSA",
    name: "DSA & Problem Solving",
    icon: "🧩",
    questions: [
      {
        q: "Compare Array and Linked List data structures in terms of memory allocation, insertion, and lookup time complexities.",
        difficulty: "Easy",
      },
      {
        q: "How does a Hash Map resolve hash collisions? Compare Separate Chaining vs Open Addressing.",
        difficulty: "Medium",
      },
      {
        q: "What is the difference between Breadth-First Search (BFS) and Depth-First Search (DFS)? When is BFS preferred?",
        difficulty: "Medium",
      },
      {
        q: "Explain Dynamic Programming: what are overlapping subproblems and optimal substructure? Compare Memoization vs Tabulation.",
        difficulty: "Hard",
      },
    ],
  },
  {
    id: "Behavioral",
    name: "HR & Behavioral (STAR)",
    icon: "🤝",
    questions: [
      {
        q: "Tell me about a challenging technical bug or project hurdle you faced and how you overcame it using the STAR framework.",
        difficulty: "Medium",
      },
      {
        q: "Describe a situation where you had a disagreement with a team member on a technical decision. How did you resolve it?",
        difficulty: "Medium",
      },
      {
        q: "Why do you want to join our engineering team, and where do you see your technical trajectory in the next 2-3 years?",
        difficulty: "Easy",
      },
    ],
  },
];

const MockInterview = () => {
  const [selectedTopicId, setSelectedTopicId] = useState("React");
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState("");
  const [evaluating, setEvaluating] = useState(false);
  const [evaluation, setEvaluation] = useState(null);
  const [sessionHistory, setSessionHistory] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const { data } = await api.get("/students/mock-interview/history");
        if (Array.isArray(data) && data.length > 0) {
          setSessionHistory(
            data.map((item) => ({
              question: item.question,
              topic: item.topic,
              score: item.score,
              answer: item.answer,
              date: new Date(item.createdAt || Date.now()).toLocaleDateString([], {
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              }),
            }))
          );
        }
      } catch (err) {
        console.warn("Failed to load interview history:", err);
      }
    };
    fetchHistory();
  }, []);

  const activeTopic =
    INTERVIEW_TOPICS.find((t) => t.id === selectedTopicId) || INTERVIEW_TOPICS[0];
  const activeQuestion = activeTopic.questions[currentQIndex] || activeTopic.questions[0];

  const handleTopicChange = (topicId) => {
    setSelectedTopicId(topicId);
    setCurrentQIndex(0);
    setUserAnswer("");
    setEvaluation(null);
    setErrorMessage("");
  };

  const handleNextQuestion = () => {
    const nextIdx = (currentQIndex + 1) % activeTopic.questions.length;
    setCurrentQIndex(nextIdx);
    setUserAnswer("");
    setEvaluation(null);
    setErrorMessage("");
  };

  const handleEvaluate = async (e) => {
    e.preventDefault();
    if (!userAnswer.trim() || userAnswer.trim().split(/\s+/).length < 5) {
      setErrorMessage("Please enter at least 5-10 words to enable meaningful AI evaluation.");
      return;
    }

    setErrorMessage("");
    setEvaluating(true);

    try {
      const { data } = await api.post("/students/mock-interview/evaluate", {
        topic: activeTopic.id,
        question: activeQuestion.q,
        answer: userAnswer,
        difficulty: activeQuestion.difficulty,
      });

      setEvaluation(data);
      setSessionHistory((prev) => [
        {
          question: activeQuestion.q,
          topic: activeTopic.name,
          score: data.score,
          answer: userAnswer,
          date: new Date().toLocaleDateString([], {
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
        ...prev,
      ]);
    } catch (err) {
      setErrorMessage(err.response?.data?.message || "Failed to evaluate answer. Please try again.");
    } finally {
      setEvaluating(false);
    }
  };

  const wordCount = userAnswer.trim() ? userAnswer.trim().split(/\s+/).length : 0;

  return (
    <div className="flex bg-gray-50 min-h-[calc(100vh-64px)]">
      <Sidebar links={links} />

      <main className="flex-1 p-6 md:p-8 max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary-700 to-primary-600 rounded-2xl p-6 text-white shadow-md flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-2xl">🎙️</span>
              <h1 className="text-2xl font-bold">AI Mock Technical Interviewer</h1>
              <span className="text-[11px] bg-primary-800 text-primary-200 px-2.5 py-0.5 rounded-full font-bold uppercase">
                New
              </span>
            </div>
            <p className="text-primary-100 text-xs md:text-sm mt-1">
              Practice real placement questions, receive instant technical critique, keyword analysis, and model answers.
            </p>
          </div>

          <div className="text-right bg-primary-800/60 border border-primary-500/30 px-4 py-2.5 rounded-xl">
            <span className="text-[10px] text-primary-200 block uppercase font-bold">Session Answered</span>
            <span className="text-xl font-extrabold">{sessionHistory.length} Questions</span>
          </div>
        </div>

        {/* Topic Selector Tabs */}
        <div className="bg-white border rounded-xl p-3 shadow-sm flex gap-2 overflow-x-auto">
          {INTERVIEW_TOPICS.map((topic) => (
            <button
              key={topic.id}
              onClick={() => handleTopicChange(topic.id)}
              className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition ${
                selectedTopicId === topic.id
                  ? "bg-primary-600 text-white shadow-sm"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              <span>{topic.icon}</span>
              <span>{topic.name}</span>
            </button>
          ))}
        </div>

        {/* Question & Answer Card */}
        <div className="bg-white border rounded-2xl p-6 shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 border-b gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                Question {currentQIndex + 1} of {activeTopic.questions.length}
              </span>
              <span
                className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase ${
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
            <button
              onClick={handleNextQuestion}
              className="text-xs font-bold text-primary-600 hover:text-primary-800 hover:underline flex items-center gap-1"
            >
              Skip / Next Question →
            </button>
          </div>

          <div>
            <h2 className="text-lg md:text-xl font-bold text-gray-900 leading-snug">
              {activeQuestion.q}
            </h2>
            <p className="text-xs text-gray-400 mt-1">
              💡 Tip: Explain the core concept first, detail the underlying mechanism, and mention any tradeoffs or examples.
            </p>
          </div>

          <form onSubmit={handleEvaluate} className="space-y-4">
            <div>
              <div className="flex justify-between items-center text-xs text-gray-500 mb-1.5">
                <label className="font-semibold uppercase tracking-wider text-[11px]">Your Answer</label>
                <span>
                  Words: <strong className="text-gray-800">{wordCount}</strong> (Recommended: 30–80 words)
                </span>
              </div>
              <textarea
                rows={5}
                required
                placeholder="Type your technical response here as you would explain to an interviewer..."
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value)}
                className="w-full border border-gray-300 rounded-xl p-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 font-sans"
              />
            </div>

            {errorMessage && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg">
                ⚠️ {errorMessage}
              </div>
            )}

            <div className="flex justify-between items-center pt-2">
              <button
                type="button"
                onClick={() => setUserAnswer("")}
                className="text-xs text-gray-500 hover:text-gray-800"
              >
                Clear
              </button>
              <button
                type="submit"
                disabled={evaluating || !userAnswer.trim()}
                className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-2.5 rounded-xl font-bold text-xs shadow-md transition disabled:opacity-50 flex items-center gap-2"
              >
                {evaluating ? (
                  <>
                    <span className="animate-spin">●</span>
                    <span>Analyzing Answer with AI...</span>
                  </>
                ) : (
                  <>
                    <span>🤖 Evaluate Response</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* AI Evaluation Results */}
        {evaluation && (
          <div className="bg-white border border-primary-200 rounded-2xl p-6 shadow-md space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 border-b gap-3">
              <div>
                <span className="text-[10px] text-primary-600 font-bold uppercase tracking-wider block">
                  AI Assessment Feedback
                </span>
                <h3 className="text-lg font-extrabold text-gray-900">Technical Evaluation Report</h3>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right">
                  <span className="text-xs text-gray-400 block">Candidate Score</span>
                  <span className="text-2xl font-black text-primary-700">
                    {evaluation.score} / {evaluation.maxScore}
                  </span>
                </div>
                <span
                  className={`text-xs px-3 py-1.5 rounded-full font-bold uppercase ${
                    evaluation.score >= 8
                      ? "bg-emerald-100 text-emerald-800"
                      : evaluation.score >= 6
                      ? "bg-amber-100 text-amber-800"
                      : "bg-rose-100 text-rose-800"
                  }`}
                >
                  {evaluation.score >= 8 ? "Excellent" : evaluation.score >= 6 ? "Good" : "Needs Practice"}
                </span>
              </div>
            </div>

            <p className="text-xs font-medium text-gray-700 bg-gray-50 p-3 rounded-lg border">
              💬 <strong>Summary:</strong> {evaluation.feedback}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Strengths */}
              <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-4 text-xs space-y-2">
                <h4 className="font-bold text-emerald-800 flex items-center gap-1.5 uppercase tracking-wide text-[11px]">
                  <span>✓</span> Identified Strengths
                </h4>
                <ul className="space-y-1 text-emerald-900 list-disc list-inside">
                  {evaluation.strengths.map((str, idx) => (
                    <li key={idx}>{str}</li>
                  ))}
                </ul>
              </div>

              {/* Areas for Improvement */}
              <div className="bg-amber-50/60 border border-amber-200 rounded-xl p-4 text-xs space-y-2">
                <h4 className="font-bold text-amber-800 flex items-center gap-1.5 uppercase tracking-wide text-[11px]">
                  <span>⚡</span> Areas to Refine
                </h4>
                <ul className="space-y-1 text-amber-900 list-disc list-inside">
                  {evaluation.areasForImprovement.map((area, idx) => (
                    <li key={idx}>{area}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Missing Keywords */}
            {evaluation.missingKeywords && evaluation.missingKeywords.length > 0 && (
              <div>
                <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                  Suggested Technical Keywords to Mention
                </h4>
                <div className="flex flex-wrap gap-2">
                  {evaluation.missingKeywords.map((kw, i) => (
                    <span key={i} className="bg-primary-50 text-primary-700 border border-primary-200 px-3 py-1 rounded-full text-xs font-medium">
                      + {kw}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Model Answer */}
            <div className="bg-gray-50 border rounded-xl p-4 text-xs space-y-2">
              <h4 className="font-bold text-gray-900 uppercase tracking-wider flex items-center gap-2">
                <span>📖</span> Benchmark Model Answer
              </h4>
              <p className="text-gray-700 leading-relaxed italic bg-white p-3.5 rounded-lg border">
                "{evaluation.idealAnswer}"
              </p>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={handleNextQuestion}
                className="bg-primary-600 hover:bg-primary-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow transition"
              >
                Practice Next Question →
              </button>
            </div>
          </div>
        )}

        {/* Session History */}
        {sessionHistory.length > 0 && (
          <div className="bg-white border rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-sm text-gray-900 uppercase tracking-wider">
              Completed AI Mock Interviews History ({sessionHistory.length})
            </h3>
            <div className="divide-y divide-gray-100">
              {sessionHistory.map((item, idx) => (
                <div key={idx} className="py-3 text-xs flex justify-between items-start gap-4">
                  <div>
                    <span className="text-[10px] text-primary-600 font-bold uppercase">{item.topic} · {item.date}</span>
                    <p className="font-semibold text-gray-800 mt-0.5">{item.question}</p>
                    <p className="text-gray-500 italic mt-1 line-clamp-1">"{item.answer}"</p>
                  </div>
                  <span className="bg-primary-50 text-primary-700 font-extrabold px-2.5 py-1 rounded-md text-xs shrink-0">
                    {item.score}/10
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default MockInterview;
