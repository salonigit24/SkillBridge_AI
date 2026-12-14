import { useEffect, useState } from "react";
import api from "../../services/api";

const StatCard = ({ label, value, subtext, icon, color = "blue" }) => {
  const colorMap = {
    blue: "bg-blue-50 text-blue-700 border-blue-200",
    emerald: "bg-emerald-50 text-emerald-700 border-emerald-200",
    purple: "bg-purple-50 text-purple-700 border-purple-200",
    amber: "bg-amber-50 text-amber-700 border-amber-200",
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow transition">
      <div className="flex items-center justify-between">
        <p className="text-gray-500 text-xs font-medium uppercase tracking-wider">{label}</p>
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm border ${colorMap[color] || colorMap.blue}`}>
          {icon}
        </div>
      </div>
      <p className="text-2xl font-extrabold text-gray-900 mt-2">{value}</p>
      {subtext && <p className="text-xs text-gray-400 mt-1">{subtext}</p>}
    </div>
  );
};

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState("overview"); // overview | students | drives | companies
  const [report, setReport] = useState(null);
  const [students, setStudents] = useState([]);
  const [drives, setDrives] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ text: "", type: "" });

  // Filter students
  const [studentSearch, setStudentSearch] = useState("");
  const [placedFilter, setPlacedFilter] = useState("all");

  // Drive Modal State
  const [showDriveModal, setShowDriveModal] = useState(false);
  const [driveForm, setDriveForm] = useState({
    companyName: "",
    jobTitle: "",
    packageLPA: "",
    driveDate: "",
    venue: "Campus Aud. / Online",
    minCgpa: "6.5",
    minReadinessScore: "50",
    eligibleBranchesInput: "CSE, IT, ECE",
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [repRes, stuRes, driRes, compRes] = await Promise.allSettled([
        api.get("/placement-officer/reports"),
        api.get("/placement-officer/students"),
        api.get("/placement-drives"),
        api.get("/placement-officer/companies"),
      ]);

      if (repRes.status === "fulfilled") setReport(repRes.data);
      if (stuRes.status === "fulfilled") setStudents(stuRes.data || []);
      if (driRes.status === "fulfilled") setDrives(driRes.data || []);
      if (compRes.status === "fulfilled") setCompanies(compRes.data || []);
    } catch (err) {
      console.error("Error loading placement data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleExportCSV = async () => {
    try {
      const res = await api.get("/placement-officer/export/csv", { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `SkillBridge_Placement_Report_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      setMessage({ text: "Placement report CSV exported successfully!", type: "success" });
    } catch (err) {
      console.error(err);
      setMessage({ text: "Failed to export CSV report.", type: "error" });
    }
  };

  const handleVerifyCompany = async (companyId) => {
    try {
      await api.put(`/placement-officer/companies/${companyId}/verify`);
      setMessage({ text: "Company verified successfully!", type: "success" });
      setCompanies((prev) =>
        prev.map((c) => (c._id === companyId ? { ...c, isVerified: true } : c))
      );
    } catch (err) {
      setMessage({ text: err.response?.data?.message || "Verification failed.", type: "error" });
    }
  };

  const handleTogglePlaced = async (studentId) => {
    try {
      const res = await api.put(`/placement-officer/students/${studentId}/placed`);
      setStudents((prev) =>
        prev.map((s) => (s._id === studentId ? { ...s, isPlaced: res.data.isPlaced } : s))
      );
      setMessage({ text: "Student placement status updated.", type: "success" });
      // Refresh report summary
      const repRes = await api.get("/placement-officer/reports");
      setReport(repRes.data);
    } catch (err) {
      setMessage({ text: err.response?.data?.message || "Failed to update status.", type: "error" });
    }
  };

  const handleCreateDriveSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        companyName: driveForm.companyName,
        jobTitle: driveForm.jobTitle,
        packageLPA: Number(driveForm.packageLPA) || 0,
        driveDate: driveForm.driveDate,
        venue: driveForm.venue,
        minCgpa: Number(driveForm.minCgpa) || 0,
        minReadinessScore: Number(driveForm.minReadinessScore) || 0,
        eligibleBranches: driveForm.eligibleBranchesInput
          .split(",")
          .map((b) => b.trim())
          .filter(Boolean),
      };

      const res = await api.post("/placement-drives", payload);
      setDrives((prev) => [...prev, res.data]);
      setShowDriveModal(false);
      setMessage({
        text: `Campus drive announced for ${res.data.companyName}! Notifications sent to all students.`,
        type: "success",
      });
      setDriveForm({
        companyName: "",
        jobTitle: "",
        packageLPA: "",
        driveDate: "",
        venue: "Campus Aud. / Online",
        minCgpa: "6.5",
        minReadinessScore: "50",
        eligibleBranchesInput: "CSE, IT, ECE",
      });
    } catch (err) {
      setMessage({ text: err.response?.data?.message || "Failed to announce drive.", type: "error" });
    }
  };

  const handleDeleteDrive = async (driveId) => {
    if (!window.confirm("Are you sure you want to cancel this placement drive?")) return;
    try {
      await api.delete(`/placement-drives/${driveId}`);
      setDrives((prev) => prev.filter((d) => d._id !== driveId));
      setMessage({ text: "Drive removed.", type: "success" });
    } catch (err) {
      setMessage({ text: err.response?.data?.message || "Failed to delete drive.", type: "error" });
    }
  };

  const filteredStudents = students.filter((s) => {
    const matchesSearch =
      !studentSearch ||
      s.user?.name?.toLowerCase().includes(studentSearch.toLowerCase()) ||
      s.user?.email?.toLowerCase().includes(studentSearch.toLowerCase()) ||
      s.branch?.toLowerCase().includes(studentSearch.toLowerCase());

    const matchesPlaced =
      placedFilter === "all"
        ? true
        : placedFilter === "placed"
        ? s.isPlaced
        : !s.isPlaced;

    return matchesSearch && matchesPlaced;
  });

  return (
    <div className="bg-gray-50 min-h-[calc(100vh-64px)] p-6 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-6 border-b border-gray-200 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Placement Officer Headquarters</h1>
            <p className="text-sm text-gray-500 mt-1">
              Campus analytics, company verification, student readiness monitoring, and drive orchestration.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleExportCSV}
              className="bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 text-xs font-semibold px-4 py-2.5 rounded-lg shadow-sm flex items-center gap-2"
            >
              <span>📥 Export CSV Report</span>
            </button>
            <button
              onClick={() => setShowDriveModal(true)}
              className="bg-primary-600 hover:bg-primary-700 text-white text-xs font-semibold px-4 py-2.5 rounded-lg shadow-sm flex items-center gap-2"
            >
              <span>+ Announce Campus Drive</span>
            </button>
          </div>
        </div>

        {/* Message Alert */}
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

        {/* Summary Metric Cards */}
        {report && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            <StatCard label="Total Students" value={report.totalStudents} icon="🎓" color="blue" />
            <StatCard label="Placed" value={report.placedStudents} icon="💼" color="emerald" />
            <StatCard label="Placement %" value={`${report.placementPercentage}%`} icon="📈" color="purple" />
            <StatCard label="Applications" value={report.totalApplications} icon="📝" color="blue" />
            <StatCard label="Offers Selected" value={report.selected} icon="🎉" color="emerald" />
            <StatCard label="Avg. Readiness" value={`${report.averageReadinessScore}%`} icon="⚡" color="amber" />
          </div>
        )}

        {/* Tabs Bar */}
        <div className="flex items-center gap-2 border-b border-gray-200">
          <button
            onClick={() => setActiveTab("overview")}
            className={`pb-3 px-4 text-sm font-medium border-b-2 transition ${
              activeTab === "overview"
                ? "border-primary-600 text-primary-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            Student Directory ({students.length})
          </button>
          <button
            onClick={() => setActiveTab("drives")}
            className={`pb-3 px-4 text-sm font-medium border-b-2 transition flex items-center gap-2 ${
              activeTab === "drives"
                ? "border-primary-600 text-primary-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            Placement Drives
            {drives.length > 0 && (
              <span className="bg-primary-100 text-primary-700 text-xs px-2 py-0.5 rounded-full font-semibold">
                {drives.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab("companies")}
            className={`pb-3 px-4 text-sm font-medium border-b-2 transition flex items-center gap-2 ${
              activeTab === "companies"
                ? "border-primary-600 text-primary-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            Partner Companies
            {companies.filter((c) => !c.isVerified).length > 0 && (
              <span className="bg-amber-100 text-amber-800 text-xs px-2 py-0.5 rounded-full font-semibold">
                {companies.filter((c) => !c.isVerified).length} pending
              </span>
            )}
          </button>
        </div>

        {/* TAB 1: STUDENT DIRECTORY & TRACKER */}
        {activeTab === "overview" && (
          <div className="space-y-4">
            {/* Search & Filters */}
            <div className="bg-white border rounded-xl p-4 shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between">
              <input
                type="text"
                placeholder="Search students by name, email, branch..."
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                className="w-full sm:w-80 border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500"
              />

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <span className="text-xs text-gray-500 whitespace-nowrap">Filter Status:</span>
                <select
                  value={placedFilter}
                  onChange={(e) => setPlacedFilter(e.target.value)}
                  className="border rounded-lg px-3 py-1.5 text-sm"
                >
                  <option value="all">All Students</option>
                  <option value="placed">Placed Only</option>
                  <option value="seeking">Seeking Placement</option>
                </select>
              </div>
            </div>

            {/* Students Table */}
            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-gray-600 text-xs uppercase tracking-wider border-b">
                    <tr>
                      <th className="px-6 py-3.5">Student</th>
                      <th className="px-6 py-3.5">Branch & Batch</th>
                      <th className="px-6 py-3.5">CGPA</th>
                      <th className="px-6 py-3.5">Readiness Score</th>
                      <th className="px-6 py-3.5">Verified Skills</th>
                      <th className="px-6 py-3.5">Placement Status</th>
                      <th className="px-6 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredStudents.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-6 py-8 text-center text-gray-400 text-xs">
                          No students matching your search criteria.
                        </td>
                      </tr>
                    ) : (
                      filteredStudents.map((s) => (
                        <tr key={s._id} className="hover:bg-gray-50 transition">
                          <td className="px-6 py-4">
                            <p className="font-bold text-gray-900">{s.user?.name || "Student"}</p>
                            <p className="text-xs text-gray-500">{s.user?.email}</p>
                          </td>
                          <td className="px-6 py-4 text-xs text-gray-600">
                            <p className="font-semibold">{s.branch || "General"}</p>
                            <p className="text-gray-400">Class of {s.graduationYear || "2026"}</p>
                          </td>
                          <td className="px-6 py-4 text-xs font-semibold text-gray-800">
                            {s.cgpa || "—"}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <div className="w-16 bg-gray-200 rounded-full h-2">
                                <div
                                  className={`h-2 rounded-full ${
                                    (s.placementReadinessScore || 0) >= 70
                                      ? "bg-emerald-500"
                                      : (s.placementReadinessScore || 0) >= 40
                                      ? "bg-amber-500"
                                      : "bg-rose-500"
                                  }`}
                                  style={{ width: `${Math.min(100, s.placementReadinessScore || 0)}%` }}
                                ></div>
                              </div>
                              <span className="text-xs font-bold text-gray-700">
                                {s.placementReadinessScore || 0}%
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="bg-purple-50 text-purple-700 border border-purple-200 text-xs px-2.5 py-0.5 rounded-full font-semibold">
                              {s.verifiedSkills?.length || 0} verified
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span
                              className={`inline-block px-2.5 py-1 rounded-full text-xs font-bold ${
                                s.isPlaced
                                  ? "bg-emerald-100 text-emerald-800"
                                  : "bg-gray-100 text-gray-600"
                              }`}
                            >
                              {s.isPlaced ? "✓ Placed" : "Seeking Placement"}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <button
                              onClick={() => handleTogglePlaced(s._id)}
                              className={`text-xs px-3 py-1.5 rounded-lg font-semibold border transition ${
                                s.isPlaced
                                  ? "border-gray-300 text-gray-600 hover:bg-gray-100"
                                  : "border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                              }`}
                            >
                              {s.isPlaced ? "Mark as Seeking" : "Mark as Placed"}
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PLACEMENT DRIVES */}
        {activeTab === "drives" && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-bold text-gray-900">Upcoming & Active Placement Drives</h3>
              <button
                onClick={() => setShowDriveModal(true)}
                className="bg-primary-600 text-white px-3 py-1.5 text-xs font-semibold rounded-lg hover:bg-primary-700"
              >
                + New Drive
              </button>
            </div>

            {drives.length === 0 ? (
              <div className="bg-white border rounded-xl p-12 text-center text-gray-400 text-sm">
                No active placement drives announced. Click &quot;+ New Drive&quot; to broadcast one.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {drives.map((d) => (
                  <div key={d._id} className="bg-white border rounded-xl p-5 shadow-sm space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-gray-900 text-base">{d.companyName}</h4>
                        <p className="text-xs text-gray-500">{d.jobTitle}</p>
                      </div>
                      <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs px-2.5 py-0.5 rounded-full font-bold">
                        {d.packageLPA} LPA
                      </span>
                    </div>

                    <div className="space-y-1 text-xs text-gray-600 border-t pt-2">
                      <p>
                        📅 <strong>Date:</strong> {new Date(d.driveDate).toLocaleDateString()}
                      </p>
                      <p>
                        📍 <strong>Venue / Mode:</strong> {d.venue || "Campus Auditorium"}
                      </p>
                      <p>
                        🎯 <strong>Cutoff:</strong> Min CGPA: {d.minCgpa || "N/A"} • Min Readiness:{" "}
                        {d.minReadinessScore || 0}%
                      </p>
                      <p>
                        🏢 <strong>Eligible Branches:</strong>{" "}
                        {d.eligibleBranches?.join(", ") || "All Branches"}
                      </p>
                    </div>

                    <div className="border-t pt-2 flex justify-end">
                      <button
                        onClick={() => handleDeleteDrive(d._id)}
                        className="text-xs text-rose-600 hover:text-rose-800 font-semibold"
                      >
                        Cancel / Remove Drive
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: PARTNER COMPANIES VERIFICATION */}
        {activeTab === "companies" && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-gray-900">Registered Partner Companies</h3>

            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-gray-600 text-xs uppercase tracking-wider border-b">
                  <tr>
                    <th className="px-6 py-3.5">Company Name</th>
                    <th className="px-6 py-3.5">Industry</th>
                    <th className="px-6 py-3.5">Website</th>
                    <th className="px-6 py-3.5">Verification Status</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {companies.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-8 text-center text-gray-400 text-xs">
                        No registered companies found.
                      </td>
                    </tr>
                  ) : (
                    companies.map((c) => (
                      <tr key={c._id} className="hover:bg-gray-50 transition">
                        <td className="px-6 py-4 font-bold text-gray-900">{c.name}</td>
                        <td className="px-6 py-4 text-xs text-gray-600">{c.industry || "Technology"}</td>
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
                              c.isVerified
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {c.isVerified ? "✓ Verified Partner" : "Pending Verification"}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          {!c.isVerified && (
                            <button
                              onClick={() => handleVerifyCompany(c._id)}
                              className="bg-primary-600 hover:bg-primary-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow-sm"
                            >
                              Verify Company
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Modal: Announce Drive */}
        {showDriveModal && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl">
              <div className="flex items-center justify-between pb-3 border-b">
                <h3 className="font-bold text-base text-gray-900">Announce New Campus Drive</h3>
                <button
                  onClick={() => setShowDriveModal(false)}
                  className="text-gray-400 hover:text-gray-600 font-bold"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleCreateDriveSubmit} className="space-y-3 mt-4 text-sm">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Company Name</label>
                  <input
                    required
                    value={driveForm.companyName}
                    onChange={(e) => setDriveForm({ ...driveForm, companyName: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                    placeholder="e.g. Google, Microsoft, Infosys"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Job Role / Title</label>
                  <input
                    required
                    value={driveForm.jobTitle}
                    onChange={(e) => setDriveForm({ ...driveForm, jobTitle: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                    placeholder="e.g. Graduate Software Engineer"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">Package (LPA)</label>
                    <input
                      type="number"
                      required
                      value={driveForm.packageLPA}
                      onChange={(e) => setDriveForm({ ...driveForm, packageLPA: e.target.value })}
                      className="w-full border rounded-lg px-3 py-2 text-sm"
                      placeholder="e.g. 12"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">Drive Date</label>
                    <input
                      type="date"
                      required
                      value={driveForm.driveDate}
                      onChange={(e) => setDriveForm({ ...driveForm, driveDate: e.target.value })}
                      className="w-full border rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">Min. CGPA</label>
                    <input
                      value={driveForm.minCgpa}
                      onChange={(e) => setDriveForm({ ...driveForm, minCgpa: e.target.value })}
                      className="w-full border rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">Min. Readiness (%)</label>
                    <input
                      type="number"
                      value={driveForm.minReadinessScore}
                      onChange={(e) =>
                        setDriveForm({ ...driveForm, minReadinessScore: e.target.value })
                      }
                      className="w-full border rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Venue / Mode</label>
                  <input
                    value={driveForm.venue}
                    onChange={(e) => setDriveForm({ ...driveForm, venue: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Eligible Branches (comma separated)</label>
                  <input
                    value={driveForm.eligibleBranchesInput}
                    onChange={(e) =>
                      setDriveForm({ ...driveForm, eligibleBranchesInput: e.target.value })
                    }
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-3 border-t">
                  <button
                    type="button"
                    onClick={() => setShowDriveModal(false)}
                    className="px-4 py-2 border rounded-lg text-xs font-semibold text-gray-600 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-primary-600 text-white rounded-lg text-xs font-bold hover:bg-primary-700 shadow-sm"
                  >
                    Announce Drive & Notify Students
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

export default Dashboard;
