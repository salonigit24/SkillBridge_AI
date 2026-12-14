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

const Jobs = () => {
  const [activeTab, setActiveTab] = useState("explore"); // explore | recommended | applications | saved
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [savedJobIds, setSavedJobIds] = useState([]);
  const [studentProfile, setStudentProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState(null);
  const [message, setMessage] = useState({ text: "", type: "" });
  const [applyingJobId, setApplyingJobId] = useState(null);

  // Filter state
  const [search, setSearch] = useState("");
  const [jobType, setJobType] = useState("All");
  const [remoteOnly, setRemoteOnly] = useState(false);
  const [locationFilter, setLocationFilter] = useState("");
  const [selectedSkill, setSelectedSkill] = useState("");

  const fetchData = async () => {
    setLoading(true);
    try {
      const [jobsRes, appsRes, profileRes] = await Promise.allSettled([
        api.get("/jobs"),
        api.get("/applications/my"),
        api.get("/students/profile"),
      ]);

      if (jobsRes.status === "fulfilled") setJobs(jobsRes.data || []);
      if (appsRes.status === "fulfilled") setApplications(appsRes.data || []);
      if (profileRes.status === "fulfilled" && profileRes.data) {
        setStudentProfile(profileRes.data);
        const savedIds = (profileRes.data.savedJobs || []).map((j) => (j._id ? j._id : j));
        setSavedJobIds(savedIds);
      }
    } catch (err) {
      console.error("Error loading jobs data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleApply = async (jobId) => {
    setMessage({ text: "", type: "" });
    setApplyingJobId(jobId);
    try {
      const res = await api.post(`/applications/${jobId}`);
      setMessage({
        text: "Application submitted successfully.",
        type: "success",
      });
      // Refresh applications list
      const appsRes = await api.get("/applications/my");
      setApplications(appsRes.data || []);
    } catch (err) {
      setMessage({
        text: err.response?.data?.message || "Failed to submit application.",
        type: "error",
      });
    } finally {
      setApplyingJobId(null);
    }
  };

  const handleToggleSave = async (jobId) => {
    try {
      const res = await api.post(`/jobs/${jobId}/save`);
      const updated = (res.data.savedJobs || []).map((j) => (j._id ? j._id : j));
      setSavedJobIds(updated);
    } catch (err) {
      console.error("Failed to toggle save job:", err);
    }
  };

  const getApplicationForJob = (jobId) => {
    return applications.find((app) => (app.job?._id || app.job) === jobId);
  };

  const isJobSaved = (jobId) => savedJobIds.includes(jobId);

  const studentSkills = studentProfile?.skills || [];
  const readinessScore = studentProfile?.placementReadinessScore || 0;

  // Simple rule-based match calculation: matchPercentage = (matched / totalRequired) * 100
  const getJobMatch = (job) => {
    const req = job.requiredSkills || [];
    if (req.length === 0) return { percentage: 100, matchedCount: 0, totalCount: 0 };
    const matched = req.filter((r) =>
      studentSkills.some((s) => s.toLowerCase().trim() === r.toLowerCase().trim())
    );
    return {
      percentage: Math.round((matched.length / req.length) * 100),
      matchedCount: matched.length,
      totalCount: req.length,
    };
  };

  // Filter explore jobs
  const filteredJobs = jobs.filter((job) => {
    const matchesSearch =
      !search ||
      job.title?.toLowerCase().includes(search.toLowerCase()) ||
      job.company?.name?.toLowerCase().includes(search.toLowerCase()) ||
      job.requiredSkills?.some((s) => s.toLowerCase().includes(search.toLowerCase()));

    const matchesType = jobType === "All" || job.jobType?.toLowerCase() === jobType.toLowerCase();
    const matchesRemote = !remoteOnly || job.isRemote;
    const matchesLoc =
      !locationFilter || job.location?.toLowerCase().includes(locationFilter.toLowerCase());
    const matchesSkill =
      !selectedSkill ||
      job.requiredSkills?.some((s) => s.toLowerCase().includes(selectedSkill.toLowerCase()));

    return matchesSearch && matchesType && matchesRemote && matchesLoc && matchesSkill;
  });

  // Recommended Jobs: sorted by matching percentage descending
  const recommendedJobs = [...jobs].sort(
    (a, b) => getJobMatch(b).percentage - getJobMatch(a).percentage
  );

  const savedJobsList = jobs.filter((job) => isJobSaved(job._id));

  const renderJobCard = (job) => {
    const app = getApplicationForJob(job._id);
    const isSaved = isJobSaved(job._id);
    const match = getJobMatch(job);

    return (
      <div
        key={job._id}
        className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md transition duration-150"
      >
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-1.5 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-bold text-gray-900 hover:text-primary-600 transition">
                {job.title}
              </h2>
              <span
                className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
                  job.jobType?.toLowerCase() === "internship"
                    ? "bg-purple-50 text-purple-700 border border-purple-200"
                    : "bg-blue-50 text-blue-700 border border-blue-200"
                }`}
              >
                {job.jobType}
              </span>
              {job.isRemote && (
                <span className="text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full font-medium">
                  Remote
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-y-1 gap-x-3 text-xs text-gray-500">
              <span className="font-semibold text-gray-700 flex items-center gap-1">
                {job.company?.name || "Verified Partner"}
                {job.company?.isVerified && (
                  <span className="text-blue-500" title="Verified Campus Recruiter">
                    ✓
                  </span>
                )}
              </span>
              <span>•</span>
              <span>📍 {job.location || "Multiple Locations"}</span>
              <span>•</span>
              <span>
                💰{" "}
                {job.salary?.min
                  ? `₹${(job.salary.min / 100000).toFixed(1)} - ₹${(job.salary.max / 100000).toFixed(1)} LPA`
                  : job.stipend
                  ? `₹${job.stipend}/month`
                  : "Competitive"}
              </span>
              {job.deadline && (
                <>
                  <span>•</span>
                  <span className="text-amber-700 font-medium">
                    ⏳ Apply by {new Date(job.deadline).toLocaleDateString()}
                  </span>
                </>
              )}
            </div>

            <p className="text-sm text-gray-600 line-clamp-2 pt-1">{job.description}</p>

            {/* Skill Badges with match indicator */}
            <div className="flex flex-wrap gap-1.5 pt-2">
              {job.requiredSkills?.map((skill) => {
                const studentHasSkill = studentSkills.some(
                  (s) => s.toLowerCase().trim() === skill.toLowerCase().trim()
                );
                return (
                  <span
                    key={skill}
                    className={`text-xs px-2.5 py-1 rounded-md font-medium flex items-center gap-1 ${
                      studentHasSkill
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-gray-100 text-gray-600 border border-gray-200"
                    }`}
                  >
                    {studentHasSkill && <span className="text-[10px]">✓</span>}
                    {skill}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Action Column */}
          <div className="flex flex-row md:flex-col items-end justify-between md:justify-center gap-2 min-w-[170px] shrink-0 border-t md:border-t-0 pt-3 md:pt-0">
            {/* Skill Match Percentage Badge */}
            <div className="text-right text-xs">
              <span className="text-gray-400 block text-[10px] uppercase font-bold">Skill Match</span>
              <span
                className={`font-extrabold text-sm ${
                  match.percentage >= 70
                    ? "text-emerald-600"
                    : match.percentage >= 40
                    ? "text-amber-600"
                    : "text-gray-500"
                }`}
              >
                {match.percentage}% ({match.matchedCount}/{match.totalCount})
              </span>
            </div>

            <div className="flex items-center gap-2">
              {/* Bookmark Button */}
              <button
                onClick={() => handleToggleSave(job._id)}
                title={isSaved ? "Remove from saved" : "Save for later"}
                className={`p-2 rounded-lg border text-sm transition ${
                  isSaved
                    ? "bg-amber-50 border-amber-300 text-amber-600"
                    : "border-gray-300 text-gray-400 hover:text-gray-600 hover:bg-gray-50"
                }`}
              >
                {isSaved ? "★" : "☆"}
              </button>

              {/* Details Button */}
              <button
                onClick={() => setSelectedJob(job)}
                className="px-3 py-2 border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg text-xs font-semibold"
              >
                Details
              </button>

              {/* Apply Button or Status */}
              {app ? (
                <span
                  className={`px-3 py-2 rounded-lg text-xs font-bold capitalize ${
                    app.status?.toLowerCase() === "selected"
                      ? "bg-emerald-100 text-emerald-800"
                      : app.status?.toLowerCase() === "interview scheduled" || app.status?.toLowerCase() === "interview-scheduled"
                      ? "bg-amber-100 text-amber-800"
                      : app.status?.toLowerCase() === "shortlisted"
                      ? "bg-blue-100 text-blue-800"
                      : app.status?.toLowerCase() === "rejected"
                      ? "bg-rose-100 text-rose-800"
                      : "bg-gray-100 text-gray-700"
                  }`}
                >
                  {app.status}
                </span>
              ) : (
                <button
                  disabled={applyingJobId === job._id}
                  onClick={() => handleApply(job._id)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold shadow-sm transition bg-primary-600 hover:bg-primary-700 text-white"
                >
                  {applyingJobId === job._id ? "Applying..." : "Apply"}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex bg-gray-50 min-h-[calc(100vh-64px)]">
      <Sidebar links={links} />

      <main className="flex-1 p-6 md:p-8 max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-gray-200 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Placement & Internship Opportunities</h1>
            <p className="text-sm text-gray-500 mt-1">
              Explore verified campus drives, full-time openings, and internships matched to your skills.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="bg-white border border-gray-200 rounded-lg px-3 py-1.5 shadow-sm text-right">
              <span className="text-xs text-gray-500 block">Your Readiness</span>
              <span className={`text-base font-bold ${readinessScore >= 70 ? "text-emerald-600" : readinessScore >= 40 ? "text-amber-600" : "text-rose-600"}`}>
                {readinessScore}%
              </span>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg px-3 py-1.5 shadow-sm text-right">
              <span className="text-xs text-gray-500 block">Applications</span>
              <span className="text-base font-bold text-primary-600">{applications.length}</span>
            </div>
          </div>
        </div>

        {/* Alerts */}
        {message.text && (
          <div
            className={`p-4 rounded-xl text-sm flex items-center justify-between shadow-sm ${
              message.type === "success"
                ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                : "bg-rose-50 text-rose-800 border border-rose-200"
            }`}
          >
            <span>{message.text}</span>
            <button
              onClick={() => setMessage({ text: "", type: "" })}
              className="text-gray-400 hover:text-gray-600 ml-4 font-bold"
            >
              ✕
            </button>
          </div>
        )}

        {/* Tab Selector */}
        <div className="flex items-center gap-2 border-b border-gray-200">
          <button
            onClick={() => setActiveTab("explore")}
            className={`pb-3 px-4 text-sm font-medium border-b-2 transition ${
              activeTab === "explore"
                ? "border-primary-600 text-primary-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            All Opportunities ({jobs.length})
          </button>
          <button
            onClick={() => setActiveTab("recommended")}
            className={`pb-3 px-4 text-sm font-medium border-b-2 transition flex items-center gap-2 ${
              activeTab === "recommended"
                ? "border-primary-600 text-primary-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            Recommended Jobs
            <span className="bg-primary-100 text-primary-700 text-xs px-2 py-0.5 rounded-full font-semibold">
              Top Matches
            </span>
          </button>
          <button
            onClick={() => setActiveTab("applications")}
            className={`pb-3 px-4 text-sm font-medium border-b-2 transition flex items-center gap-2 ${
              activeTab === "applications"
                ? "border-primary-600 text-primary-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            My Applications
            {applications.length > 0 && (
              <span className="bg-primary-100 text-primary-700 text-xs px-2 py-0.5 rounded-full font-semibold">
                {applications.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab("saved")}
            className={`pb-3 px-4 text-sm font-medium border-b-2 transition flex items-center gap-2 ${
              activeTab === "saved"
                ? "border-primary-600 text-primary-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            Saved Jobs
            {savedJobsList.length > 0 && (
              <span className="bg-gray-100 text-gray-700 text-xs px-2 py-0.5 rounded-full font-semibold">
                {savedJobsList.length}
              </span>
            )}
          </button>
        </div>

        {/* TAB 1: ALL OPPORTUNITIES */}
        {activeTab === "explore" && (
          <div className="space-y-6">
            {/* Filters */}
            <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <input
                  type="text"
                  placeholder="Search by role, skill, company..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                />

                <select
                  value={jobType}
                  onChange={(e) => setJobType(e.target.value)}
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="All">All Job Types</option>
                  <option value="Full-time">Full-time</option>
                  <option value="Internship">Internship</option>
                </select>

                <input
                  type="text"
                  placeholder="Filter by location..."
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                />

                <div className="flex items-center justify-between px-2">
                  <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-700">
                    <input
                      type="checkbox"
                      checked={remoteOnly}
                      onChange={(e) => setRemoteOnly(e.target.checked)}
                      className="rounded text-primary-600 focus:ring-primary-500 h-4 w-4"
                    />
                    Remote Only
                  </label>
                  {(search || jobType !== "All" || locationFilter || remoteOnly) && (
                    <button
                      onClick={() => {
                        setSearch("");
                        setJobType("All");
                        setLocationFilter("");
                        setRemoteOnly(false);
                      }}
                      className="text-xs text-primary-600 hover:underline"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Jobs List */}
            {loading ? (
              <div className="text-center py-12 text-gray-400">Loading opportunities...</div>
            ) : filteredJobs.length === 0 ? (
              <div className="bg-white border rounded-xl p-12 text-center text-gray-500 text-sm">
                No matching opportunities found.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {filteredJobs.map((job) => renderJobCard(job))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: RECOMMENDED JOBS */}
        {activeTab === "recommended" && (
          <div className="space-y-4">
            <div className="bg-primary-50 border border-primary-200 rounded-xl p-4 text-xs text-primary-900 flex justify-between items-center">
              <span>
                Jobs are ranked based on your profile skills ({studentSkills.join(", ") || "No skills added yet"}).
              </span>
              <span className="font-bold">Sorted by Match %</span>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {recommendedJobs.map((job) => renderJobCard(job))}
            </div>
          </div>
        )}

        {/* TAB 3: MY APPLICATIONS */}
        {activeTab === "applications" && (
          <div className="space-y-4">
            {applications.length === 0 ? (
              <div className="bg-white border rounded-xl p-12 text-center space-y-2">
                <p className="font-semibold text-gray-800 text-sm">No applications submitted yet.</p>
                <p className="text-xs text-gray-500">Apply to jobs from the All Opportunities tab to track your status.</p>
              </div>
            ) : (
              <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-gray-50 text-gray-600 uppercase border-b">
                      <tr>
                        <th className="px-5 py-3">Job Title & Company</th>
                        <th className="px-5 py-3">Type & Location</th>
                        <th className="px-5 py-3">Applied Date</th>
                        <th className="px-5 py-3">Status</th>
                        <th className="px-5 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {applications.map((app) => (
                        <tr key={app._id} className="hover:bg-gray-50 transition">
                          <td className="px-5 py-4">
                            <p className="font-bold text-gray-900 text-sm">{app.job?.title || "Job Role"}</p>
                            <p className="text-xs text-gray-500">{app.job?.company?.name || "Verified Company"}</p>
                          </td>
                          <td className="px-5 py-4 text-gray-600">
                            <p className="font-medium">{app.job?.jobType || "Full-time"}</p>
                            <p className="text-gray-400">{app.job?.location || "Remote"}</p>
                          </td>
                          <td className="px-5 py-4 text-gray-500">
                            {new Date(app.createdAt).toLocaleDateString()}
                          </td>
                          <td className="px-5 py-4">
                            <span
                              className={`inline-block px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                                app.status?.toLowerCase() === "selected"
                                  ? "bg-emerald-100 text-emerald-800"
                                  : app.status?.toLowerCase() === "interview scheduled" || app.status?.toLowerCase() === "interview-scheduled"
                                  ? "bg-amber-100 text-amber-800"
                                  : app.status?.toLowerCase() === "shortlisted"
                                  ? "bg-blue-100 text-blue-800"
                                  : app.status?.toLowerCase() === "rejected"
                                  ? "bg-rose-100 text-rose-800"
                                  : "bg-gray-100 text-gray-700"
                              }`}
                            >
                              {app.status}
                            </span>
                            {app.interview?.scheduledAt && (
                              <p className="text-[11px] text-amber-700 mt-1">
                                📅 {new Date(app.interview.scheduledAt).toLocaleString()} ({app.interview.mode})
                              </p>
                            )}
                          </td>
                          <td className="px-5 py-4 text-right">
                            {app.job && (
                              <button
                                onClick={() => setSelectedJob(app.job)}
                                className="text-xs font-semibold text-primary-600 hover:text-primary-800 hover:underline"
                              >
                                View Details
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: SAVED JOBS */}
        {activeTab === "saved" && (
          <div className="space-y-4">
            {savedJobsList.length === 0 ? (
              <div className="bg-white border rounded-xl p-12 text-center text-gray-500 text-sm">
                No saved jobs yet. Click the star icon on any job card to bookmark it.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {savedJobsList.map((job) => renderJobCard(job))}
              </div>
            )}
          </div>
        )}

        {/* Job Details Modal */}
        {selectedJob && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto space-y-4">
              <div className="flex justify-between items-start border-b pb-3">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">{selectedJob.title}</h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {selectedJob.company?.name} • {selectedJob.location} • {selectedJob.jobType}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedJob(null)}
                  className="text-gray-400 hover:text-gray-600 text-xl font-bold p-1"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-3 text-sm text-gray-700">
                <div className="bg-gray-50 p-3 rounded-xl border grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <span className="text-gray-400 block">Job Type</span>
                    <span className="font-bold text-gray-800">{selectedJob.jobType}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block">Compensation</span>
                    <span className="font-bold text-gray-800">
                      {selectedJob.salary?.min
                        ? `₹${(selectedJob.salary.min / 100000).toFixed(1)} LPA+`
                        : selectedJob.stipend
                        ? `₹${selectedJob.stipend}/mo`
                        : "Competitive"}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-400 block">Location Mode</span>
                    <span className="font-bold text-gray-800">
                      {selectedJob.isRemote ? "Remote" : selectedJob.location || "On-site"}
                    </span>
                  </div>
                </div>

                <div>
                  <h4 className="font-bold text-xs uppercase text-gray-700 mb-1">Description</h4>
                  <p className="text-xs text-gray-600 leading-relaxed whitespace-pre-line">
                    {selectedJob.description}
                  </p>
                </div>

                <div>
                  <h4 className="font-bold text-xs uppercase text-gray-700 mb-1.5">Required Skills</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedJob.requiredSkills?.map((s) => (
                      <span
                        key={s}
                        className="bg-primary-50 text-primary-700 border border-primary-200 text-xs px-2.5 py-0.5 rounded-md font-medium"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t flex justify-end gap-2">
                <button
                  onClick={() => setSelectedJob(null)}
                  className="px-4 py-2 border rounded-lg text-xs font-semibold text-gray-600 hover:bg-gray-50"
                >
                  Close
                </button>
                {!getApplicationForJob(selectedJob._id) ? (
                  <button
                    onClick={() => {
                      handleApply(selectedJob._id);
                      setSelectedJob(null);
                    }}
                    className="px-5 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-xs font-bold shadow-sm"
                  >
                    Apply Now
                  </button>
                ) : (
                  <span className="px-4 py-2 bg-gray-100 text-gray-500 rounded-lg text-xs font-bold">
                    Already Applied
                  </span>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Jobs;
