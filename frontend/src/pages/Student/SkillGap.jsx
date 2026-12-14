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

const SkillGap = () => {
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState("");
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [newSkillInput, setNewSkillInput] = useState("");
  const [addingSkill, setAddingSkill] = useState(false);
  const [successToast, setSuccessToast] = useState("");

  const handleQuickAddSkill = async (skillName) => {
    if (!skillName || !skillName.trim()) return;
    setAddingSkill(true);
    setErrorMsg("");
    try {
      const { data } = await api.post("/students/skills", {
        name: skillName.trim(),
        category: "Technical",
        experienceLevel: "Intermediate",
        rating: 3,
      });
      const updatedDetailed = data;
      const updatedSkills = data.map((d) => d.name);
      setStudent((prev) => ({
        ...prev,
        detailedSkills: updatedDetailed,
        skills: updatedSkills,
      }));
      setSuccessToast(`✓ Successfully added "${skillName.trim()}" to your profile!`);
      setNewSkillInput("");
      setTimeout(() => setSuccessToast(""), 4000);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || `Failed to add "${skillName}"`);
    } finally {
      setAddingSkill(false);
    }
  };

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const [profileRes, jobsRes] = await Promise.allSettled([
          api.get("/students/profile"),
          api.get("/jobs"),
        ]);

        if (profileRes.status === "fulfilled") {
          setStudent(profileRes.data);
          // If student already has a latestSkillGap, show it as initial report
          if (profileRes.data.latestSkillGap && profileRes.data.latestSkillGap.jobTitle) {
            setReport(profileRes.data.latestSkillGap);
            setSelectedJob(profileRes.data.latestSkillGap.job || "");
          }
        }
        if (jobsRes.status === "fulfilled") {
          setJobs(jobsRes.data || []);
        }
      } catch (err) {
        console.error("Initial load failed", err);
      } finally {
        setInitialLoading(false);
      }
    };

    loadInitialData();
  }, []);

  const analyze = async () => {
    if (!selectedJob) return;
    setErrorMsg("");
    setLoading(true);

    try {
      const { data } = await api.get(`/students/skill-gap/${selectedJob}`);
      setReport(data);
    } catch (err) {
      if (err.response?.data?.noSkills) {
        setErrorMsg("Please add your skills to your profile before running skill gap analysis.");
      } else {
        setErrorMsg(err.response?.data?.message || "Failed to run skill gap analysis.");
      }
    } finally {
      setLoading(false);
    }
  };

  const studentSkills = [
    ...(student?.skills || []),
    ...(student?.detailedSkills || []).map((ds) => (typeof ds === "string" ? ds : ds?.name)),
  ].filter((s, idx, arr) => s && arr.indexOf(s) === idx);
  const hasNoSkills = studentSkills.length === 0;

  return (
    <div className="flex bg-gray-50 min-h-[calc(100vh-64px)]">
      <Sidebar links={links} />

      <main className="flex-1 p-6 md:p-8 max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Skill Gap Analysis</h1>
          <p className="text-sm text-gray-500 mt-1">
            Compare your profile skills against campus job requirements to identify matched competencies and missing skills.
          </p>
        </div>

        {/* Success Alert */}
        {successToast && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-xs font-semibold flex items-center gap-2 shadow-sm animate-fade-in">
            <span>✨</span>
            <span>{successToast}</span>
          </div>
        )}

        {/* Warning if student has no skills in profile */}
        {!initialLoading && hasNoSkills && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 space-y-4 shadow-sm">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-3xl">⚠️</span>
                <div>
                  <p className="font-bold text-sm text-amber-900">
                    Please add your skills to your profile before running skill gap analysis.
                  </p>
                  <p className="text-xs text-amber-700 mt-0.5">
                    Your profile currently has 0 skills recorded. You can add them with 1 click below or visit your profile.
                  </p>
                </div>
              </div>
              <Link
                to="/student/profile?tab=skills"
                className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shadow-sm"
              >
                Go to Full Profile →
              </Link>
            </div>

            {/* Quick Add Skills Directly from Skill Gap Page */}
            <div className="pt-3 border-t border-amber-200/70">
              <span className="text-xs font-bold text-amber-900 block mb-2">
                ⚡ 1-Click Skill Add (click any skill to add it instantly to your profile):
              </span>
              <div className="flex flex-wrap gap-1.5 mb-3">
                {[
                  "Python",
                  "React",
                  "Node.js",
                  "Java",
                  "SQL",
                  "MongoDB",
                  "Git",
                  "DSA",
                  "HTML/CSS",
                  "C++",
                  "JavaScript",
                  "Express",
                ].map((sk) => (
                  <button
                    key={sk}
                    type="button"
                    disabled={addingSkill}
                    onClick={() => handleQuickAddSkill(sk)}
                    className="px-2.5 py-1 rounded-md border border-amber-300 bg-white hover:bg-amber-100 text-amber-900 font-semibold text-xs transition shadow-2xs hover:scale-105 active:scale-95 disabled:opacity-50"
                  >
                    + {sk}
                  </button>
                ))}
              </div>

              {/* Custom skill input */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleQuickAddSkill(newSkillInput);
                }}
                className="flex gap-2 max-w-md"
              >
                <input
                  type="text"
                  placeholder="Or type a custom skill (e.g. Docker, TypeScript)..."
                  className="flex-1 bg-white border border-amber-300 rounded-md px-3 py-1.5 text-xs text-gray-800 placeholder-amber-500/60 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  value={newSkillInput}
                  onChange={(e) => setNewSkillInput(e.target.value)}
                />
                <button
                  type="submit"
                  disabled={addingSkill || !newSkillInput.trim()}
                  className="bg-amber-700 hover:bg-amber-800 text-white px-4 py-1.5 rounded-md text-xs font-bold transition disabled:opacity-50 shadow-sm"
                >
                  {addingSkill ? "Adding..." : "+ Add Skill"}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Error message banner */}
        {errorMsg && (
          <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-xl text-xs flex justify-between items-center">
            <span>{errorMsg}</span>
            {hasNoSkills && (
              <Link to="/student/profile?tab=skills" className="font-bold underline ml-2">
                Go to Profile
              </Link>
            )}
          </div>
        )}

        {/* Selection & Controls Card */}
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <select
              className="flex-1 border rounded-lg px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              value={selectedJob}
              onChange={(e) => setSelectedJob(e.target.value)}
              disabled={hasNoSkills}
            >
              <option value="">Select a job or internship role...</option>
              {jobs.map((job) => (
                <option key={job._id} value={job._id}>
                  {job.title} — {job.company?.name || "Company"} ({job.location || "Remote"})
                </option>
              ))}
            </select>

            <div className="flex gap-2">
              <button
                onClick={analyze}
                disabled={loading || !selectedJob || hasNoSkills}
                className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-2.5 rounded-lg text-xs font-bold disabled:opacity-50 transition shadow-sm"
              >
                {loading ? "Analyzing..." : "Analyze"}
              </button>

              <button
                onClick={() => navigate("/student/roadmap")}
                className="bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-4 py-2.5 rounded-lg text-xs font-semibold transition"
              >
                View Learning Roadmap
              </button>
            </div>
          </div>

          {/* Active profile skills pill overview */}
          <div className="pt-3 border-t text-xs text-gray-500 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-semibold text-gray-700">Your Current Skills ({studentSkills.length}):</span>
                {studentSkills.length > 0 ? (
                  studentSkills.map((s) => (
                    <span key={s} className="bg-gray-100 text-gray-700 px-2.5 py-0.5 rounded-md text-[11px] font-medium border border-gray-200">
                      ✓ {s}
                    </span>
                  ))
                ) : (
                  <span className="italic text-gray-400">None yet</span>
                )}
              </div>
              <Link
                to="/student/profile?tab=skills"
                className="text-primary-600 hover:text-primary-800 text-[11px] font-semibold hover:underline"
              >
                + Manage all skills in Profile →
              </Link>
            </div>
          </div>
        </div>

        {/* Skill Gap Analysis Result Display */}
        {report && (
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm space-y-6">
            {/* Header info */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 border-b gap-3">
              <div>
                <span className="text-xs text-gray-400 uppercase font-semibold">Evaluation Target</span>
                <h2 className="text-lg font-bold text-gray-900">{report.jobTitle}</h2>
                <p className="text-xs text-gray-500">
                  {report.companyName} {report.location ? `• ${report.location}` : ""}
                </p>
              </div>

              {/* Status Badge */}
              <div className="text-right">
                <span className="text-xs text-gray-400 block mb-1">Readiness Classification</span>
                <span
                  className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                    report.readinessStatus === "High Readiness" || report.matchPercentage >= 80
                      ? "bg-emerald-100 text-emerald-800"
                      : report.readinessStatus === "Moderate Readiness" || report.matchPercentage >= 50
                      ? "bg-amber-100 text-amber-800"
                      : "bg-rose-100 text-rose-800"
                  }`}
                >
                  {report.readinessStatus || (report.matchPercentage >= 80 ? "High Readiness" : report.matchPercentage >= 50 ? "Moderate Readiness" : "Needs Improvement")}
                </span>
              </div>
            </div>

            {/* Score Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-primary-50 border border-primary-200 p-4 rounded-xl text-center">
                <p className="text-xs text-primary-700 font-semibold uppercase">Skill Match</p>
                <p className="text-3xl font-extrabold text-primary-700 mt-1">{report.matchPercentage}%</p>
                <span className="text-[11px] text-primary-600 mt-1 block">
                  {report.matchedSkills?.length || 0} of {((report.matchedSkills?.length || 0) + (report.missingSkills?.length || 0))} skills matched
                </span>
              </div>

              <div className="bg-rose-50 border border-rose-200 p-4 rounded-xl text-center">
                <p className="text-xs text-rose-700 font-semibold uppercase">Skill Gap</p>
                <p className="text-3xl font-extrabold text-rose-700 mt-1">
                  {report.skillGapPercentage ?? (100 - report.matchPercentage)}%
                </p>
                <span className="text-[11px] text-rose-600 mt-1 block">
                  {report.missingSkills?.length || 0} missing competencies
                </span>
              </div>

              <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl text-center">
                <p className="text-xs text-emerald-700 font-semibold uppercase">Placement Status</p>
                <p className="text-xl font-bold text-emerald-800 mt-2">
                  {report.matchPercentage >= 80
                    ? "High Readiness"
                    : report.matchPercentage >= 50
                    ? "Moderate Readiness"
                    : "Needs Improvement"}
                </p>
                <span className="text-[11px] text-emerald-600 mt-1 block">
                  {report.matchPercentage >= 80 ? "Eligible for interview" : "Roadmap recommended"}
                </span>
              </div>
            </div>

            {/* Matched Skills */}
            <div>
              <p className="font-bold text-xs uppercase text-emerald-700 mb-2 flex items-center gap-1.5">
                <span>✓ Matched Skills ({report.matchedSkills?.length || 0})</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {report.matchedSkills && report.matchedSkills.length > 0 ? (
                  report.matchedSkills.map((s) => (
                    <span
                      key={s}
                      className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5"
                    >
                      <span className="text-emerald-500">✓</span> {s}
                    </span>
                  ))
                ) : (
                  <p className="text-xs text-gray-400 italic">No matching skills found between your profile and this role.</p>
                )}
              </div>
            </div>

            {/* Missing Skills */}
            <div>
              <p className="font-bold text-xs uppercase text-rose-700 mb-2 flex items-center gap-1.5">
                <span>✕ Missing Skills ({report.missingSkills?.length || 0})</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {report.missingSkills && report.missingSkills.length > 0 ? (
                  report.missingSkills.map((s) => (
                    <span
                      key={s}
                      className="bg-rose-50 text-rose-700 border border-rose-200 px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5"
                    >
                      <span className="text-rose-500">+</span> {s}
                    </span>
                  ))
                ) : (
                  <p className="text-xs text-emerald-600 font-semibold">
                    Outstanding! You possess all the required skills for this job.
                  </p>
                )}
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="pt-4 border-t flex flex-col sm:flex-row justify-between items-center gap-3">
              <span className="text-xs text-gray-500">
                This skill gap analysis is saved and feeds directly into your Learning Roadmap.
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => navigate("/student/roadmap")}
                  className="bg-primary-600 hover:bg-primary-700 text-white px-5 py-2.5 rounded-lg text-xs font-bold transition shadow-sm flex items-center gap-1.5"
                >
                  <span>View Learning Roadmap →</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default SkillGap;
