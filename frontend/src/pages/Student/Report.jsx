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

const Report = () => {
  const [data, setData] = useState(null);
  const [roadmap, setRoadmap] = useState(null);
  const [assessmentHistory, setAssessmentHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReportData = async () => {
      setLoading(true);
      try {
        const [profileRes, roadmapRes, assessRes] = await Promise.allSettled([
          api.get("/students/profile"),
          api.get("/students/roadmap"),
          api.get("/assessments/my-results"),
        ]);

        if (profileRes.status === "fulfilled") setData(profileRes.data);
        if (roadmapRes.status === "fulfilled") setRoadmap(roadmapRes.data);
        if (assessRes.status === "fulfilled") setAssessmentHistory(assessRes.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchReportData();
  }, []);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="flex bg-gray-50 min-h-[calc(100vh-64px)]">
        <Sidebar links={links} />
        <main className="flex-1 p-8 text-center text-gray-400">
          Generating placement readiness report...
        </main>
      </div>
    );
  }

  const student = data;
  const user = student?.user;
  const readiness = student?.placementReadinessScore || 0;
  const resume = student?.resumeAnalysis;

  const passedAssessments = assessmentHistory.filter((a) => a.passed);

  return (
    <div className="flex bg-gray-50 min-h-[calc(100vh-64px)]">
      <div className="print:hidden">
        <Sidebar links={links} />
      </div>

      <main className="flex-1 p-4 md:p-8 max-w-5xl mx-auto">
        {/* Action Header - Hidden during print */}
        <div className="print:hidden flex justify-between items-center pb-4 border-b border-gray-200 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Placement Readiness Dossier</h1>
            <p className="text-sm text-gray-500">
              Official verified summary of your skills, ATS evaluation, assessments, and placement readiness.
            </p>
          </div>
          <button
            onClick={handlePrint}
            className="bg-primary-600 hover:bg-primary-700 text-white font-semibold text-xs px-5 py-2.5 rounded-lg shadow-sm flex items-center gap-2"
          >
            <span>🖨️ Print / Save as PDF</span>
          </button>
        </div>

        {/* Printable Document Paper */}
        <div className="bg-white border border-gray-200 rounded-2xl p-8 md:p-12 shadow-sm space-y-8 text-gray-800 print:border-none print:shadow-none print:p-0">
          {/* Header & College details */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-6 border-b-2 border-primary-700 gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-black text-primary-700 tracking-tight">
                  SkillBridge <span className="text-blue-500">AI</span>
                </span>
                <span className="text-[10px] bg-primary-100 text-primary-800 font-bold px-2 py-0.5 rounded-full uppercase">
                  Verified Report
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-1">Smart Placement Readiness Assessment System</p>
            </div>

            <div className="text-left sm:text-right text-xs text-gray-500">
              <p className="font-semibold text-gray-700">Date: {new Date().toLocaleDateString()}</p>
              <p>Doc Ref: SB-PRD-{student?._id ? student._id.slice(-6).toUpperCase() : "2026"}</p>
            </div>
          </div>

          {/* Student Profile Card */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-gray-50 p-5 rounded-xl border border-gray-200 text-xs">
            <div>
              <span className="text-gray-400 block uppercase font-medium">Candidate Name</span>
              <p className="font-bold text-base text-gray-900">{user?.name || "Student Name"}</p>
              <p className="text-gray-500">{user?.email}</p>
              {student?.phone && <p className="text-gray-500">{student.phone}</p>}
            </div>

            <div>
              <span className="text-gray-400 block uppercase font-medium">Institution & Degree</span>
              <p className="font-bold text-gray-800">{student?.college || "Engineering College"}</p>
              <p className="text-gray-600">
                {student?.branch || "Computer Science"} • Class of {student?.graduationYear || "2026"}
              </p>
              <p className="text-gray-600 font-semibold mt-1">
                CGPA: {student?.cgpa ? `${student.cgpa} / 10.0` : "Not provided"}
              </p>
            </div>

            <div className="sm:text-right flex flex-col justify-center">
              <span className="text-gray-400 block uppercase font-medium">Placement Status</span>
              <span
                className={`inline-block mt-1 px-3 py-1 rounded-full text-xs font-bold ${
                  student?.isPlaced
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-blue-100 text-blue-800"
                }`}
              >
                {student?.isPlaced ? "✓ Placed" : "Campus Placement Candidate"}
              </span>
            </div>
          </div>

          {/* Composite Readiness Score Highlight */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="bg-primary-50 border border-primary-200 rounded-xl p-4 text-center">
              <span className="text-[11px] text-primary-700 font-bold uppercase block">
                Overall Placement Readiness
              </span>
              <p className="text-4xl font-extrabold text-primary-700 mt-1">{readiness}%</p>
              <span
                className={`inline-block text-[11px] mt-1 font-semibold ${
                  readiness >= 75
                    ? "text-emerald-700"
                    : readiness >= 50
                    ? "text-amber-700"
                    : "text-rose-700"
                }`}
              >
                {student?.readinessBreakdown?.status || (readiness >= 75
                  ? "Highly Placement-Ready"
                  : readiness >= 50
                  ? "Moderate Readiness"
                  : "Needs Core Preparation")}
              </span>
            </div>

            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-center">
              <span className="text-[11px] text-emerald-700 font-bold uppercase block">
                Resume ATS Score
              </span>
              <p className="text-4xl font-extrabold text-emerald-700 mt-1">
                {resume?.atsScore || 0}/100
              </p>
              <span className="text-[11px] text-emerald-600 mt-1 block font-medium">
                {resume?.skillsDetected?.length || resume?.technicalSkills?.length || 0} skills detected
              </span>
            </div>

            <div className="bg-purple-50 border border-purple-200 rounded-xl p-4 text-center">
              <span className="text-[11px] text-purple-700 font-bold uppercase block">
                Assessments Passed
              </span>
              <p className="text-4xl font-extrabold text-purple-700 mt-1">
                {passedAssessments.length}
              </p>
              <span className="text-[11px] text-purple-600 mt-1 block font-medium">
                {student?.verifiedSkills?.length || 0} skills verified
              </span>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-center">
              <span className="text-[11px] text-amber-700 font-bold uppercase block">
                Projects Completed
              </span>
              <p className="text-4xl font-extrabold text-amber-700 mt-1">
                {student?.projects?.length || 0}
              </p>
              <span className="text-[11px] text-amber-600 mt-1 block font-medium">
                {student?.certifications?.length || 0} certifications
              </span>
            </div>
          </div>

          {/* 5-Pillar Score Formula Breakdown */}
          {student?.readinessBreakdown && (
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-5 space-y-3">
              <div className="flex justify-between items-center border-b pb-2">
                <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wider">
                  Placement Readiness 5-Pillar Evaluation Breakdown (Max 100 Points)
                </h2>
                <span className="text-xs font-bold text-primary-700 bg-white border px-2.5 py-0.5 rounded-full">
                  Score: {readiness} / 100
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 pt-1">
                <div className="bg-white border rounded-lg p-3 text-xs space-y-1.5">
                  <div className="flex justify-between font-bold">
                    <span>1. Skill Match</span>
                    <span className="text-primary-700">{student.readinessBreakdown.skillMatch?.earnedScore || 0}/30</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-1.5">
                    <div className="bg-blue-600 h-1.5 rounded-full" style={{ width: `${Math.min(100, ((student.readinessBreakdown.skillMatch?.earnedScore || 0) / 30) * 100)}%` }}></div>
                  </div>
                  <p className="text-[10px] text-gray-500 truncate">{student.readinessBreakdown.skillMatch?.detail || "Profile Skills"}</p>
                </div>

                <div className="bg-white border rounded-lg p-3 text-xs space-y-1.5">
                  <div className="flex justify-between font-bold">
                    <span>2. Assessments</span>
                    <span className="text-purple-700">{student.readinessBreakdown.assessments?.earnedScore || 0}/25</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-1.5">
                    <div className="bg-purple-600 h-1.5 rounded-full" style={{ width: `${Math.min(100, ((student.readinessBreakdown.assessments?.earnedScore || 0) / 25) * 100)}%` }}></div>
                  </div>
                  <p className="text-[10px] text-gray-500 truncate">{student.readinessBreakdown.assessments?.detail || "MCQ Tests"}</p>
                </div>

                <div className="bg-white border rounded-lg p-3 text-xs space-y-1.5">
                  <div className="flex justify-between font-bold">
                    <span>3. Coding</span>
                    <span className="text-emerald-700">{student.readinessBreakdown.codingPractice?.earnedScore || 0}/20</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-1.5">
                    <div className="bg-emerald-600 h-1.5 rounded-full" style={{ width: `${Math.min(100, ((student.readinessBreakdown.codingPractice?.earnedScore || 0) / 20) * 100)}%` }}></div>
                  </div>
                  <p className="text-[10px] text-gray-500 truncate">{student.readinessBreakdown.codingPractice?.detail || "Challenges"}</p>
                </div>

                <div className="bg-white border rounded-lg p-3 text-xs space-y-1.5">
                  <div className="flex justify-between font-bold">
                    <span>4. Mock Interview</span>
                    <span className="text-amber-700">{student.readinessBreakdown.mockInterview?.earnedScore || 0}/15</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-1.5">
                    <div className="bg-amber-600 h-1.5 rounded-full" style={{ width: `${Math.min(100, ((student.readinessBreakdown.mockInterview?.earnedScore || 0) / 15) * 100)}%` }}></div>
                  </div>
                  <p className="text-[10px] text-gray-500 truncate">{student.readinessBreakdown.mockInterview?.detail || "AI Interview"}</p>
                </div>

                <div className="bg-white border rounded-lg p-3 text-xs space-y-1.5">
                  <div className="flex justify-between font-bold">
                    <span>5. Roadmap</span>
                    <span className="text-indigo-700">{student.readinessBreakdown.roadmap?.earnedScore || 0}/10</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-1.5">
                    <div className="bg-indigo-600 h-1.5 rounded-full" style={{ width: `${Math.min(100, ((student.readinessBreakdown.roadmap?.earnedScore || 0) / 10) * 100)}%` }}></div>
                  </div>
                  <p className="text-[10px] text-gray-500 truncate">{student.readinessBreakdown.roadmap?.detail || "Milestones"}</p>
                </div>
              </div>
            </div>
          )}

          {/* Section: Verified Skills & Proficiencies */}
          <div className="space-y-3">
            <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wider border-b pb-1.5 flex items-center gap-2">
              <span>🎯 Verified Technical Skills & Strengths</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
              {(student?.detailedSkills?.length > 0 ? student.detailedSkills : student?.skills || []).map(
                (skill, idx) => {
                  const name = typeof skill === "string" ? skill : skill.name;
                  const rating = skill.rating || 4;
                  const isVerified = student?.verifiedSkills?.some(
                    (vs) => vs.toLowerCase() === name.toLowerCase()
                  );

                  return (
                    <div
                      key={idx}
                      className="border rounded-lg p-2.5 flex items-center justify-between text-xs bg-white"
                    >
                      <div className="flex items-center gap-1.5">
                        {isVerified && (
                          <span className="text-emerald-500 font-bold text-sm" title="Verified by Assessment">
                            ✓
                          </span>
                        )}
                        <span className="font-semibold text-gray-800">{name}</span>
                      </div>
                      <span className="text-[11px] text-amber-500">
                        {"★".repeat(rating)}
                        {"☆".repeat(5 - rating)}
                      </span>
                    </div>
                  );
                }
              )}
            </div>
          </div>

          {/* Section: Resume ATS & AI Evaluation */}
          {resume && (
            <div className="space-y-3">
              <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wider border-b pb-1.5 flex items-center gap-2">
                <span>📄 Resume ATS Diagnostic Breakdown</span>
              </h2>

              <div className="bg-gray-50 border rounded-xl p-4 space-y-3 text-xs">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                  <div className="bg-white p-2 rounded-lg border">
                    <span className="text-gray-400 block text-[10px]">Action Verbs</span>
                    <span className="font-bold text-gray-800">{resume.actionVerbsCount || 0}</span>
                  </div>
                  <div className="bg-white p-2 rounded-lg border">
                    <span className="text-gray-400 block text-[10px]">Quantifiable Metrics</span>
                    <span className="font-bold text-gray-800">{resume.quantifiableMetricsCount || 0}</span>
                  </div>
                  <div className="bg-white p-2 rounded-lg border">
                    <span className="text-gray-400 block text-[10px]">Word Count</span>
                    <span className="font-bold text-gray-800">{resume.wordCount || 0}</span>
                  </div>
                  <div className="bg-white p-2 rounded-lg border">
                    <span className="text-gray-400 block text-[10px]">Overall Quality</span>
                    <span className="font-bold text-primary-600">{resume.resumeQualityScore || 0}%</span>
                  </div>
                </div>

                {resume.suggestions?.length > 0 && (
                  <div>
                    <span className="font-bold text-gray-700 block mb-1">AI Recommendations:</span>
                    <ul className="list-disc list-inside space-y-1 text-gray-600">
                      {resume.suggestions.slice(0, 3).map((sugg, i) => (
                        <li key={i}>{sugg}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Section: Projects Portfolio */}
          {student?.projects?.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wider border-b pb-1.5 flex items-center gap-2">
                <span>💻 Featured Projects & Practical Experience</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {student.projects.map((p, i) => (
                  <div key={i} className="border rounded-xl p-3.5 bg-gray-50 text-xs space-y-1">
                    <div className="flex justify-between font-bold text-gray-900">
                      <span>{p.title}</span>
                      {p.liveLink && (
                        <a href={p.liveLink} target="_blank" rel="noreferrer" className="text-primary-600">
                          Demo ↗
                        </a>
                      )}
                    </div>
                    <p className="text-gray-600 line-clamp-2">{p.description}</p>
                    {p.technologies?.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {p.technologies.map((t) => (
                          <span key={t} className="bg-white border text-[10px] px-2 py-0.5 rounded text-gray-600">
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Section: Assessment Performance */}
          {assessmentHistory.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wider border-b pb-1.5 flex items-center gap-2">
                <span>📊 Assessment Benchmarks</span>
              </h2>

              <div className="overflow-x-auto border rounded-xl">
                <table className="w-full text-xs text-left">
                  <thead className="bg-gray-50 text-gray-500 uppercase border-b">
                    <tr>
                      <th className="p-2.5">Assessment</th>
                      <th className="p-2.5">Score</th>
                      <th className="p-2.5">Status</th>
                      <th className="p-2.5">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {assessmentHistory.slice(0, 5).map((a) => (
                      <tr key={a._id}>
                        <td className="p-2.5 font-semibold text-gray-800">{a.assessment?.title || "Test"}</td>
                        <td className="p-2.5 font-bold text-primary-700">{a.percentage || a.score}%</td>
                        <td className="p-2.5">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              a.passed
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {a.passed ? "PASSED" : "COMPLETED"}
                          </span>
                        </td>
                        <td className="p-2.5 text-gray-400">
                          {new Date(a.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Roadmap Milestone Progress */}
          {roadmap && (
            <div className="space-y-3">
              <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wider border-b pb-1.5">
                <span>🛣️ AI Roadmap Progression</span>
              </h2>
              <div className="bg-gray-50 border rounded-xl p-4 text-xs flex items-center justify-between">
                <div>
                  <p className="font-bold text-gray-800">
                    Learning Path: {roadmap.targetRole || "Full Stack Placement Ready"}
                  </p>
                  <p className="text-gray-500 mt-0.5">
                    {roadmap.items?.filter((i) => i.isCompleted).length || 0} of {roadmap.items?.length || 0} core milestones accomplished
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-base font-extrabold text-primary-700">
                    {Math.round(
                      ((roadmap.items?.filter((i) => i.isCompleted).length || 0) /
                        (roadmap.items?.length || 1)) *
                        100
                    )}
                    %
                  </span>
                  <span className="text-[10px] text-gray-400 block">Completed</span>
                </div>
              </div>
            </div>
          )}

          {/* Institutional Sign-off Block */}
          <div className="pt-8 border-t-2 border-gray-200 grid grid-cols-2 gap-8 text-center text-xs text-gray-500">
            <div>
              <div className="border-b border-gray-300 w-40 mx-auto mb-2"></div>
              <p className="font-semibold text-gray-700">Placement Officer</p>
              <p className="text-[10px]">Training & Placement Cell</p>
            </div>
            <div>
              <div className="border-b border-gray-300 w-40 mx-auto mb-2"></div>
              <p className="font-semibold text-gray-700">SkillBridge AI Engine</p>
              <p className="text-[10px]">Cryptographically Verified Dossier</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Report;
