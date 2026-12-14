import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import Login from "./pages/Auth/Login";
import Register from "./pages/Auth/Register";

import StudentDashboard from "./pages/Student/Dashboard";
import StudentProfile from "./pages/Student/Profile";
import SkillGap from "./pages/Student/SkillGap";
import Roadmap from "./pages/Student/Roadmap";
import Assessments from "./pages/Student/Assessments";
import CodingPractice from "./pages/Student/CodingPractice";
import Jobs from "./pages/Student/Jobs";
import StudentReport from "./pages/Student/Report";
import MockInterview from "./pages/Student/MockInterview";
import CompanyPrep from "./pages/Student/CompanyPrep";
import AIAssistantWidget from "./components/AIAssistantWidget";
import { useAuth } from "./context/AuthContext";

import RecruiterDashboard from "./pages/Recruiter/Dashboard";
import PostJob from "./pages/Recruiter/PostJob";

import PlacementOfficerDashboard from "./pages/PlacementOfficer/Dashboard";
import AdminDashboard from "./pages/Admin/Dashboard";

function App() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/student/dashboard" element={<ProtectedRoute allowedRoles={["student"]}><StudentDashboard /></ProtectedRoute>} />
        <Route path="/student/profile" element={<ProtectedRoute allowedRoles={["student"]}><StudentProfile /></ProtectedRoute>} />
        <Route path="/student/skill-gap" element={<ProtectedRoute allowedRoles={["student"]}><SkillGap /></ProtectedRoute>} />
        <Route path="/student/roadmap" element={<ProtectedRoute allowedRoles={["student"]}><Roadmap /></ProtectedRoute>} />
        <Route path="/student/assessments" element={<ProtectedRoute allowedRoles={["student"]}><Assessments /></ProtectedRoute>} />
        <Route path="/student/coding-practice" element={<ProtectedRoute allowedRoles={["student"]}><CodingPractice /></ProtectedRoute>} />
        <Route path="/student/jobs" element={<ProtectedRoute allowedRoles={["student"]}><Jobs /></ProtectedRoute>} />
        <Route path="/student/mock-interview" element={<ProtectedRoute allowedRoles={["student"]}><MockInterview /></ProtectedRoute>} />
        <Route path="/student/company-prep" element={<ProtectedRoute allowedRoles={["student"]}><CompanyPrep /></ProtectedRoute>} />
        <Route path="/student/report" element={<ProtectedRoute allowedRoles={["student"]}><StudentReport /></ProtectedRoute>} />

        <Route path="/recruiter/dashboard" element={<ProtectedRoute allowedRoles={["recruiter"]}><RecruiterDashboard /></ProtectedRoute>} />
        <Route path="/recruiter/post-job" element={<ProtectedRoute allowedRoles={["recruiter"]}><PostJob /></ProtectedRoute>} />

        <Route path="/placement-officer/dashboard" element={<ProtectedRoute allowedRoles={["placementOfficer"]}><PlacementOfficerDashboard /></ProtectedRoute>} />

        <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={["admin"]}><AdminDashboard /></ProtectedRoute>} />
      </Routes>

      {user && user.role === "student" && <AIAssistantWidget />}
    </div>
  );
}

export default App;
