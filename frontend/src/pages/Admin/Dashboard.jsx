import { useEffect, useState } from "react";
import api from "../../services/api";

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState("users"); // users | jobs | skills | companies
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ text: "", type: "" });

  // User filters
  const [userSearch, setUserSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  // New Skill Modal
  const [showSkillModal, setShowSkillModal] = useState(false);
  const [skillForm, setSkillForm] = useState({
    name: "",
    category: "Frontend",
    demandLevel: "High",
    description: "",
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, compRes, jobsRes, skillsRes] = await Promise.allSettled([
        api.get("/admin/stats"),
        api.get("/admin/users"),
        api.get("/admin/companies"),
        api.get("/admin/jobs"),
        api.get("/admin/skills"),
      ]);

      if (statsRes.status === "fulfilled") setStats(statsRes.data);
      if (usersRes.status === "fulfilled") setUsers(usersRes.data || []);
      if (compRes.status === "fulfilled") setCompanies(compRes.data || []);
      if (jobsRes.status === "fulfilled") setJobs(jobsRes.data || []);
      if (skillsRes.status === "fulfilled") setSkills(skillsRes.data || []);
    } catch (err) {
      console.error("Admin data load error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const toggleUserStatus = async (id, isActive) => {
    try {
      const res = await api.put(`/admin/users/${id}/status`, { isActive: !isActive });
      setUsers((prev) => prev.map((u) => (u._id === id ? res.data : u)));
      setMessage({
        text: `User account has been ${!isActive ? "activated" : "deactivated"}.`,
        type: "success",
      });
    } catch (err) {
      setMessage({ text: err.response?.data?.message || "Failed to update user status.", type: "error" });
    }
  };

  const handleRoleChange = async (id, role) => {
    try {
      const res = await api.put(`/admin/users/${id}/role`, { role });
      setUsers((prev) => prev.map((u) => (u._id === id ? res.data : u)));
      setMessage({ text: `User role successfully updated to "${role}".`, type: "success" });
    } catch (err) {
      setMessage({ text: err.response?.data?.message || "Failed to update user role.", type: "error" });
    }
  };

  const handleDeleteUser = async (id, name) => {
    if (!window.confirm(`Are you sure you want to permanently delete user "${name}"?`)) return;
    try {
      await api.delete(`/admin/users/${id}`);
      setUsers((prev) => prev.filter((u) => u._id !== id));
      setMessage({ text: "User removed successfully.", type: "success" });
    } catch (err) {
      setMessage({ text: err.response?.data?.message || "Failed to delete user.", type: "error" });
    }
  };

  const toggleJobStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === "open" ? "closed" : "open";
    try {
      const res = await api.put(`/admin/jobs/${id}/status`, { status: newStatus });
      setJobs((prev) => prev.map((j) => (j._id === id ? res.data : j)));
      setMessage({ text: `Job posting is now ${newStatus}.`, type: "success" });
    } catch (err) {
      setMessage({ text: err.response?.data?.message || "Failed to update job status.", type: "error" });
    }
  };

  const handleCreateSkillSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post("/admin/skills", skillForm);
      setSkills((prev) => [...prev, res.data]);
      setShowSkillModal(false);
      setSkillForm({ name: "", category: "Frontend", demandLevel: "High", description: "" });
      setMessage({ text: `Skill "${res.data.name}" added to platform catalog.`, type: "success" });
    } catch (err) {
      setMessage({ text: err.response?.data?.message || "Failed to add skill.", type: "error" });
    }
  };

  const handleDeleteSkill = async (id) => {
    if (!window.confirm("Remove this skill from platform catalog?")) return;
    try {
      await api.delete(`/admin/skills/${id}`);
      setSkills((prev) => prev.filter((s) => s._id !== id));
      setMessage({ text: "Skill removed from catalog.", type: "success" });
    } catch (err) {
      setMessage({ text: err.response?.data?.message || "Failed to remove skill.", type: "error" });
    }
  };

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      !userSearch ||
      u.name?.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email?.toLowerCase().includes(userSearch.toLowerCase());
    const matchesRole = roleFilter === "all" || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="bg-gray-50 min-h-[calc(100vh-64px)] p-6 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-6 border-b border-gray-200 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">System Administration Console</h1>
            <p className="text-sm text-gray-500 mt-1">
              Platform-wide user management, role assignments, system-wide listings, and skill taxonomies.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowSkillModal(true)}
              className="bg-primary-600 hover:bg-primary-700 text-white text-xs font-semibold px-4 py-2.5 rounded-lg shadow-sm"
            >
              + Add Skill to Catalog
            </button>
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
              className="text-gray-400 hover:text-gray-600 font-bold"
            >
              ✕
            </button>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="bg-white border rounded-xl p-4 shadow-sm">
            <span className="text-xs text-gray-400 font-medium uppercase">Total Users</span>
            <p className="text-2xl font-extrabold text-gray-900 mt-1">{users.length}</p>
          </div>
          <div className="bg-white border rounded-xl p-4 shadow-sm">
            <span className="text-xs text-gray-400 font-medium uppercase">Students</span>
            <p className="text-2xl font-extrabold text-blue-600 mt-1">
              {stats?.totalStudents || users.filter((u) => u.role === "student").length}
            </p>
          </div>
          <div className="bg-white border rounded-xl p-4 shadow-sm">
            <span className="text-xs text-gray-400 font-medium uppercase">Recruiters</span>
            <p className="text-2xl font-extrabold text-purple-600 mt-1">
              {stats?.totalRecruiters || users.filter((u) => u.role === "recruiter").length}
            </p>
          </div>
          <div className="bg-white border rounded-xl p-4 shadow-sm">
            <span className="text-xs text-gray-400 font-medium uppercase">Partner Co.</span>
            <p className="text-2xl font-extrabold text-emerald-600 mt-1">{companies.length}</p>
          </div>
          <div className="bg-white border rounded-xl p-4 shadow-sm">
            <span className="text-xs text-gray-400 font-medium uppercase">Total Jobs</span>
            <p className="text-2xl font-extrabold text-amber-600 mt-1">{jobs.length}</p>
          </div>
          <div className="bg-white border rounded-xl p-4 shadow-sm">
            <span className="text-xs text-gray-400 font-medium uppercase">Skills Catalog</span>
            <p className="text-2xl font-extrabold text-teal-600 mt-1">{skills.length}</p>
          </div>
        </div>

        {/* Tabs Bar */}
        <div className="flex items-center gap-2 border-b border-gray-200">
          <button
            onClick={() => setActiveTab("users")}
            className={`pb-3 px-4 text-sm font-medium border-b-2 transition ${
              activeTab === "users"
                ? "border-primary-600 text-primary-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            User Management ({users.length})
          </button>
          <button
            onClick={() => setActiveTab("jobs")}
            className={`pb-3 px-4 text-sm font-medium border-b-2 transition ${
              activeTab === "jobs"
                ? "border-primary-600 text-primary-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            All Jobs ({jobs.length})
          </button>
          <button
            onClick={() => setActiveTab("skills")}
            className={`pb-3 px-4 text-sm font-medium border-b-2 transition ${
              activeTab === "skills"
                ? "border-primary-600 text-primary-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            Skills Catalog ({skills.length})
          </button>
          <button
            onClick={() => setActiveTab("companies")}
            className={`pb-3 px-4 text-sm font-medium border-b-2 transition ${
              activeTab === "companies"
                ? "border-primary-600 text-primary-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            Companies ({companies.length})
          </button>
        </div>

        {/* TAB 1: USER MANAGEMENT */}
        {activeTab === "users" && (
          <div className="space-y-4">
            {/* Filters */}
            <div className="bg-white border rounded-xl p-4 shadow-sm flex flex-col sm:flex-row justify-between gap-3">
              <input
                type="text"
                placeholder="Search user by name or email..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="w-full sm:w-80 border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500"
              />

              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-500">Filter Role:</span>
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="border rounded-lg px-3 py-1.5 text-sm"
                >
                  <option value="all">All Roles</option>
                  <option value="student">Student</option>
                  <option value="recruiter">Recruiter</option>
                  <option value="placementOfficer">Placement Officer</option>
                  <option value="admin">Administrator</option>
                </select>
              </div>
            </div>

            {/* Users Table */}
            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-gray-600 text-xs uppercase tracking-wider border-b">
                    <tr>
                      <th className="px-6 py-3.5">User</th>
                      <th className="px-6 py-3.5">Assigned Role</th>
                      <th className="px-6 py-3.5">Status</th>
                      <th className="px-6 py-3.5">Joined Date</th>
                      <th className="px-6 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredUsers.map((u) => (
                      <tr key={u._id} className="hover:bg-gray-50 transition">
                        <td className="px-6 py-4">
                          <p className="font-bold text-gray-900">{u.name}</p>
                          <p className="text-xs text-gray-500">{u.email}</p>
                        </td>

                        <td className="px-6 py-4">
                          <select
                            value={u.role}
                            onChange={(e) => handleRoleChange(u._id, e.target.value)}
                            className="text-xs border rounded-lg px-2.5 py-1 font-semibold text-gray-700 bg-gray-50 focus:ring-2 focus:ring-primary-500"
                          >
                            <option value="student">Student</option>
                            <option value="recruiter">Recruiter</option>
                            <option value="placementOfficer">Placement Officer</option>
                            <option value="admin">Admin</option>
                          </select>
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`inline-block px-2.5 py-1 rounded-full text-xs font-bold ${
                              u.isActive
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-rose-100 text-rose-800"
                            }`}
                          >
                            {u.isActive ? "Active" : "Deactivated"}
                          </span>
                        </td>

                        <td className="px-6 py-4 text-xs text-gray-500">
                          {new Date(u.createdAt).toLocaleDateString()}
                        </td>

                        <td className="px-6 py-4 text-right space-x-2">
                          <button
                            onClick={() => toggleUserStatus(u._id, u.isActive)}
                            className={`text-xs font-semibold px-2.5 py-1 rounded-lg border transition ${
                              u.isActive
                                ? "border-amber-300 text-amber-700 hover:bg-amber-50"
                                : "border-emerald-300 text-emerald-700 hover:bg-emerald-50"
                            }`}
                          >
                            {u.isActive ? "Deactivate" : "Activate"}
                          </button>
                          <button
                            onClick={() => handleDeleteUser(u._id, u.name)}
                            className="text-xs font-semibold px-2.5 py-1 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: JOBS OVERVIEW */}
        {activeTab === "jobs" && (
          <div className="space-y-4">
            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-gray-600 text-xs uppercase tracking-wider border-b">
                  <tr>
                    <th className="px-6 py-3.5">Title & Company</th>
                    <th className="px-6 py-3.5">Type & Location</th>
                    <th className="px-6 py-3.5">Min Readiness</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {jobs.map((job) => (
                    <tr key={job._id} className="hover:bg-gray-50 transition">
                      <td className="px-6 py-4">
                        <p className="font-bold text-gray-900">{job.title}</p>
                        <p className="text-xs text-gray-500">{job.company?.name || "Company"}</p>
                      </td>
                      <td className="px-6 py-4 text-xs text-gray-600">
                        <p>{job.jobType}</p>
                        <p className="text-gray-400">{job.location || "Remote"}</p>
                      </td>
                      <td className="px-6 py-4 text-xs font-semibold text-primary-600">
                        {job.minReadinessScore || 0}% Req.
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-xs font-bold uppercase ${
                            job.status === "open"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {job.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => toggleJobStatus(job._id, job.status)}
                          className="text-xs font-semibold text-primary-600 hover:text-primary-800 hover:underline"
                        >
                          {job.status === "open" ? "Close Job" : "Re-open Job"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: SKILLS CATALOG */}
        {activeTab === "skills" && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-base font-bold text-gray-900">Standardized Skill Taxonomies</h3>
                <p className="text-xs text-gray-500">
                  Standardized technical and soft skills used by the AI engine for gap analysis and ATS parsing.
                </p>
              </div>
              <button
                onClick={() => setShowSkillModal(true)}
                className="bg-primary-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-primary-700"
              >
                + Add Skill
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {skills.map((s) => (
                <div key={s._id} className="bg-white border rounded-xl p-4 shadow-sm flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start">
                      <h4 className="font-bold text-gray-900 text-sm">{s.name}</h4>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                          s.demandLevel === "High"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-blue-100 text-blue-800"
                        }`}
                      >
                        {s.demandLevel} Demand
                      </span>
                    </div>
                    <span className="text-xs text-primary-700 font-medium block mt-1">
                      {s.category}
                    </span>
                    {s.description && (
                      <p className="text-xs text-gray-500 mt-2 line-clamp-2">{s.description}</p>
                    )}
                  </div>

                  <div className="pt-3 mt-2 border-t flex justify-end">
                    <button
                      onClick={() => handleDeleteSkill(s._id)}
                      className="text-[11px] text-rose-600 hover:text-rose-800 font-semibold"
                    >
                      Remove Skill
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: COMPANIES */}
        {activeTab === "companies" && (
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-600 text-xs uppercase tracking-wider border-b">
                <tr>
                  <th className="px-6 py-3.5">Company Name</th>
                  <th className="px-6 py-3.5">Industry</th>
                  <th className="px-6 py-3.5">Website</th>
                  <th className="px-6 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {companies.map((c) => (
                  <tr key={c._id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4 font-bold text-gray-900">{c.name}</td>
                    <td className="px-6 py-4 text-xs text-gray-600">{c.industry || "General"}</td>
                    <td className="px-6 py-4 text-xs text-primary-600">
                      {c.website ? (
                        <a href={c.website} target="_blank" rel="noreferrer" className="hover:underline">
                          {c.website} ↗
                        </a>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-full text-xs font-bold ${
                          c.isVerified ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {c.isVerified ? "✓ Verified Partner" : "Pending Verification"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Modal: Add Skill */}
        {showSkillModal && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
              <div className="flex items-center justify-between pb-3 border-b">
                <h3 className="font-bold text-base text-gray-900">Add Skill to Catalog</h3>
                <button
                  onClick={() => setShowSkillModal(false)}
                  className="text-gray-400 hover:text-gray-600 font-bold"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleCreateSkillSubmit} className="space-y-3 mt-4 text-sm">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Skill Name</label>
                  <input
                    required
                    value={skillForm.name}
                    onChange={(e) => setSkillForm({ ...skillForm, name: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                    placeholder="e.g. Kubernetes, React, Python, Machine Learning"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Category</label>
                  <select
                    value={skillForm.category}
                    onChange={(e) => setSkillForm({ ...skillForm, category: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                  >
                    <option value="Frontend">Frontend</option>
                    <option value="Backend">Backend</option>
                    <option value="Fullstack">Fullstack</option>
                    <option value="Database">Database</option>
                    <option value="AI/ML & Data Science">AI/ML & Data Science</option>
                    <option value="DevOps & Cloud">DevOps & Cloud</option>
                    <option value="Core CS & Algorithms">Core CS & Algorithms</option>
                    <option value="Mobile Development">Mobile Development</option>
                    <option value="Testing & Security">Testing & Security</option>
                    <option value="Soft Skills">Soft Skills</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Market Demand</label>
                  <select
                    value={skillForm.demandLevel}
                    onChange={(e) => setSkillForm({ ...skillForm, demandLevel: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                  >
                    <option value="High">High Demand</option>
                    <option value="Medium">Medium Demand</option>
                    <option value="Emerging">Emerging / Niche</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={skillForm.description}
                    onChange={(e) => setSkillForm({ ...skillForm, description: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                    placeholder="Brief description of skill expectations..."
                  />
                </div>

                <div className="flex justify-end gap-3 pt-3 border-t">
                  <button
                    type="button"
                    onClick={() => setShowSkillModal(false)}
                    className="px-4 py-2 border rounded-lg text-xs font-semibold text-gray-600 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-primary-600 text-white rounded-lg text-xs font-bold hover:bg-primary-700 shadow-sm"
                  >
                    Save Skill
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
