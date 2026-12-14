import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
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

const Profile = () => {
  const [searchParams] = useSearchParams();
  const [profile, setProfile] = useState(null);
  const [activeTab, setActiveTab] = useState(searchParams.get("tab") || "personal");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "" });

  useEffect(() => {
    const tabParam = searchParams.get("tab");
    if (tabParam) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  // Personal Info Form State
  const [personalForm, setPersonalForm] = useState({
    name: "",
    phone: "",
    location: "",
    college: "",
    branch: "",
    graduationYear: "",
    cgpa: "",
    linkedin: "",
    github: "",
    portfolio: "",
  });

  // Skills State
  const [skillForm, setSkillForm] = useState({
    name: "",
    category: "Technical",
    experienceLevel: "Intermediate",
    rating: 3,
  });
  const [skillSearch, setSkillSearch] = useState("");
  const [skillCategoryFilter, setSkillCategoryFilter] = useState("All");
  const [editingSkillId, setEditingSkillId] = useState(null);
  const [editSkillForm, setEditSkillForm] = useState({
    name: "",
    category: "Technical",
    experienceLevel: "Intermediate",
    rating: 3,
  });
  const [showEditSkillModal, setShowEditSkillModal] = useState(false);

  // Projects State
  const [projectForm, setProjectForm] = useState({
    title: "",
    description: "",
    techStack: "",
    githubLink: "",
    liveDemo: "",
    duration: "",
    status: "Completed",
  });
  const [editingProjectId, setEditingProjectId] = useState(null);
  const [showProjectModal, setShowProjectModal] = useState(false);

  // Certifications State
  const [certForm, setCertForm] = useState({
    title: "",
    issuer: "",
    year: new Date().getFullYear(),
    credentialId: "",
    credentialUrl: "",
  });
  const [editingCertId, setEditingCertId] = useState(null);
  const [showCertModal, setShowCertModal] = useState(false);

  // Resume State
  const [resumeFile, setResumeFile] = useState(null);
  const [uploadingResume, setUploadingResume] = useState(false);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast({ message: "", type: "" }), 4000);
  };

  const fetchProfile = async () => {
    try {
      const { data } = await api.get("/students/profile");
      setProfile(data);
      setPersonalForm({
        name: data.user?.name || "",
        phone: data.phone || "",
        location: data.location || "",
        college: data.college || "",
        branch: data.branch || "",
        graduationYear: data.graduationYear || "",
        cgpa: data.cgpa || "",
        linkedin: data.linkedin || "",
        github: data.github || "",
        portfolio: data.portfolio || "",
      });
    } catch (err) {
      showToast("Failed to load profile", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  // Save Personal Info
  const handleSavePersonal = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: personalForm.name,
        phone: personalForm.phone,
        location: personalForm.location,
        college: personalForm.college,
        branch: personalForm.branch,
        graduationYear: Number(personalForm.graduationYear) || undefined,
        cgpa: Number(personalForm.cgpa) || 0,
        linkedin: personalForm.linkedin,
        github: personalForm.github,
        portfolio: personalForm.portfolio,
      };
      const { data } = await api.put("/students/profile", payload);
      setProfile(data);
      showToast("Personal information updated successfully!");
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to update profile", "error");
    } finally {
      setSaving(false);
    }
  };

  // Add / Delete Skill
  const handleAddSkill = async (e) => {
    e.preventDefault();
    if (!skillForm.name.trim()) return;
    try {
      const { data } = await api.post("/students/skills", skillForm);
      setProfile((prev) => ({ ...prev, detailedSkills: data, skills: data.map((s) => s.name) }));
      setSkillForm({ name: "", category: "Technical", experienceLevel: "Intermediate", rating: 3 });
      showToast("Skill added successfully!");
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to add skill", "error");
    }
  };

  const handleQuickAdd = async (skillName, category = "Technical") => {
    try {
      const { data } = await api.post("/students/skills", {
        name: skillName,
        category,
        experienceLevel: "Intermediate",
        rating: 3,
      });
      setProfile((prev) => ({ ...prev, detailedSkills: data, skills: data.map((s) => s.name) }));
      showToast(`✓ Added "${skillName}" to your profile!`);
    } catch (err) {
      showToast(err.response?.data?.message || `Failed to add ${skillName}`, "error");
    }
  };

  const handleDeleteSkill = async (id) => {
    try {
      const { data } = await api.delete(`/students/skills/${id}`);
      setProfile((prev) => ({ ...prev, detailedSkills: data, skills: data.map((s) => s.name) }));
      showToast("Skill removed");
    } catch (err) {
      showToast("Failed to delete skill", "error");
    }
  };

  const handleOpenEditSkill = (skill) => {
    setEditingSkillId(skill._id);
    setEditSkillForm({
      name: skill.name,
      category: skill.category || "Technical",
      experienceLevel: skill.experienceLevel || "Intermediate",
      rating: skill.rating || 3,
    });
    setShowEditSkillModal(true);
  };

  const handleUpdateSkill = async (e) => {
    e.preventDefault();
    if (!editSkillForm.name.trim()) return;
    try {
      const { data } = await api.put(`/students/skills/${editingSkillId}`, editSkillForm);
      setProfile((prev) => ({ ...prev, detailedSkills: data, skills: data.map((s) => s.name) }));
      setShowEditSkillModal(false);
      setEditingSkillId(null);
      showToast("Skill updated successfully!");
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to update skill", "error");
    }
  };

  // Projects CRUD
  const handleSaveProject = async (e) => {
    e.preventDefault();
    try {
      if (editingProjectId) {
        const { data } = await api.put(`/students/projects/${editingProjectId}`, projectForm);
        setProfile((prev) => ({ ...prev, projects: data }));
        showToast("Project updated!");
      } else {
        const { data } = await api.post("/students/projects", projectForm);
        setProfile((prev) => ({ ...prev, projects: data }));
        showToast("Project added successfully!");
      }
      setShowProjectModal(false);
      setEditingProjectId(null);
      setProjectForm({ title: "", description: "", techStack: "", githubLink: "", liveDemo: "", duration: "", status: "Completed" });
    } catch (err) {
      showToast("Failed to save project", "error");
    }
  };

  const handleDeleteProject = async (id) => {
    if (!window.confirm("Are you sure you want to delete this project?")) return;
    try {
      const { data } = await api.delete(`/students/projects/${id}`);
      setProfile((prev) => ({ ...prev, projects: data }));
      showToast("Project deleted");
    } catch (err) {
      showToast("Failed to delete project", "error");
    }
  };

  // Certifications CRUD
  const handleSaveCert = async (e) => {
    e.preventDefault();
    try {
      if (editingCertId) {
        const { data } = await api.put(`/students/certifications/${editingCertId}`, certForm);
        setProfile((prev) => ({ ...prev, certifications: data }));
        showToast("Certificate updated!");
      } else {
        const { data } = await api.post("/students/certifications", certForm);
        setProfile((prev) => ({ ...prev, certifications: data }));
        showToast("Certificate added successfully!");
      }
      setShowCertModal(false);
      setEditingCertId(null);
      setCertForm({ title: "", issuer: "", year: new Date().getFullYear(), credentialId: "", credentialUrl: "" });
    } catch (err) {
      showToast("Failed to save certificate", "error");
    }
  };

  const handleDeleteCert = async (id) => {
    if (!window.confirm("Are you sure you want to delete this certificate?")) return;
    try {
      const { data } = await api.delete(`/students/certifications/${id}`);
      setProfile((prev) => ({ ...prev, certifications: data }));
      showToast("Certificate deleted");
    } catch (err) {
      showToast("Failed to delete certificate", "error");
    }
  };

  // Resume Upload
  const handleUploadResume = async () => {
    if (!resumeFile) return;
    setUploadingResume(true);
    try {
      const formData = new FormData();
      formData.append("resume", resumeFile);
      const { data } = await api.post("/students/resume", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setProfile(data);
      showToast("Resume analyzed & ATS score updated!");
    } catch (err) {
      showToast("Failed to upload and analyze resume", "error");
    } finally {
      setUploadingResume(false);
    }
  };

  if (loading) {
    return (
      <div className="flex">
        <Sidebar links={links} />
        <main className="flex-1 p-8 text-center text-gray-500">Loading student profile...</main>
      </div>
    );
  }

  // Filter skills
  const skillsList = profile?.detailedSkills || (profile?.skills || []).map((s) => ({ _id: s, name: s, category: "Technical", experienceLevel: "Intermediate", rating: 3 }));
  const filteredSkills = skillsList.filter((s) => {
    const matchesSearch = s.name.toLowerCase().includes(skillSearch.toLowerCase());
    const matchesCategory = skillCategoryFilter === "All" || s.category === skillCategoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="flex">
      <Sidebar links={links} />
      <main className="flex-1 p-6 max-w-5xl">
        {/* Header with Profile Completion */}
        <div className="bg-white border rounded-xl p-6 mb-6 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{profile?.user?.name || "My Profile"}</h1>
              <p className="text-sm text-gray-500">{profile?.user?.email} · {profile?.branch || "Branch not specified"}</p>
            </div>
            <div className="w-full md:w-64">
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span>Profile Completion</span>
                <span className="text-primary-700">{profile?.profileCompletion ?? 60}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div
                  className="bg-primary-600 h-2.5 rounded-full transition-all duration-500"
                  style={{ width: `${profile?.profileCompletion ?? 60}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Toast Alert */}
        {toast.message && (
          <div
            className={`mb-4 px-4 py-3 rounded-lg text-sm font-medium ${
              toast.type === "error" ? "bg-red-50 text-red-700 border border-red-200" : "bg-green-50 text-green-700 border border-green-200"
            }`}
          >
            {toast.message}
          </div>
        )}

        {/* Tab Navigation */}
        <div className="flex border-b mb-6 overflow-x-auto">
          {[
            { id: "personal", label: "Personal & College" },
            { id: "skills", label: `Skills (${skillsList.length})` },
            { id: "projects", label: `Projects (${profile?.projects?.length || 0})` },
            { id: "certifications", label: `Certificates (${profile?.certifications?.length || 0})` },
            { id: "resume", label: "Resume & ATS Analysis" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-3 text-sm font-medium border-b-2 whitespace-nowrap transition ${
                activeTab === tab.id
                  ? "border-primary-600 text-primary-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* TAB 1: PERSONAL & COLLEGE INFO */}
        {activeTab === "personal" && (
          <form onSubmit={handleSavePersonal} className="bg-white border rounded-xl p-6 shadow-sm space-y-6">
            <h2 className="text-lg font-semibold text-gray-900 border-b pb-3">Personal & Academic Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  className="w-full border rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 focus:outline-none"
                  value={personalForm.name}
                  onChange={(e) => setPersonalForm({ ...personalForm, name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Phone Number</label>
                <input
                  type="tel"
                  placeholder="+91 9876543210"
                  className="w-full border rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 focus:outline-none"
                  value={personalForm.phone}
                  onChange={(e) => setPersonalForm({ ...personalForm, phone: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Current Location / City</label>
                <input
                  type="text"
                  placeholder="e.g. Pune, Nagpur, Bangalore"
                  className="w-full border rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 focus:outline-none"
                  value={personalForm.location}
                  onChange={(e) => setPersonalForm({ ...personalForm, location: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">College / University</label>
                <input
                  type="text"
                  placeholder="e.g. National Institute of Technology"
                  className="w-full border rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 focus:outline-none"
                  value={personalForm.college}
                  onChange={(e) => setPersonalForm({ ...personalForm, college: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Branch / Major</label>
                <input
                  type="text"
                  placeholder="e.g. Computer Science and Engineering"
                  className="w-full border rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 focus:outline-none"
                  value={personalForm.branch}
                  onChange={(e) => setPersonalForm({ ...personalForm, branch: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Graduation Year</label>
                <input
                  type="number"
                  placeholder="2026"
                  className="w-full border rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 focus:outline-none"
                  value={personalForm.graduationYear}
                  onChange={(e) => setPersonalForm({ ...personalForm, graduationYear: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">CGPA / Percentage</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="10"
                  placeholder="8.75"
                  className="w-full border rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 focus:outline-none"
                  value={personalForm.cgpa}
                  onChange={(e) => setPersonalForm({ ...personalForm, cgpa: e.target.value })}
                />
              </div>
            </div>

            <h2 className="text-lg font-semibold text-gray-900 border-b pb-3 pt-4">Professional & Social Links</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">LinkedIn Profile</label>
                <input
                  type="url"
                  placeholder="https://linkedin.com/in/..."
                  className="w-full border rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 focus:outline-none"
                  value={personalForm.linkedin}
                  onChange={(e) => setPersonalForm({ ...personalForm, linkedin: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">GitHub Profile</label>
                <input
                  type="url"
                  placeholder="https://github.com/..."
                  className="w-full border rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 focus:outline-none"
                  value={personalForm.github}
                  onChange={(e) => setPersonalForm({ ...personalForm, github: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Portfolio / Personal Site</label>
                <input
                  type="url"
                  placeholder="https://..."
                  className="w-full border rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 focus:outline-none"
                  value={personalForm.portfolio}
                  onChange={(e) => setPersonalForm({ ...personalForm, portfolio: e.target.value })}
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-2.5 rounded-md font-medium text-sm transition disabled:opacity-50"
              >
                {saving ? "Saving Changes..." : "Save Profile Details"}
              </button>
            </div>
          </form>
        )}

        {/* TAB 2: SKILLS MANAGEMENT */}
        {activeTab === "skills" && (
          <div className="space-y-6">
            {/* Add Skill Box */}
            <form onSubmit={handleAddSkill} className="bg-white border rounded-xl p-5 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                <h2 className="text-base font-semibold">Add New Skill</h2>
                <div className="flex flex-wrap items-center gap-1.5 text-xs text-gray-500">
                  <span className="font-medium text-gray-600">Quick Add:</span>
                  {[
                    { name: "React", category: "Technical" },
                    { name: "Node.js", category: "Technical" },
                    { name: "Python", category: "Technical" },
                    { name: "Java", category: "Technical" },
                    { name: "SQL", category: "Technical" },
                    { name: "MongoDB", category: "Technical" },
                    { name: "Git", category: "Tools & Frameworks" },
                    { name: "DSA", category: "CS Fundamentals" },
                    { name: "HTML/CSS", category: "Technical" },
                    { name: "C++", category: "Technical" },
                  ].map((s) => (
                    <button
                      key={s.name}
                      type="button"
                      onClick={() => handleQuickAdd(s.name, s.category)}
                      className="px-2.5 py-1 rounded border border-primary-200 bg-primary-50 hover:bg-primary-100 text-primary-800 font-semibold transition text-xs hover:scale-105 active:scale-95 shadow-2xs"
                      title={`Click to add ${s.name} to profile`}
                    >
                      + {s.name}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <input
                  type="text"
                  required
                  placeholder="e.g. React.js, Python, Docker"
                  className="border rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 focus:outline-none"
                  value={skillForm.name}
                  onChange={(e) => setSkillForm({ ...skillForm, name: e.target.value })}
                />
                <select
                  className="border rounded-md px-3 py-2 text-sm"
                  value={skillForm.category}
                  onChange={(e) => setSkillForm({ ...skillForm, category: e.target.value })}
                >
                  <option value="Technical">Technical</option>
                  <option value="Soft Skills">Soft Skills</option>
                  <option value="Tools & Frameworks">Tools & Frameworks</option>
                  <option value="CS Fundamentals">CS Fundamentals</option>
                </select>
                <select
                  className="border rounded-md px-3 py-2 text-sm"
                  value={skillForm.experienceLevel}
                  onChange={(e) => setSkillForm({ ...skillForm, experienceLevel: e.target.value })}
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
                <div className="flex gap-2">
                  <select
                    className="border rounded-md px-3 py-2 text-sm flex-1"
                    value={skillForm.rating}
                    onChange={(e) => setSkillForm({ ...skillForm, rating: e.target.value })}
                  >
                    <option value="1">★ 1/5</option>
                    <option value="2">★★ 2/5</option>
                    <option value="3">★★★ 3/5</option>
                    <option value="4">★★★★ 4/5</option>
                    <option value="5">★★★★★ 5/5</option>
                  </select>
                  <button type="submit" className="bg-primary-600 hover:bg-primary-700 text-white px-5 rounded-md text-sm font-medium">
                    Add
                  </button>
                </div>
              </div>
            </form>

            {/* Filter & Search Bar */}
            <div className="bg-white border rounded-xl p-4 shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between">
              <div className="flex gap-2 overflow-x-auto w-full sm:w-auto">
                {["All", "Technical", "Soft Skills", "Tools & Frameworks", "CS Fundamentals"].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSkillCategoryFilter(cat)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition ${
                      skillCategoryFilter === cat ? "bg-primary-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <input
                type="text"
                placeholder="Search skills..."
                className="w-full sm:w-48 border rounded-md px-3 py-1.5 text-xs"
                value={skillSearch}
                onChange={(e) => setSkillSearch(e.target.value)}
              />
            </div>

            {/* Skills Badges Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredSkills.map((skill) => (
                <div key={skill._id || skill.name} className="bg-white border rounded-xl p-4 shadow-sm flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-sm text-gray-900">{skill.name}</p>
                    <p className="text-xs text-gray-500">{skill.category} · {skill.experienceLevel}</p>
                    <div className="text-xs text-yellow-500 mt-1">
                      {"★".repeat(skill.rating || 3)}{"☆".repeat(5 - (skill.rating || 3))}
                    </div>
                  </div>
                  {skill._id && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleOpenEditSkill(skill)}
                        className="text-primary-600 hover:text-primary-800 text-xs px-2 py-1 rounded bg-primary-50 hover:bg-primary-100 transition font-medium"
                        title="Edit skill"
                      >
                        ✏️ Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteSkill(skill._id)}
                        className="text-red-400 hover:text-red-600 text-xs px-2 py-1 rounded hover:bg-red-50 transition font-bold"
                        title="Delete skill"
                      >
                        ✕
                      </button>
                    </div>
                  )}
                </div>
              ))}
              {filteredSkills.length === 0 && (
                <div className="col-span-3 text-center py-8 text-gray-400 text-sm bg-white border rounded-xl">
                  No skills matching your criteria. Add your first skill above!
                </div>
              )}
            </div>

            {/* Edit Skill Modal */}
            {showEditSkillModal && (
              <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
                <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl space-y-4">
                  <div className="flex justify-between items-center border-b pb-3">
                    <h3 className="font-bold text-gray-900">Edit Skill</h3>
                    <button
                      type="button"
                      onClick={() => setShowEditSkillModal(false)}
                      className="text-gray-400 hover:text-gray-600 text-lg"
                    >
                      ✕
                    </button>
                  </div>
                  <form onSubmit={handleUpdateSkill} className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Skill Name</label>
                      <input
                        type="text"
                        required
                        className="w-full border rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 focus:outline-none"
                        value={editSkillForm.name}
                        onChange={(e) => setEditSkillForm({ ...editSkillForm, name: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Category</label>
                      <select
                        className="w-full border rounded-md px-3 py-2 text-sm"
                        value={editSkillForm.category}
                        onChange={(e) => setEditSkillForm({ ...editSkillForm, category: e.target.value })}
                      >
                        <option value="Technical">Technical</option>
                        <option value="Soft Skills">Soft Skills</option>
                        <option value="Tools & Frameworks">Tools & Frameworks</option>
                        <option value="CS Fundamentals">CS Fundamentals</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Proficiency Level</label>
                      <select
                        className="w-full border rounded-md px-3 py-2 text-sm"
                        value={editSkillForm.experienceLevel}
                        onChange={(e) => setEditSkillForm({ ...editSkillForm, experienceLevel: e.target.value })}
                      >
                        <option value="Beginner">Beginner</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Skill Rating</label>
                      <select
                        className="w-full border rounded-md px-3 py-2 text-sm"
                        value={editSkillForm.rating}
                        onChange={(e) => setEditSkillForm({ ...editSkillForm, rating: Number(e.target.value) })}
                      >
                        <option value="1">★ 1/5</option>
                        <option value="2">★★ 2/5</option>
                        <option value="3">★★★ 3/5</option>
                        <option value="4">★★★★ 4/5</option>
                        <option value="5">★★★★★ 5/5</option>
                      </select>
                    </div>
                    <div className="flex justify-end gap-2 pt-3 border-t">
                      <button
                        type="button"
                        onClick={() => setShowEditSkillModal(false)}
                        className="px-4 py-2 border rounded-md text-xs font-semibold text-gray-600 hover:bg-gray-50"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-md text-xs font-bold transition"
                      >
                        Update Skill
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: PROJECTS MANAGEMENT */}
        {activeTab === "projects" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold text-gray-900">Showcase Your Projects</h2>
              <button
                onClick={() => {
                  setEditingProjectId(null);
                  setProjectForm({ title: "", description: "", techStack: "", githubLink: "", liveDemo: "", duration: "", status: "Completed" });
                  setShowProjectModal(true);
                }}
                className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-md text-sm font-medium transition"
              >
                + Add Project
              </button>
            </div>

            {/* Projects List */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {profile?.projects?.map((proj) => (
                <div key={proj._id} className="bg-white border rounded-xl p-5 shadow-sm flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between">
                      <h3 className="font-bold text-base text-gray-900">{proj.title}</h3>
                      <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
                        proj.status === "Completed" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"
                      }`}>
                        {proj.status}
                      </span>
                    </div>
                    {proj.duration && <p className="text-xs text-gray-400 mt-0.5">{proj.duration}</p>}
                    <p className="text-sm text-gray-600 mt-2 line-clamp-3">{proj.description}</p>
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {proj.techStack?.map((t, i) => (
                        <span key={i} className="bg-primary-50 text-primary-700 px-2 py-0.5 rounded text-xs">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t pt-3 mt-4 text-xs">
                    <div className="flex gap-3">
                      {proj.githubLink && (
                        <a href={proj.githubLink} target="_blank" rel="noreferrer" className="text-primary-600 hover:underline font-medium">
                          GitHub ↗
                        </a>
                      )}
                      {proj.liveDemo && (
                        <a href={proj.liveDemo} target="_blank" rel="noreferrer" className="text-primary-600 hover:underline font-medium">
                          Live Demo ↗
                        </a>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setEditingProjectId(proj._id);
                          setProjectForm({
                            title: proj.title,
                            description: proj.description || "",
                            techStack: Array.isArray(proj.techStack) ? proj.techStack.join(", ") : proj.techStack || "",
                            githubLink: proj.githubLink || "",
                            liveDemo: proj.liveDemo || "",
                            duration: proj.duration || "",
                            status: proj.status || "Completed",
                          });
                          setShowProjectModal(true);
                        }}
                        className="text-gray-500 hover:text-gray-800"
                      >
                        Edit
                      </button>
                      <button onClick={() => handleDeleteProject(proj._id)} className="text-red-500 hover:text-red-700">
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {(!profile?.projects || profile.projects.length === 0) && (
                <div className="col-span-2 text-center py-10 bg-white border rounded-xl text-gray-400 text-sm">
                  No projects added yet. Click "+ Add Project" to highlight your work to recruiters!
                </div>
              )}
            </div>

            {/* Project Modal */}
            {showProjectModal && (
              <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center p-4 z-50">
                <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto">
                  <h3 className="text-lg font-bold mb-4">{editingProjectId ? "Edit Project" : "Add New Project"}</h3>
                  <form onSubmit={handleSaveProject} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Project Title *</label>
                      <input
                        required
                        type="text"
                        className="w-full border rounded-md px-3 py-2 text-sm"
                        value={projectForm.title}
                        onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Description</label>
                      <textarea
                        rows={3}
                        className="w-full border rounded-md px-3 py-2 text-sm"
                        placeholder="Key accomplishments, problem solved, architecture..."
                        value={projectForm.description}
                        onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Tech Stack (comma separated)</label>
                      <input
                        type="text"
                        placeholder="React, Node.js, MongoDB, Tailwind"
                        className="w-full border rounded-md px-3 py-2 text-sm"
                        value={projectForm.techStack}
                        onChange={(e) => setProjectForm({ ...projectForm, techStack: e.target.value })}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">GitHub Repo URL</label>
                        <input
                          type="url"
                          placeholder="https://github.com/..."
                          className="w-full border rounded-md px-3 py-2 text-sm"
                          value={projectForm.githubLink}
                          onChange={(e) => setProjectForm({ ...projectForm, githubLink: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Live Demo URL</label>
                        <input
                          type="url"
                          placeholder="https://..."
                          className="w-full border rounded-md px-3 py-2 text-sm"
                          value={projectForm.liveDemo}
                          onChange={(e) => setProjectForm({ ...projectForm, liveDemo: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Duration</label>
                        <input
                          type="text"
                          placeholder="e.g. 2 Months"
                          className="w-full border rounded-md px-3 py-2 text-sm"
                          value={projectForm.duration}
                          onChange={(e) => setProjectForm({ ...projectForm, duration: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Status</label>
                        <select
                          className="w-full border rounded-md px-3 py-2 text-sm"
                          value={projectForm.status}
                          onChange={(e) => setProjectForm({ ...projectForm, status: e.target.value })}
                        >
                          <option value="Completed">Completed</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Planned">Planned</option>
                        </select>
                      </div>
                    </div>
                    <div className="flex justify-end gap-2 pt-3">
                      <button
                        type="button"
                        onClick={() => setShowProjectModal(false)}
                        className="border px-4 py-2 rounded-md text-sm font-medium text-gray-600"
                      >
                        Cancel
                      </button>
                      <button type="submit" className="bg-primary-600 hover:bg-primary-700 text-white px-5 py-2 rounded-md text-sm font-medium">
                        Save Project
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: CERTIFICATIONS MANAGEMENT */}
        {activeTab === "certifications" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold text-gray-900">Your Certifications</h2>
              <button
                onClick={() => {
                  setEditingCertId(null);
                  setCertForm({ title: "", issuer: "", year: new Date().getFullYear(), credentialId: "", credentialUrl: "" });
                  setShowCertModal(true);
                }}
                className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-md text-sm font-medium transition"
              >
                + Add Certificate
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {profile?.certifications?.map((cert) => (
                <div key={cert._id} className="bg-white border rounded-xl p-5 shadow-sm flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-base text-gray-900">{cert.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">{cert.issuer} {cert.year ? `· ${cert.year}` : ""}</p>
                    {cert.credentialId && (
                      <p className="text-xs text-gray-400 mt-1">Credential ID: {cert.credentialId}</p>
                    )}
                  </div>
                  <div className="flex items-center justify-between border-t pt-3 mt-4 text-xs">
                    {cert.credentialUrl ? (
                      <a href={cert.credentialUrl} target="_blank" rel="noreferrer" className="text-primary-600 hover:underline font-medium">
                        Verify Credential ↗
                      </a>
                    ) : (
                      <span className="text-gray-400">No URL provided</span>
                    )}
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setEditingCertId(cert._id);
                          setCertForm({
                            title: cert.title,
                            issuer: cert.issuer || "",
                            year: cert.year || new Date().getFullYear(),
                            credentialId: cert.credentialId || "",
                            credentialUrl: cert.credentialUrl || "",
                          });
                          setShowCertModal(true);
                        }}
                        className="text-gray-500 hover:text-gray-800"
                      >
                        Edit
                      </button>
                      <button onClick={() => handleDeleteCert(cert._id)} className="text-red-500 hover:text-red-700">
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {(!profile?.certifications || profile.certifications.length === 0) && (
                <div className="col-span-2 text-center py-10 bg-white border rounded-xl text-gray-400 text-sm">
                  No certifications listed. Add AWS, Google Cloud, Coursera, or HackerRank certificates to boost your readiness score!
                </div>
              )}
            </div>

            {/* Cert Modal */}
            {showCertModal && (
              <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center p-4 z-50">
                <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl">
                  <h3 className="text-lg font-bold mb-4">{editingCertId ? "Edit Certificate" : "Add New Certificate"}</h3>
                  <form onSubmit={handleSaveCert} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Certificate Title *</label>
                      <input
                        required
                        type="text"
                        placeholder="e.g. AWS Certified Solutions Architect"
                        className="w-full border rounded-md px-3 py-2 text-sm"
                        value={certForm.title}
                        onChange={(e) => setCertForm({ ...certForm, title: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Issuing Organization</label>
                      <input
                        type="text"
                        placeholder="e.g. Amazon Web Services, Meta, Coursera"
                        className="w-full border rounded-md px-3 py-2 text-sm"
                        value={certForm.issuer}
                        onChange={(e) => setCertForm({ ...certForm, issuer: e.target.value })}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Year</label>
                        <input
                          type="number"
                          className="w-full border rounded-md px-3 py-2 text-sm"
                          value={certForm.year}
                          onChange={(e) => setCertForm({ ...certForm, year: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Credential ID</label>
                        <input
                          type="text"
                          placeholder="ABC-12345"
                          className="w-full border rounded-md px-3 py-2 text-sm"
                          value={certForm.credentialId}
                          onChange={(e) => setCertForm({ ...certForm, credentialId: e.target.value })}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Credential URL</label>
                      <input
                        type="url"
                        placeholder="https://..."
                        className="w-full border rounded-md px-3 py-2 text-sm"
                        value={certForm.credentialUrl}
                        onChange={(e) => setCertForm({ ...certForm, credentialUrl: e.target.value })}
                      />
                    </div>
                    <div className="flex justify-end gap-2 pt-3">
                      <button
                        type="button"
                        onClick={() => setShowCertModal(false)}
                        className="border px-4 py-2 rounded-md text-sm font-medium text-gray-600"
                      >
                        Cancel
                      </button>
                      <button type="submit" className="bg-primary-600 hover:bg-primary-700 text-white px-5 py-2 rounded-md text-sm font-medium">
                        Save Certificate
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 5: RESUME & ATS ANALYSIS */}
        {activeTab === "resume" && (
          <div className="space-y-6">
            {/* Upload Area */}
            <div className="bg-white border rounded-xl p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-gray-900 mb-2">Resume Upload & AI ATS Analyzer</h2>
              <p className="text-sm text-gray-500 mb-4">
                Upload your resume in PDF or DOCX format to receive an instant ATS score, detect strengths, and find missing keywords.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 items-center">
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => setResumeFile(e.target.files[0])}
                  className="w-full sm:w-auto text-sm file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"
                />
                <button
                  onClick={handleUploadResume}
                  disabled={!resumeFile || uploadingResume}
                  className="w-full sm:w-auto bg-primary-600 hover:bg-primary-700 text-white px-6 py-2 rounded-md text-sm font-medium disabled:opacity-50 transition"
                >
                  {uploadingResume ? "Analyzing with AI..." : "Upload & Analyze"}
                </button>
              </div>
              {profile?.resumeUrl && (
                <p className="text-xs text-gray-500 mt-3">
                  Current file:{" "}
                  <a href={`http://localhost:5000${profile.resumeUrl}`} target="_blank" rel="noreferrer" className="text-primary-600 underline">
                    View Uploaded Resume
                  </a>
                </p>
              )}
            </div>

            {/* Analysis Breakdown */}
            {profile?.resumeAnalysis?.score !== undefined && (
              <div className="bg-white border rounded-xl p-6 shadow-sm space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-b pb-6">
                  <div className="bg-primary-50 border border-primary-100 rounded-xl p-5 text-center">
                    <p className="text-xs font-semibold uppercase tracking-wider text-primary-600">Resume Quality Score</p>
                    <p className="text-4xl font-extrabold text-primary-700 mt-2">{profile.resumeAnalysis.score}/100</p>
                  </div>
                  <div className="bg-blue-50 border border-blue-100 rounded-xl p-5 text-center">
                    <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">ATS Compatibility Score</p>
                    <p className="text-4xl font-extrabold text-blue-700 mt-2">
                      {profile.resumeAnalysis.atsScore || profile.resumeAnalysis.score}/100
                    </p>
                  </div>
                </div>

                {/* Detected Skills */}
                <div>
                  <h3 className="text-sm font-bold text-gray-800 mb-2">Technical Skills Detected by AI</h3>
                  <div className="flex flex-wrap gap-2">
                    {(profile.resumeAnalysis.technicalSkills?.length > 0
                      ? profile.resumeAnalysis.technicalSkills
                      : profile.resumeAnalysis.skillsFound || []
                    ).map((s) => (
                      <span key={s} className="bg-green-50 text-green-700 px-3 py-1 rounded-full text-xs font-medium">
                        ✓ {s}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Soft Skills Detected */}
                {profile.resumeAnalysis.softSkills?.length > 0 && (
                  <div>
                    <h3 className="text-sm font-bold text-gray-800 mb-2">Soft Skills Detected</h3>
                    <div className="flex flex-wrap gap-2">
                      {profile.resumeAnalysis.softSkills.map((s) => (
                        <span key={s} className="bg-purple-50 text-purple-700 px-3 py-1 rounded-full text-xs font-medium">
                          ✓ {s}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Missing Keywords */}
                {profile.resumeAnalysis.missingKeywords?.length > 0 && (
                  <div>
                    <h3 className="text-sm font-bold text-red-700 mb-2">Recommended Missing Keywords</h3>
                    <div className="flex flex-wrap gap-2">
                      {profile.resumeAnalysis.missingKeywords.map((k) => (
                        <span key={k} className="bg-red-50 text-red-700 px-3 py-1 rounded-full text-xs font-medium">
                          + {k}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Suggestions */}
                {profile.resumeAnalysis.suggestions?.length > 0 && (
                  <div>
                    <h3 className="text-sm font-bold text-gray-800 mb-2">Improvement Suggestions</h3>
                    <ul className="list-disc list-inside space-y-1.5 text-xs text-gray-600">
                      {profile.resumeAnalysis.suggestions.map((sugg, i) => (
                        <li key={i}>{sugg}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default Profile;

