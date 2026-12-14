const Company = require("../models/Company");
const Student = require("../models/Student");
const Application = require("../models/Application");

// @desc Verify a company
// @route PUT /api/placement-officer/companies/:id/verify
const verifyCompany = async (req, res) => {
  try {
    const company = await Company.findByIdAndUpdate(
      req.params.id,
      { isVerified: true, verifiedBy: req.user._id },
      { new: true }
    );
    if (!company) return res.status(404).json({ message: "Company not found" });
    res.json(company);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get all registered companies
// @route GET /api/placement-officer/companies
const getCompanies = async (req, res) => {
  try {
    const companies = await Company.find().sort({ createdAt: -1 });
    res.json(companies);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Monitor all students' placement progress
// @route GET /api/placement-officer/students
const monitorStudents = async (req, res) => {
  try {
    const students = await Student.find()
      .populate("user", "name email")
      .select(
        "college branch graduationYear cgpa skills verifiedSkills detailedSkills placementReadinessScore isPlaced"
      )
      .sort({ placementReadinessScore: -1 });
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Toggle student placed status
// @route PUT /api/placement-officer/students/:id/placed
const togglePlaced = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: "Student not found" });
    student.isPlaced = !student.isPlaced;
    await student.save();
    res.json(student);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Generate placement report (summary stats)
// @route GET /api/placement-officer/reports
const generateReport = async (req, res) => {
  try {
    const totalStudents = await Student.countDocuments();
    const placedStudents = await Student.countDocuments({ isPlaced: true });
    const totalApplications = await Application.countDocuments();
    const selected = await Application.countDocuments({ status: "selected" });
    const avgReadiness = await Student.aggregate([
      { $group: { _id: null, avg: { $avg: "$placementReadinessScore" } } },
    ]);

    res.json({
      totalStudents,
      placedStudents,
      placementPercentage: totalStudents ? ((placedStudents / totalStudents) * 100).toFixed(2) : 0,
      totalApplications,
      selected,
      averageReadinessScore: avgReadiness[0]?.avg ? Math.round(avgReadiness[0].avg) : 0,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Export student readiness and placement data as CSV
// @route GET /api/placement-officer/export/csv
const exportStudentsCSV = async (req, res) => {
  try {
    const students = await Student.find().populate("user", "name email");

    let csv =
      "Name,Email,College,Branch,Graduation Year,CGPA,Placement Readiness Score,Verified Skills Count,Status\n";

    students.forEach((s) => {
      const name = `"${(s.user?.name || "").replace(/"/g, '""')}"`;
      const email = `"${(s.user?.email || "").replace(/"/g, '""')}"`;
      const college = `"${(s.college || "").replace(/"/g, '""')}"`;
      const branch = `"${(s.branch || "").replace(/"/g, '""')}"`;
      const gradYear = s.graduationYear || "";
      const cgpa = s.cgpa || "";
      const score = s.placementReadinessScore || 0;
      const verifiedSkills = s.verifiedSkills?.length || 0;
      const status = s.isPlaced ? "Placed" : "Seeking Placement";

      csv += `${name},${email},${college},${branch},${gradYear},${cgpa},${score},${verifiedSkills},${status}\n`;
    });

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=placement_readiness_report.csv");
    res.status(200).send(csv);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  verifyCompany,
  getCompanies,
  monitorStudents,
  togglePlaced,
  generateReport,
  exportStudentsCSV,
};
