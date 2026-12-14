import { useState } from "react";
import Sidebar from "../../components/Sidebar";
import api from "../../services/api";

const links = [
  { to: "/recruiter/dashboard", label: "My Jobs" },
  { to: "/recruiter/post-job", label: "Post a Job" },
];

const PostJob = () => {
  const [form, setForm] = useState({
    title: "", description: "", requiredSkillsInput: "", location: "",
    jobType: "full-time", minSalary: "", maxSalary: "", minReadinessScore: "",
  });
  const [message, setMessage] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setMessage("");
    try {
      await api.post("/recruiters/jobs", {
        title: form.title,
        description: form.description,
        requiredSkills: form.requiredSkillsInput.split(",").map((s) => s.trim()).filter(Boolean),
        location: form.location,
        jobType: form.jobType,
        salary: { min: Number(form.minSalary) || 0, max: Number(form.maxSalary) || 0 },
        minReadinessScore: Number(form.minReadinessScore) || 0,
      });
      setMessage("Job posted successfully.");
      setForm({ title: "", description: "", requiredSkillsInput: "", location: "", jobType: "full-time", minSalary: "", maxSalary: "", minReadinessScore: "" });
    } catch (err) {
      setMessage(err.response?.data?.message || "Failed to post job.");
    }
  };

  return (
    <div className="flex">
      <Sidebar links={links} />
      <main className="flex-1 p-6 max-w-xl">
        <h1 className="text-2xl font-bold mb-6">Post a New Job</h1>
        {message && <p className="text-sm mb-4 text-primary-700">{message}</p>}
        <form onSubmit={submit} className="space-y-4 bg-white border rounded-xl p-5">
          <input required placeholder="Job title" className="w-full border rounded-md px-3 py-2 text-sm" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <textarea placeholder="Job description" rows={4} className="w-full border rounded-md px-3 py-2 text-sm" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <input required placeholder="Required skills (comma separated)" className="w-full border rounded-md px-3 py-2 text-sm" value={form.requiredSkillsInput} onChange={(e) => setForm({ ...form, requiredSkillsInput: e.target.value })} />
          <input placeholder="Location" className="w-full border rounded-md px-3 py-2 text-sm" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          <select className="w-full border rounded-md px-3 py-2 text-sm" value={form.jobType} onChange={(e) => setForm({ ...form, jobType: e.target.value })}>
            <option value="full-time">Full-time</option>
            <option value="internship">Internship</option>
            <option value="part-time">Part-time</option>
          </select>
          <div className="grid grid-cols-2 gap-3">
            <input type="number" placeholder="Min salary" className="w-full border rounded-md px-3 py-2 text-sm" value={form.minSalary} onChange={(e) => setForm({ ...form, minSalary: e.target.value })} />
            <input type="number" placeholder="Max salary" className="w-full border rounded-md px-3 py-2 text-sm" value={form.maxSalary} onChange={(e) => setForm({ ...form, maxSalary: e.target.value })} />
          </div>
          <input type="number" placeholder="Minimum readiness score (0-100)" className="w-full border rounded-md px-3 py-2 text-sm" value={form.minReadinessScore} onChange={(e) => setForm({ ...form, minReadinessScore: e.target.value })} />
          <button type="submit" className="bg-primary-600 hover:bg-primary-700 text-white px-5 py-2 rounded-md text-sm font-medium">Post Job</button>
        </form>
      </main>
    </div>
  );
};

export default PostJob;
