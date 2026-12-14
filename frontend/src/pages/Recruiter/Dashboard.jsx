import { useEffect, useState } from "react";
import Sidebar from "../../components/Sidebar";
import api from "../../services/api";

const links = [
  { to: "/recruiter/dashboard", label: "My Job Postings" },
  { to: "/recruiter/post-job", label: "Post a Job" },
];

const Dashboard = () => {
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loadingApps, setLoadingApps] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });

  // Modals state
  const [editingJob, setEditingJob] = useState(null);
  const [candidateProfile, setCandidateProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [interviewApp, setInterviewApp] = useState(null);
  const [interviewForm, setInterviewForm] = useState({
    scheduledAt: "",
    mode: "online",
    notes: "",
  });

  const fetchJobs = async () => {
    try {
      const res = await api.get("/recruiters/jobs");
      setJobs(res.data || []);
      if (res.data?.length > 0 && !selectedJobId) {
        setSelectedJobId(res.data[0]._id);
        viewApplications(res.data[0]._id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const viewApplications = async (jobId) => {
    setSelectedJobId(jobId);
    setLoadingApps(true);
    try {
      const { data } = await api.get(`/recruiters/jobs/${jobId}/applications`);
      setApplications(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingApps(false);
    }
  };

  const updateStatus = async (appId, status) => {
    try {
      await api.put(`/recruiters/applications/${appId}/status`, { status });
      setMessage({ text: `Applicant status updated to "${status}".`, type: "success" });
      viewApplications(selectedJobId);
    } catch (err) {
      setMessage({ text: err.response?.data?.message || "Failed to update status.", type: "error" });
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm("Are you sure you want to delete this job posting?")) return;
    try {
      await api.delete(`/recruiters/jobs/${jobId}`);
      setMessage({ text: "Job posting deleted successfully.", type: "success" });
      setJobs((prev) => prev.filter((j) => j._id !== jobId));
      if (selectedJobId === jobId) {
        setSelectedJobId(null);
        setApplications([]);
      }
    } catch (err) {
      setMessage({ text: err.response?.data?.message || "Failed to delete job.", type: "error" });
    }
  };

  const handleUpdateJobSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        title: editingJob.title,
        description: editingJob.description,
        location: editingJob.location,
        jobType: editingJob.jobType,
        status: editingJob.status,
        minReadinessScore: Number(editingJob.minReadinessScore) || 0,
        requiredSkills: typeof editingJob.requiredSkills === "string"
          ? editingJob.requiredSkills.split(",").map((s) => s.trim()).filter(Boolean)
          : editingJob.requiredSkills,
        salary: {
          min: Number(editingJob.salary?.min) || 0,
          max: Number(editingJob.salary?.max) || 0,
        },
        isRemote: !!editingJob.isRemote,
      };

      const res = await api.put(`/recruiters/jobs/${editingJob._id}`, payload);
      setJobs((prev) => prev.map((j) => (j._id === editingJob._id ? res.data : j)));
      setEditingJob(null);
      setMessage({ text: "Job updated successfully.", type: "success" });
    } catch (err) {
      setMessage({ text: err.response?.data?.message || "Failed to update job.", type: "error" });
    }
  };

  const handleOpenCandidateModal = async (studentId) => {
    setLoadingProfile(true);
    try {
      const res = await api.get(`/recruiters/candidates/${studentId}`);
      setCandidateProfile(res.data);
    } catch (err) {
      console.error(err);
      setMessage({ text: "Failed to load candidate profile.", type: "error" });
    } finally {
      setLoadingProfile(false);
    }
  };

  const handleScheduleInterviewSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/recruiters/applications/${interviewApp._id}/interview`, interviewForm);
      setMessage({
        text: `Interview scheduled for candidate. Notification sent!`,
        type: "success",
      });
      setInterviewApp(null);
      setInterviewForm({ scheduledAt: "", mode: "online", notes: "" });
      viewApplications(selectedJobId);
    } catch (err) {
      setMessage({
        text: err.response?.data?.message || "Failed to schedule interview.",
        type: "error",
      });
    }
  };

  const selectedJob = jobs.find((j) => j._id === selectedJobId);

  return (
    <div className="flex bg-gray-50 min-h-[calc(100vh-64px)]">
      <Sidebar links={links} />

      <main className="flex-1 p-6 md:p-8 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-6 border-b border-gray-200 mb-6 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Recruiter Management Console</h1>
            <p className="text-sm text-gray-500 mt-1">
              Manage your job listings, review student applications, inspect AI match scores, and schedule interviews.
            </p>
          </div>
          <div className="flex gap-3">
            <a
              href="/recruiter/post-job"
              className="bg-primary-600 hover:bg-primary-700 text-white text-xs font-semibold px-4 py-2.5 rounded-lg shadow-sm flex items-center gap-1.5"
            >
              <span>+ Post New Job</span>
            </a>
          </div>
        </div>

        {/* Message Alert */}
        {message.text && (
          <div
            className={`mb-6 p-4 rounded-xl text-sm flex items-center justify-between shadow-sm ${
              message.type === "success"
                ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                : "bg-rose-50 text-rose-800 border border-rose-200"
            }`}
          >
            <span>{message.text}</span>
            <button
              onClick={() => setMessage({ text: "", type: "" })}
              className="text-gray-400 hover:text-gray-600 font-bold"
            >
              ✕
            </button>
          </div>
        )}

        {/* Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Job Postings List */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-gray-900">
                Your Postings ({jobs.length})
              </h2>
            </div>

            {jobs.length === 0 ? (
              <div className="bg-white border rounded-xl p-8 text-center">
                <p className="text-gray-500 text-sm">No jobs posted yet.</p>
                <a
                  href="/recruiter/post-job"
                  className="mt-3 inline-block text-xs font-semibold text-primary-600 hover:underline"
                >
                  Create your first posting →
                </a>
              </div>
            ) : (
              <div className="space-y-3 max-h-[calc(100vh-250px)] overflow-y-auto pr-1">
                {jobs.map((job) => {
                  const isSelected = selectedJobId === job._id;
                  return (
                    <div
                      key={job._id}
                      onClick={() => viewApplications(job._id)}
                      className={`cursor-pointer bg-white border rounded-xl p-4 transition text-left shadow-sm hover:shadow ${
                        isSelected
                          ? "border-primary-500 ring-2 ring-primary-100"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-bold text-gray-900">{job.title}</h3>
                          <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                            <span className="capitalize">{job.jobType}</span>
                            <span>•</span>
                            <span>{job.location || "Remote"}</span>
                            <span>•</span>
                            <span
                              className={`px-1.5 py-0.5 rounded text-[10px] uppercase font-bold ${
                                job.status === "open"
                                  ? "bg-emerald-100 text-emerald-800"
                                  : "bg-gray-100 text-gray-600"
                              }`}
                            >
                              {job.status}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingJob({
                                ...job,
                                requiredSkills: job.requiredSkills?.join(", "),
                              });
                            }}
                            className="p-1.5 text-gray-400 hover:text-primary-600 rounded hover:bg-gray-100"
                            title="Edit Job"
                          >
                            ✎
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteJob(job._id);
                            }}
                            className="p-1.5 text-gray-400 hover:text-rose-600 rounded hover:bg-gray-100"
                            title="Delete Job"
                          >
                            🗑
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1 mt-3">
                        {job.requiredSkills?.slice(0, 4).map((s) => (
                          <span
                            key={s}
                            className="bg-gray-100 text-gray-600 text-[11px] px-2 py-0.5 rounded"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Column: Applications for Selected Job */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-gray-900">
                  Applicants {selectedJob ? `for "${selectedJob.title}"` : ""}
                </h2>
                <p className="text-xs text-gray-500">
                  {applications.length} candidate application(s) received
                </p>
              </div>
            </div>

            {!selectedJobId ? (
              <div className="bg-white border rounded-xl p-12 text-center text-gray-400 text-sm">
                Select a job posting from the left to view applicants.
              </div>
            ) : loadingApps ? (
              <div className="bg-white border rounded-xl p-12 text-center text-gray-400 text-sm">
                Loading applicant list...
              </div>
            ) : applications.length === 0 ? (
              <div className="bg-white border rounded-xl p-12 text-center">
                <div className="w-12 h-12 bg-blue-50 text-primary-600 rounded-full flex items-center justify-center mx-auto mb-2 text-xl">
                  👥
                </div>
                <h3 className="font-semibold text-gray-800 text-sm">No applications yet</h3>
                <p className="text-xs text-gray-500 mt-1">
                  Students meeting the criteria ({selectedJob?.minReadinessScore || 0}% readiness score) will appear here once they apply.
                </p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[calc(100vh-250px)] overflow-y-auto pr-1">
                {applications.map((app) => (
                  <div
                    key={app._id}
                    className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-gray-900 text-base">
                            {app.student?.user?.name || "Student Candidate"}
                          </h3>
                          <span
                            className={`text-xs px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                              app.status === "selected"
                                ? "bg-emerald-100 text-emerald-800"
                                : app.status === "interview-scheduled"
                                ? "bg-amber-100 text-amber-800"
                                : app.status === "shortlisted"
                                ? "bg-blue-100 text-blue-800"
                                : app.status === "rejected"
                                ? "bg-rose-100 text-rose-800"
                                : "bg-gray-100 text-gray-700"
                            }`}
                          >
                            {app.status?.replace("-", " ")}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {app.student?.user?.email} • Applied on{" "}
                          {new Date(app.createdAt).toLocaleDateString()}
                        </p>
                      </div>

                      {/* Skill Match Gauge */}
                      <div className="bg-primary-50 border border-primary-200 rounded-lg px-3 py-1.5 text-right">
                        <span className="text-[10px] text-primary-700 block font-semibold uppercase">
                          AI Skill Match
                        </span>
                        <span className="text-base font-extrabold text-primary-800">
                          {app.skillMatchPercentage || 0}%
                        </span>
                      </div>
                    </div>

                    {/* Interview scheduled info if present */}
                    {app.interview?.scheduledAt && (
                      <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-900">
                        <p className="font-bold flex items-center gap-1.5">
                          <span>📅 Interview Scheduled:</span>
                          <span>
                            {new Date(app.interview.scheduledAt).toLocaleString()} ({app.interview.mode})
                          </span>
                        </p>
                        {app.interview.notes && (
                          <p className="mt-1 text-amber-800 font-normal">
                            Notes: {app.interview.notes}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Action Controls */}
                    <div className="pt-2 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2">
                      <button
                        onClick={() => handleOpenCandidateModal(app.student?._id)}
                        className="text-xs font-semibold text-primary-600 hover:text-primary-800 hover:underline flex items-center gap-1"
                      >
                        🔍 View Full Student Profile & Resume
                      </button>

                      <div className="flex items-center gap-1.5 flex-wrap">
                        <button
                          onClick={() => {
                            setInterviewApp(app);
                            setInterviewForm({
                              scheduledAt: app.interview?.scheduledAt
                                ? new Date(app.interview.scheduledAt).toISOString().slice(0, 16)
                                : "",
                              mode: app.interview?.mode || "online",
                              notes: app.interview?.notes || "",
                            });
                          }}
                          className="text-xs bg-amber-50 text-amber-800 border border-amber-200 px-3 py-1.5 rounded-lg hover:bg-amber-100 font-semibold"
                        >
                          📅 Schedule Interview
                        </button>

                        <button
                          onClick={() => updateStatus(app._id, "shortlisted")}
                          className="text-xs bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1.5 rounded-lg hover:bg-blue-100 font-semibold"
                        >
                          Shortlist
                        </button>
                        <button
                          onClick={() => updateStatus(app._id, "selected")}
                          className="text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1.5 rounded-lg hover:bg-emerald-100 font-semibold"
                        >
                          Select
                        </button>
                        <button
                          onClick={() => updateStatus(app._id, "rejected")}
                          className="text-xs bg-rose-50 text-rose-700 border border-rose-200 px-3 py-1.5 rounded-lg hover:bg-rose-100 font-semibold"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Modal: Edit Job */}
        {editingJob && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-4 border-b">
                <h3 className="font-bold text-lg text-gray-900">Edit Job Posting</h3>
                <button
                  onClick={() => setEditingJob(null)}
                  className="text-gray-400 hover:text-gray-600 font-bold"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleUpdateJobSubmit} className="space-y-4 mt-4 text-sm">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Job Title</label>
                  <input
                    required
                    value={editingJob.title}
                    onChange={(e) => setEditingJob({ ...editingJob, title: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Description</label>
                  <textarea
                    rows={3}
                    value={editingJob.description}
                    onChange={(e) => setEditingJob({ ...editingJob, description: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Required Skills (comma separated)
                  </label>
                  <input
                    value={editingJob.requiredSkills}
                    onChange={(e) => setEditingJob({ ...editingJob, requiredSkills: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">Job Type</label>
                    <select
                      value={editingJob.jobType}
                      onChange={(e) => setEditingJob({ ...editingJob, jobType: e.target.value })}
                      className="w-full border rounded-lg px-3 py-2 text-sm"
                    >
                      <option value="Full-time">Full-time</option>
                      <option value="Internship">Internship</option>
                      <option value="Part-time">Part-time</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">Status</label>
                    <select
                      value={editingJob.status}
                      onChange={(e) => setEditingJob({ ...editingJob, status: e.target.value })}
                      className="w-full border rounded-lg px-3 py-2 text-sm"
                    >
                      <option value="open">Open</option>
                      <option value="closed">Closed</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">Location</label>
                    <input
                      value={editingJob.location}
                      onChange={(e) => setEditingJob({ ...editingJob, location: e.target.value })}
                      className="w-full border rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">
                      Min Readiness Score (%)
                    </label>
                    <input
                      type="number"
                      value={editingJob.minReadinessScore}
                      onChange={(e) =>
                        setEditingJob({ ...editingJob, minReadinessScore: e.target.value })
                      }
                      className="w-full border rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-3 border-t">
                  <button
                    type="button"
                    onClick={() => setEditingJob(null)}
                    className="px-4 py-2 border rounded-lg text-xs font-semibold text-gray-600 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-primary-600 text-white rounded-lg text-xs font-bold hover:bg-primary-700 shadow-sm"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Schedule Interview */}
        {interviewApp && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
              <div className="flex items-center justify-between pb-3 border-b">
                <h3 className="font-bold text-base text-gray-900">
                  Schedule Interview for {interviewApp.student?.user?.name}
                </h3>
                <button
                  onClick={() => setInterviewApp(null)}
                  className="text-gray-400 hover:text-gray-600 font-bold"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleScheduleInterviewSubmit} className="space-y-4 mt-4 text-sm">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Date & Time</label>
                  <input
                    type="datetime-local"
                    required
                    value={interviewForm.scheduledAt}
                    onChange={(e) =>
                      setInterviewForm({ ...interviewForm, scheduledAt: e.target.value })
                    }
                    className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Interview Mode</label>
                  <select
                    value={interviewForm.mode}
                    onChange={(e) =>
                      setInterviewForm({ ...interviewForm, mode: e.target.value })
                    }
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                  >
                    <option value="online">Online (Google Meet / Zoom)</option>
                    <option value="offline">On-Campus / In-Person</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Meeting Link or Instructions</label>
                  <textarea
                    rows={3}
                    placeholder="Enter Google Meet link, room location, or interview round notes..."
                    value={interviewForm.notes}
                    onChange={(e) =>
                      setInterviewForm({ ...interviewForm, notes: e.target.value })
                    }
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-3 border-t">
                  <button
                    type="button"
                    onClick={() => setInterviewApp(null)}
                    className="px-4 py-2 border rounded-lg text-xs font-semibold text-gray-600 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-primary-600 text-white rounded-lg text-xs font-bold hover:bg-primary-700 shadow-sm"
                  >
                    Confirm & Send Invite
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: View Candidate Profile */}
        {candidateProfile && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-3xl w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto space-y-4">
              <div className="flex items-start justify-between pb-4 border-b">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    {candidateProfile.user?.name}
                  </h2>
                  <p className="text-xs text-gray-500">
                    {candidateProfile.user?.email} • {candidateProfile.phone || "No phone provided"}
                  </p>
                  <p className="text-xs text-primary-700 font-medium mt-1">
                    {candidateProfile.college || "Campus Student"} • {candidateProfile.branch} (Class of{" "}
                    {candidateProfile.graduationYear}) • CGPA: {candidateProfile.cgpa || "N/A"}
                  </p>
                </div>
                <button
                  onClick={() => setCandidateProfile(null)}
                  className="text-gray-400 hover:text-gray-600 text-xl font-bold"
                >
                  ✕
                </button>
              </div>

              {/* Scores Overview */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 text-center">
                  <span className="text-[10px] text-blue-700 uppercase font-bold block">
                    Readiness Score
                  </span>
                  <span className="text-2xl font-extrabold text-blue-900">
                    {candidateProfile.placementReadinessScore || 0}%
                  </span>
                </div>
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-center">
                  <span className="text-[10px] text-emerald-700 uppercase font-bold block">
                    Resume ATS Score
                  </span>
                  <span className="text-2xl font-extrabold text-emerald-900">
                    {candidateProfile.resumeAnalysis?.atsScore || 0}/100
                  </span>
                </div>
                <div className="bg-purple-50 border border-purple-200 rounded-xl p-3 text-center">
                  <span className="text-[10px] text-purple-700 uppercase font-bold block">
                    Verified Skills
                  </span>
                  <span className="text-2xl font-extrabold text-purple-900">
                    {candidateProfile.verifiedSkills?.length || 0}
                  </span>
                </div>
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-center">
                  <span className="text-[10px] text-amber-700 uppercase font-bold block">
                    Projects Done
                  </span>
                  <span className="text-2xl font-extrabold text-amber-900">
                    {candidateProfile.projects?.length || 0}
                  </span>
                </div>
              </div>

              {/* Resume Download */}
              {candidateProfile.resumeUrl && (
                <div className="flex items-center justify-between bg-gray-50 border p-3 rounded-xl text-xs">
                  <div>
                    <p className="font-semibold text-gray-800">Uploaded Resume Document</p>
                    <p className="text-gray-500">View or download candidate application resume</p>
                  </div>
                  <a
                    href={`http://localhost:5000/${candidateProfile.resumeUrl}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700"
                  >
                    Open Resume PDF ↗
                  </a>
                </div>
              )}

              {/* Skills */}
              <div>
                <h4 className="font-bold text-gray-800 text-xs uppercase mb-2">
                  Skills & Proficiencies
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {candidateProfile.detailedSkills?.length > 0 ? (
                    candidateProfile.detailedSkills.map((s, i) => (
                      <span
                        key={i}
                        className="bg-gray-100 border text-gray-800 text-xs px-2.5 py-1 rounded-md font-medium"
                      >
                        {s.name} ({s.rating}/5)
                      </span>
                    ))
                  ) : (
                    <p className="text-xs text-gray-400">No detailed skills listed.</p>
                  )}
                </div>
              </div>

              {/* Projects */}
              {candidateProfile.projects?.length > 0 && (
                <div>
                  <h4 className="font-bold text-gray-800 text-xs uppercase mb-2">Projects</h4>
                  <div className="space-y-2">
                    {candidateProfile.projects.map((p, i) => (
                      <div key={i} className="bg-gray-50 border p-3 rounded-lg text-xs">
                        <div className="flex justify-between font-bold text-gray-900">
                          <span>{p.title}</span>
                          {p.liveLink && (
                            <a
                              href={p.liveLink}
                              target="_blank"
                              rel="noreferrer"
                              className="text-primary-600 hover:underline"
                            >
                              Live Demo ↗
                            </a>
                          )}
                        </div>
                        <p className="text-gray-600 mt-1">{p.description}</p>
                        {p.technologies?.length > 0 && (
                          <div className="flex gap-1 mt-1 text-[10px] text-gray-500">
                            Tech: {p.technologies.join(", ")}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Links */}
              <div className="flex flex-wrap gap-4 pt-2 border-t text-xs">
                {candidateProfile.linkedin && (
                  <a
                    href={candidateProfile.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="text-blue-600 hover:underline font-semibold"
                  >
                    LinkedIn Profile ↗
                  </a>
                )}
                {candidateProfile.github && (
                  <a
                    href={candidateProfile.github}
                    target="_blank"
                    rel="noreferrer"
                    className="text-gray-800 hover:underline font-semibold"
                  >
                    GitHub Portfolio ↗
                  </a>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
