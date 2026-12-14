const mongoose = require("mongoose");

const placementDriveSchema = new mongoose.Schema(
  {
    companyName: { type: String, required: true },
    jobTitle: { type: String, required: true },
    packageLPA: { type: Number, required: true },
    driveDate: { type: Date, required: true },
    venue: { type: String, default: "Campus Placement Cell / Virtual" },
    eligibleBranches: [{ type: String }],
    minCGPA: { type: Number, default: 6.0 },
    registrationDeadline: { type: Date },
    description: { type: String, default: "" },
    status: {
      type: String,
      enum: ["upcoming", "active", "completed"],
      default: "upcoming",
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("PlacementDrive", placementDriveSchema);
