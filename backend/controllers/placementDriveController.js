const PlacementDrive = require("../models/PlacementDrive");
const User = require("../models/User");
const { createNotification } = require("./notificationController");

// @desc Get all placement drives
// @route GET /api/placement-drives
const getDrives = async (req, res) => {
  try {
    const drives = await PlacementDrive.find().sort({ driveDate: 1 });
    res.json(drives);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Create a new placement drive (Placement Officer & Admin)
// @route POST /api/placement-drives
const createDrive = async (req, res) => {
  try {
    const drive = await PlacementDrive.create({
      ...req.body,
      createdBy: req.user._id,
    });

    // Notify all students
    try {
      const students = await User.find({ role: "student" }).select("_id");
      for (const studentUser of students) {
        await createNotification(
          studentUser._id,
          `New Placement Drive: ${drive.companyName}`,
          `${drive.companyName} has announced a campus drive for ${drive.jobTitle} (Package: ${drive.packageLPA} LPA).`,
          "drive",
          "/student/jobs"
        );
      }
    } catch (notifErr) {
      console.warn("Could not broadcast drive notification:", notifErr.message);
    }

    res.status(201).json(drive);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Delete placement drive
// @route DELETE /api/placement-drives/:id
const deleteDrive = async (req, res) => {
  try {
    const drive = await PlacementDrive.findByIdAndDelete(req.params.id);
    if (!drive) return res.status(404).json({ message: "Placement drive not found" });
    res.json({ message: "Placement drive removed successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getDrives,
  createDrive,
  deleteDrive,
};
