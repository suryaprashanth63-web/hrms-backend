// Resets HR001's password without needing the old password.
// Usage (PowerShell): $env:HR_NEW_PASSWORD="YourStrongPassword"; node scripts/reset-hr-password.js
import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDb } from "../src/config/db.js";
import { User } from "../src/models/index.js";

const uri = process.env.MONGODB_URI;
const newPassword = process.env.HR_NEW_PASSWORD;

if (!uri?.startsWith("mongodb")) {
  console.error("MONGODB_URI is missing or invalid. Check your .env file.");
  process.exit(1);
}

if (typeof newPassword !== "string" || newPassword.length < 8) {
  console.error("Set HR_NEW_PASSWORD with at least 8 characters before running this script.");
  process.exit(1);
}

try {
  await connectDb(uri);
  const passwordHash = await bcrypt.hash(newPassword, 10);
  const result = await User.updateOne(
    { employeeId: "HR001", role: "hr" },
    { $set: { passwordHash, mustChangePassword: false } },
  );

  if (!result.matchedCount) {
    console.error("HR001 user was not found.");
    process.exitCode = 1;
  } else {
    console.log("HR001 password reset successfully.");
  }
} finally {
  await mongoose.disconnect();
}
