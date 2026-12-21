const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, select: false },
  googleId: { type: String, unique: true, sparse: true },
  verified: { type: Boolean, default: false },
  sessionVersion: { type: Number, default: 0 },
  photo: { type: String, default: "" },
  folders: [String],
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);
