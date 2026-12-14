const mongoose = require("mongoose");

const placementOfficerSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    department: String,
    phone: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model("PlacementOfficer", placementOfficerSchema);
