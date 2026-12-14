import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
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

const Roadmap = () => {
  const navigate = useNavigate();
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedResourceItem, setSelectedResourceItem] = useState(null);
  const [message, setMessage] = useState({ text: "", type: "" });
  const [generating, setGenerating] = useState(false);

  const fetchRoadmap = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/students/roadmap");
      setRoadmap(data);
    } catch (err) {
      // If 404 or needs analysis, roadmap remains null
      console.log("No active roadmap found or needs analysis:", err.response?.data?.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoadmap();
  }, []);

  const handleGenerateRoadmap = async () => {
    setGenerating(true);
    setMessage({ text: "", type: "" });
    try {
      const { data } = await api.post("/students/roadmap/generate", {});
      setRoadmap(data);
      setMessage({ text: "Personalized learning roadmap generated successfully!", type: "success" });
    } catch (err) {
      setMessage({
        text: err.response?.data?.message || "Failed to generate roadmap. Analyze a job first in Skill Gap Analysis.",
        type: "error",
      });
    } finally {
      setGenerating(false);
    }
  };

  const handleStartLearning = async (itemId) => {
    try {
      const { data } = await api.put(`/students/roadmap/${roadmap._id}/items/${itemId}`, {
        status: "In Progress",
        progress: 30,
        isCompleted: false,
      });
      setRoadmap(data);
      setMessage({ text: "Status updated: Learning started!", type: "success" });
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkComplete = async (itemId) => {
    try {
      const { data } = await api.put(`/students/roadmap/${roadmap._id}/items/${itemId}`, {
        status: "Completed",
        progress: 100,
        isCompleted: true,
      });
      setRoadmap(data);
      setMessage({ text: "Great job! Skill marked as completed.", type: "success" });
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateProgressSlider = async (itemId, newProgress) => {
    try {
      const isDone = Number(newProgress) >= 100;
      const { data } = await api.put(`/students/roadmap/${roadmap._id}/items/${itemId}`, {
        progress: Number(newProgress),
        status: isDone ? "Completed" : Number(newProgress) > 0 ? "In Progress" : "Not Started",
        isCompleted: isDone,
      });
      setRoadmap(data);
    } catch (err) {
      console.error(err);
    }
  };

  const items = roadmap?.items || [];
  const completedCount = items.filter((i) => i.status === "Completed" || i.isCompleted).length;
  const totalCount = items.length;
  const overallPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const allCompleted = totalCount > 0 && completedCount === totalCount;

  return (
    <div className="flex bg-gray-50 min-h-[calc(100vh-64px)]">
      <Sidebar links={links} />

      <main className="flex-1 p-6 md:p-8 max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 border-b border-gray-200 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Personalized Learning Roadmap</h1>
            <p className="text-sm text-gray-500 mt-1">
              Curated skill curriculum generated from your missing competencies identified in Skill Gap Analysis.
            </p>
          </div>

          <div className="flex gap-2">
            <Link
              to="/student/skill-gap"
              className="bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-lg text-xs font-semibold shadow-sm transition"
            >
              Analyze Another Job
            </Link>
          </div>
        </div>

        {/* Feedback Message */}
        {message.text && (
          <div
            className={`p-4 rounded-xl text-xs flex justify-between items-center shadow-sm ${
              message.type === "success"
                ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                : "bg-rose-50 text-rose-800 border border-rose-200"
            }`}
          >
            <span>{message.text}</span>
            <button onClick={() => setMessage({ text: "", type: "" })} className="font-bold ml-3">
              ✕
            </button>
          </div>
        )}

        {loading ? (
          <div className="bg-white border rounded-xl p-12 text-center text-gray-400 text-sm">
            Loading your learning roadmap...
          </div>
        ) : !roadmap ? (
          /* EMPTY STATE: NO SKILL GAP ANALYSIS YET */
          <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center shadow-sm max-w-xl mx-auto space-y-4">
            <div className="w-16 h-16 bg-blue-50 text-primary-600 rounded-full flex items-center justify-center mx-auto text-2xl font-bold">
              🗺️
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Analyze a job first to generate your personalized learning roadmap.
              </h2>
              <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                SkillBridge AI generates customized step-by-step curricula with curated topics and learning resources based on the exact skills missing between your profile and target job roles.
              </p>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row justify-center gap-3">
              <Link
                to="/student/skill-gap"
                className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-2.5 rounded-lg text-xs font-bold shadow-sm transition"
              >
                Go to Skill Gap Analysis →
              </Link>
              <button
                onClick={handleGenerateRoadmap}
                disabled={generating}
                className="bg-gray-100 hover:bg-gray-200 text-gray-800 px-5 py-2.5 rounded-lg text-xs font-semibold transition"
              >
                {generating ? "Generating..." : "Generate from Last Analysis"}
              </button>
            </div>
          </div>
        ) : (
          /* ACTIVE ROADMAP VIEW */
          <div className="space-y-6">
            {/* Overall Progress Banner */}
            <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div>
                  <span className="text-[11px] text-gray-400 font-bold uppercase tracking-wider">
                    Target Track
                  </span>
                  <h2 className="text-lg font-bold text-gray-900">
                    {roadmap.jobTitle || "Campus Placement Readiness Track"}
                  </h2>
                  <p className="text-xs text-gray-500">
                    {roadmap.companyName ? `Target Company: ${roadmap.companyName} • ` : ""}
                    {completedCount} of {totalCount} roadmap skills completed
                  </p>
                </div>

                <div className="bg-primary-50 border border-primary-200 rounded-xl px-4 py-2 text-right">
                  <span className="text-[10px] text-primary-700 font-bold uppercase block">
                    Curriculum Progress
                  </span>
                  <span className="text-2xl font-extrabold text-primary-700">{overallPercent}%</span>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-gray-100 rounded-full h-3">
                <div
                  className="bg-primary-600 h-3 rounded-full transition-all duration-500"
                  style={{ width: `${overallPercent}%` }}
                ></div>
              </div>

              {/* Congratulations message if all completed */}
              {allCompleted && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl p-4 text-xs font-semibold flex items-center gap-3">
                  <span className="text-2xl">🎉</span>
                  <div>
                    <p className="font-bold text-sm">Learning roadmap completed!</p>
                    <p className="text-emerald-700 mt-0.5 font-normal">
                      You have completed all recommended study modules for this target role. Your placement readiness has significantly increased!
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* List of Roadmap Skills */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider">
                Roadmap Curriculum Modules ({items.length})
              </h3>

              {items.map((item, index) => {
                const isCompleted = item.status === "Completed" || item.isCompleted;
                const isInProgress = item.status === "In Progress";
                const isNotStarted = item.status === "Not Started" || (!isCompleted && !isInProgress);

                return (
                  <div
                    key={item._id || index}
                    className={`bg-white border rounded-2xl p-5 shadow-sm transition hover:shadow-md ${
                      isCompleted
                        ? "border-emerald-200 bg-emerald-50/20"
                        : isInProgress
                        ? "border-primary-300"
                        : "border-gray-200"
                    }`}
                  >
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                      {/* Skill Details */}
                      <div className="space-y-1.5 flex-1">
                        <div className="flex items-center gap-2.5">
                          <span className="w-6 h-6 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-bold text-xs">
                            {index + 1}
                          </span>
                          <h4 className="text-base font-bold text-gray-900">{item.skill}</h4>
                          <span
                            className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                              isCompleted
                                ? "bg-emerald-100 text-emerald-800"
                                : isInProgress
                                ? "bg-blue-100 text-blue-800"
                                : "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {item.status || "Not Started"}
                          </span>
                          {item.duration && (
                            <span className="text-[11px] text-gray-400 font-medium">
                              ⏱ Duration: {item.duration}
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-gray-600">{item.description}</p>

                        {/* Topics Pill Overview */}
                        {item.topics && item.topics.length > 0 && (
                          <div className="pt-2 flex flex-wrap gap-1.5">
                            {item.topics.slice(0, 3).map((topic, tIdx) => (
                              <span
                                key={tIdx}
                                className="bg-gray-100 text-gray-700 text-[11px] px-2.5 py-0.5 rounded-md font-medium"
                              >
                                • {topic}
                              </span>
                            ))}
                            {item.topics.length > 3 && (
                              <span className="text-[10px] text-gray-400 self-center">
                                +{item.topics.length - 3} more
                              </span>
                            )}
                          </div>
                        )}

                        {/* Progress Slider */}
                        <div className="pt-3 max-w-xs flex items-center gap-3">
                          <span className="text-xs text-gray-500 whitespace-nowrap">
                            Progress: <strong>{item.progress || 0}%</strong>
                          </span>
                          <input
                            type="range"
                            min="0"
                            max="100"
                            value={item.progress || 0}
                            onChange={(e) => handleUpdateProgressSlider(item._id, e.target.value)}
                            className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-600"
                          />
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 self-end md:self-center">
                        <button
                          onClick={() => setSelectedResourceItem(item)}
                          className="px-3.5 py-2 border border-gray-300 hover:bg-gray-50 text-gray-700 rounded-lg text-xs font-semibold shadow-sm transition"
                        >
                          View Resources
                        </button>

                        {!isCompleted && isNotStarted && (
                          <button
                            onClick={() => handleStartLearning(item._id)}
                            className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-xs font-bold shadow-sm transition"
                          >
                            Start Learning
                          </button>
                        )}

                        {!isCompleted && (
                          <button
                            onClick={() => handleMarkComplete(item._id)}
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-sm transition"
                          >
                            Mark Complete
                          </button>
                        )}

                        {isCompleted && (
                          <span className="text-emerald-700 text-xs font-bold flex items-center gap-1 bg-emerald-100 px-3 py-2 rounded-lg">
                            ✓ Completed
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* MODAL: VIEW RESOURCES & TOPICS */}
        {selectedResourceItem && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto space-y-4">
              <div className="flex justify-between items-start border-b pb-3">
                <div>
                  <span className="text-[10px] text-primary-700 uppercase font-bold tracking-wider">
                    Curriculum Detail
                  </span>
                  <h3 className="font-bold text-lg text-gray-900">{selectedResourceItem.skill}</h3>
                  <p className="text-xs text-gray-500">
                    Estimated Study Duration: {selectedResourceItem.duration || "4 days"}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedResourceItem(null)}
                  className="text-gray-400 hover:text-gray-600 text-lg font-bold p-1"
                >
                  ✕
                </button>
              </div>

              {/* Topics Breakdown */}
              {selectedResourceItem.topics && selectedResourceItem.topics.length > 0 && (
                <div>
                  <h4 className="font-bold text-xs uppercase text-gray-700 mb-2">
                    Key Concepts to Cover
                  </h4>
                  <div className="space-y-1.5">
                    {selectedResourceItem.topics.map((t, idx) => (
                      <div key={idx} className="flex items-start gap-2 bg-gray-50 p-2.5 rounded-lg text-xs text-gray-800">
                        <span className="text-primary-600 font-bold">•</span>
                        <span>{t}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Curated Resources */}
              <div>
                <h4 className="font-bold text-xs uppercase text-gray-700 mb-2">
                  Recommended Learning Resources
                </h4>
                <div className="space-y-2">
                  {(selectedResourceItem.learningResources && selectedResourceItem.learningResources.length > 0
                    ? selectedResourceItem.learningResources
                    : [
                        {
                          title: `${selectedResourceItem.skill} Official Documentation`,
                          url: selectedResourceItem.resourceUrl || `https://www.google.com/search?q=${encodeURIComponent(selectedResourceItem.skill)}`,
                          type: "Documentation",
                        },
                      ]
                  ).map((res, rIdx) => (
                    <a
                      key={rIdx}
                      href={res.url}
                      target="_blank"
                      rel="noreferrer"
                      className="border rounded-xl p-3 flex justify-between items-center hover:border-primary-500 hover:bg-primary-50/20 transition group"
                    >
                      <div>
                        <p className="text-xs font-bold text-gray-900 group-hover:text-primary-700">
                          {res.title}
                        </p>
                        <p className="text-[10px] text-gray-400 capitalize">{res.type}</p>
                      </div>
                      <span className="text-xs text-primary-600 font-semibold group-hover:translate-x-0.5 transition">
                        Open ↗
                      </span>
                    </a>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t flex justify-end">
                <button
                  onClick={() => setSelectedResourceItem(null)}
                  className="px-5 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg text-xs font-semibold"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Roadmap;
