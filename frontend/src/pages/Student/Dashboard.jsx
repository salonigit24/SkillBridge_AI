import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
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

const StatCard = ({ label, value, subtext, icon, color = "primary" }) => {
  const colorMap = {
    primary: "border-blue-100 bg-white text-primary-700",
    green: "border-emerald-100 bg-white text-emerald-700",
    purple: "border-purple-100 bg-white text-purple-700",
    amber: "border-amber-100 bg-white text-amber-700",
    rose: "border-rose-100 bg-white text-rose-700",
  };

  return (
    <div className={`border rounded-xl p-4 shadow-sm transition hover:shadow-md ${colorMap[color] || colorMap.primary}`}>
      <div className="flex justify-between items-start">
        <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider">{label}</p>
        {icon && <span className="text-base">{icon}</span>}
      </div>
      <p className="text-2xl font-extrabold mt-1.5 text-gray-900">{value}</p>
      {subtext && <p className="text-[11px] text-gray-400 mt-0.5">{subtext}</p>}
    </div>
  );
};

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/students/dashboard-stats")
      .then((res) => {
        setStats(res.data);
      })
      .catch((err) => console.error("Error loading dashboard stats:", err))
      .finally(() => setLoading(false));
  }, []);

  const readinessScore = stats?.readinessScore ?? stats?.placementReadinessScore ?? 0;

  return (
    <div className="flex bg-gray-50 min-h-[calc(100vh-64px)]">
      <Sidebar links={links} />

      <main className="flex-1 p-6 md:p-8 max-w-6xl mx-auto space-y-6">
        {/* Welcome Header */}
        <div className="bg-gradient-to-r from-primary-700 to-primary-600 rounded-2xl p-6 text-white shadow-md flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold">Smart Placement Readiness Dashboard</h1>
            <p className="text-primary-100 text-sm mt-1">
              Track your skill gaps, practice assessments, solve coding problems, and monitor job applications.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/student/skill-gap"
              className="bg-white text-primary-700 hover:bg-primary-50 px-4 py-2 rounded-lg text-xs font-bold shadow-sm transition"
            >
              Analyze Skill Gap
            </Link>
            <Link
              to="/student/mock-interview"
              className="bg-primary-800 hover:bg-primary-900 text-white px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-1.5"
            >
              <span>🎙️ Mock Interview</span>
            </Link>
            <Link
              to="/student/company-prep"
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-1.5"
            >
              <span>🏢 Company Kits</span>
            </Link>
          </div>
        </div>

        {/* PRIMARY HIGHLIGHT: Placement Readiness Score Banner */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="space-y-1">
            <span className="text-[11px] text-gray-400 uppercase font-bold tracking-wider block">
              Platform Assessment
            </span>
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold text-gray-900">Placement Readiness Score:</h2>
              <span className={`text-3xl font-black ${readinessScore >= 70 ? "text-emerald-600" : readinessScore >= 40 ? "text-amber-600" : "text-rose-600"}`}>
                {readinessScore}%
              </span>
              <span className={`text-xs px-2.5 py-1 rounded-full font-bold uppercase ${readinessScore >= 70 ? "bg-emerald-100 text-emerald-800" : readinessScore >= 40 ? "bg-amber-100 text-amber-800" : "bg-rose-100 text-rose-800"}`}>
                {stats?.readinessBreakdown?.status || (readinessScore >= 70 ? "High Readiness" : readinessScore >= 40 ? "Moderate Readiness" : "Needs Core Preparation")}
              </span>
            </div>
            <p className="text-xs text-gray-500 italic pt-1">
              * 5-Pillar Score Formula: Skill Match (30%) + Assessments (25%) + Coding (20%) + Mock Interview (15%) + Roadmap (10%) = 100%
            </p>
          </div>

          <Link
            to="/student/report"
            className="px-4 py-2 bg-primary-50 text-primary-700 hover:bg-primary-100 rounded-lg text-xs font-bold transition whitespace-nowrap self-end sm:self-center"
          >
            View Full Readiness Dossier →
          </Link>
        </div>

        {/* 5-PILLAR PLACEMENT READINESS SCORE BREAKDOWN */}
        {stats?.readinessBreakdown && (
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-3 border-b gap-2">
              <div>
                <h3 className="text-base font-bold text-gray-900">Placement Readiness 5-Pillar Breakdown</h3>
                <p className="text-xs text-gray-500">
                  Calculated directly from verified activities in your student dossier.
                </p>
              </div>
              <span className="text-xs font-bold text-primary-700 bg-primary-50 px-3 py-1 rounded-full border border-primary-200">
                Evaluation: {stats.readinessBreakdown.status || "Active"}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {/* Pillar 1 */}
              <div className="bg-blue-50/60 border border-blue-200 rounded-xl p-3.5 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-blue-900">1. Skill Match</span>
                  <span className="font-extrabold text-blue-700">{stats.readinessBreakdown.skillMatch?.earnedScore || 0} / 30 pts</span>
                </div>
                <div className="w-full bg-blue-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full"
                    style={{ width: `${Math.min(100, ((stats.readinessBreakdown.skillMatch?.earnedScore || 0) / 30) * 100)}%` }}
                  ></div>
                </div>
                <p className="text-[11px] text-blue-800 truncate">{stats.readinessBreakdown.skillMatch?.detail || "Profile Skills"}</p>
              </div>

              {/* Pillar 2 */}
              <div className="bg-purple-50/60 border border-purple-200 rounded-xl p-3.5 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-purple-900">2. Assessments</span>
                  <span className="font-extrabold text-purple-700">{stats.readinessBreakdown.assessments?.earnedScore || 0} / 25 pts</span>
                </div>
                <div className="w-full bg-purple-200 rounded-full h-2">
                  <div
                    className="bg-purple-600 h-2 rounded-full"
                    style={{ width: `${Math.min(100, ((stats.readinessBreakdown.assessments?.earnedScore || 0) / 25) * 100)}%` }}
                  ></div>
                </div>
                <p className="text-[11px] text-purple-800 truncate">{stats.readinessBreakdown.assessments?.detail || "MCQ Tests"}</p>
              </div>

              {/* Pillar 3 */}
              <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-3.5 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-emerald-900">3. Coding Practice</span>
                  <span className="font-extrabold text-emerald-700">{stats.readinessBreakdown.codingPractice?.earnedScore || 0} / 20 pts</span>
                </div>
                <div className="w-full bg-emerald-200 rounded-full h-2">
                  <div
                    className="bg-emerald-600 h-2 rounded-full"
                    style={{ width: `${Math.min(100, ((stats.readinessBreakdown.codingPractice?.earnedScore || 0) / 20) * 100)}%` }}
                  ></div>
                </div>
                <p className="text-[11px] text-emerald-800 truncate">{stats.readinessBreakdown.codingPractice?.detail || "Problems Solved"}</p>
              </div>

              {/* Pillar 4 */}
              <div className="bg-amber-50/60 border border-amber-200 rounded-xl p-3.5 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-amber-900">4. Mock Interview</span>
                  <span className="font-extrabold text-amber-700">{stats.readinessBreakdown.mockInterview?.earnedScore || 0} / 15 pts</span>
                </div>
                <div className="w-full bg-amber-200 rounded-full h-2">
                  <div
                    className="bg-amber-600 h-2 rounded-full"
                    style={{ width: `${Math.min(100, ((stats.readinessBreakdown.mockInterview?.earnedScore || 0) / 15) * 100)}%` }}
                  ></div>
                </div>
                <p className="text-[11px] text-amber-800 truncate">{stats.readinessBreakdown.mockInterview?.detail || "AI Interview"}</p>
              </div>

              {/* Pillar 5 */}
              <div className="bg-indigo-50/60 border border-indigo-200 rounded-xl p-3.5 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-indigo-900">5. Roadmap</span>
                  <span className="font-extrabold text-indigo-700">{stats.readinessBreakdown.roadmap?.earnedScore || 0} / 10 pts</span>
                </div>
                <div className="w-full bg-indigo-200 rounded-full h-2">
                  <div
                    className="bg-indigo-600 h-2 rounded-full"
                    style={{ width: `${Math.min(100, ((stats.readinessBreakdown.roadmap?.earnedScore || 0) / 10) * 100)}%` }}
                  ></div>
                </div>
                <p className="text-[11px] text-indigo-800 truncate">{stats.readinessBreakdown.roadmap?.detail || "Milestones"}</p>
              </div>
            </div>

            {/* Actionable Recommendations */}
            {stats.readinessBreakdown.recommendations && stats.readinessBreakdown.recommendations.length > 0 && (
              <div className="bg-gray-50 border rounded-xl p-4 text-xs space-y-1.5">
                <span className="font-bold text-gray-800 flex items-center gap-1.5 uppercase text-[11px] tracking-wide">
                  <span>💡</span> Recommended Next Steps to Maximize Placement Readiness:
                </span>
                <ul className="list-disc list-inside space-y-1 text-gray-700">
                  {stats.readinessBreakdown.recommendations.map((rec, i) => (
                    <li key={i}>{rec}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Essential Performance Metrics Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          <StatCard
            label="Skills"
            value={stats?.skillsCount ?? 0}
            subtext="Profile Competencies"
            icon="🎯"
            color="primary"
          />
          <StatCard
            label="Projects"
            value={stats?.projectsCount ?? 0}
            subtext="Portfolio"
            icon="💻"
            color="green"
          />
          <StatCard
            label="Certifications"
            value={stats?.certificationsCount ?? 0}
            subtext="Credentials"
            icon="📜"
            color="purple"
          />
          <StatCard
            label="Applications"
            value={stats?.jobsAppliedCount ?? 0}
            subtext="Campus Roles"
            icon="💼"
            color="amber"
          />
          <StatCard
            label="Assessments"
            value={stats?.assessmentsCount ?? 0}
            subtext={`${stats?.passedAssessmentsCount ?? 0} Passed`}
            icon="📝"
            color="primary"
          />
          <StatCard
            label="Coding Solved"
            value={stats?.codingProblemsSolvedCount ?? 0}
            subtext="Challenges"
            icon="⚡"
            color="green"
          />
          <StatCard
            label="Mock Interviews"
            value={stats?.mockInterviewsCount ?? 0}
            subtext="AI Sessions"
            icon="🎙️"
            color="rose"
          />
        </div>

        {/* Middle Section: Learning Progress & Latest Targets */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Latest Target & Roadmap Progress */}
          <div className="bg-white border rounded-xl p-5 shadow-sm lg:col-span-2 space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <div>
                <h3 className="font-bold text-base text-gray-900">Learning Roadmap Progress</h3>
                <p className="text-xs text-gray-500">
                  Target: {stats?.latestRoadmap?.jobTitle || stats?.latestSkillGap?.jobTitle || "Campus Placement Preparation"}
                </p>
              </div>
              <span className="text-xs font-extrabold text-primary-700 bg-primary-50 border border-primary-200 px-3 py-1 rounded-full">
                {stats?.roadmapProgress || 0}% Done
              </span>
            </div>

            <div className="w-full bg-gray-100 rounded-full h-3">
              <div
                className="bg-primary-600 h-3 rounded-full transition-all duration-500"
                style={{ width: `${stats?.roadmapProgress || 0}%` }}
              ></div>
            </div>

            {stats?.latestSkillGap && (
              <div className="bg-gray-50 border rounded-xl p-4 text-xs space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-gray-700">Latest Skill Gap Evaluation</span>
                  <span className="text-primary-600 font-semibold">{stats.latestSkillGap.matchPercentage}% Match</span>
                </div>
                <div className="flex flex-wrap gap-1">
                  <span className="text-gray-500 mr-1">Missing:</span>
                  {stats.latestSkillGap.missingSkills?.slice(0, 4).map((s) => (
                    <span key={s} className="bg-rose-50 text-rose-700 border border-rose-200 px-2 py-0.5 rounded text-[11px] font-medium">
                      + {s}
                    </span>
                  ))}
                  {stats.latestSkillGap.missingSkills?.length > 4 && (
                    <span className="text-gray-400 text-[10px]">+{stats.latestSkillGap.missingSkills.length - 4} more</span>
                  )}
                </div>
              </div>
            )}

            <div className="flex justify-between items-center pt-2 text-xs">
              <Link to="/student/roadmap" className="text-primary-600 font-bold hover:underline">
                Continue Learning Roadmap →
              </Link>
              <Link to="/student/skill-gap" className="text-gray-500 hover:text-gray-800">
                Run New Analysis
              </Link>
            </div>
          </div>

          {/* Quick Actions & Profile Completion */}
          <div className="bg-white border rounded-xl p-5 shadow-sm flex flex-col justify-between space-y-4">
            <div>
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-bold text-base text-gray-900">Profile Readiness</h3>
                <span className="text-xs font-bold text-primary-700">{stats?.profileCompletion || 0}%</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2 mb-4">
                <div
                  className="bg-emerald-500 h-2 rounded-full"
                  style={{ width: `${stats?.profileCompletion || 0}%` }}
                ></div>
              </div>

              <div className="space-y-2 text-xs">
                <Link
                  to="/student/profile"
                  className="flex items-center justify-between p-2.5 bg-gray-50 hover:bg-gray-100 rounded-lg transition"
                >
                  <span className="font-semibold text-gray-800">Manage Skills & Profile</span>
                  <span className="text-primary-600">Edit →</span>
                </Link>
                <Link
                  to="/student/assessments"
                  className="flex items-center justify-between p-2.5 bg-gray-50 hover:bg-gray-100 rounded-lg transition"
                >
                  <span className="font-semibold text-gray-800">Take MCQ Assessment</span>
                  <span className="text-primary-600">Start →</span>
                </Link>
                <Link
                  to="/student/coding-practice"
                  className="flex items-center justify-between p-2.5 bg-gray-50 hover:bg-gray-100 rounded-lg transition"
                >
                  <span className="font-semibold text-gray-800">Solve Coding Challenges</span>
                  <span className="text-primary-600">Code →</span>
                </Link>
                <Link
                  to="/student/jobs"
                  className="flex items-center justify-between p-2.5 bg-gray-50 hover:bg-gray-100 rounded-lg transition"
                >
                  <span className="font-semibold text-gray-800">Recommended Jobs</span>
                  <span className="text-primary-600">Explore →</span>
                </Link>
                <Link
                  to="/student/mock-interview"
                  className="flex items-center justify-between p-2.5 bg-primary-50 hover:bg-primary-100 rounded-lg transition text-primary-900"
                >
                  <span className="font-semibold">🎙️ AI Mock Interviewer</span>
                  <span className="text-primary-600 font-bold">Practice →</span>
                </Link>
                <Link
                  to="/student/company-prep"
                  className="flex items-center justify-between p-2.5 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition text-emerald-900"
                >
                  <span className="font-semibold">🏢 Company Placement Kits</span>
                  <span className="text-emerald-700 font-bold">View →</span>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section: Recent Activity Timeline */}
        <div className="bg-white border rounded-xl p-5 shadow-sm">
          <h3 className="font-bold text-base text-gray-900 mb-3 border-b pb-2">Recent Activities</h3>
          {stats?.recentActivities?.length > 0 ? (
            <div className="space-y-2.5">
              {stats.recentActivities.map((act, idx) => (
                <div key={idx} className="flex justify-between items-center text-xs p-2 rounded-lg bg-gray-50">
                  <div className="flex items-center gap-2">
                    <span className="text-sm">
                      {act.type === "application" ? "💼" : act.type === "assessment" ? "📝" : "⚡"}
                    </span>
                    <span className="font-medium text-gray-800">{act.title}</span>
                  </div>
                  <span className="text-gray-400">
                    {new Date(act.time).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-gray-400 italic py-4 text-center">
              No recent activities yet. Take an assessment or apply for a job to see your history here.
            </p>
          )}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
