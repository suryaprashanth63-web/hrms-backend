// Adds made-up demo data. Runs only on an empty database.
import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDb } from "../src/config/db.js";
import { Announcement, Holiday, Leave, Payslip, User } from "../src/models/index.js";
import { workingDays } from "../src/utils/index.js";
import { employees } from "./demoData.js";

await connectDb(process.env.MONGODB_URI);
await Promise.all(Object.values(mongoose.models).map((m) => m.init()));

if (await User.countDocuments()) {
  console.log("The database already has users. Nothing was changed.");
} else {
  const hrPassword = process.env.HR_ADMIN_PASSWORD;
  if (!hrPassword || hrPassword.length < 8) {
    console.error("Set HR_ADMIN_PASSWORD (at least 8 characters) in .env before running seed.");
    process.exit(1);
  }
  const hash = (p) => bcrypt.hash(p, 10);
  await User.create({
    employeeId: "HR001", role: "hr", name: "HR Admin", designation: "HR Manager",
    department: "Human Resources", passwordHash: await hash(hrPassword),
  });

  for (const { password, leaveRequests, payslips, idProofs, ...e } of employees) {
    await User.create({
      ...e,
      passwordHash: await hash(password),
      idProofs: idProofs.map(({ id, ...p }) => p),
    });
    for (const { id, ...r } of leaveRequests) {
      await Leave.create({ ...r, employeeId: e.employeeId, days: workingDays(r.fromDate, r.toDate).length });
    }
    await Payslip.create(payslips.map((p) => ({ ...p, employeeId: e.employeeId })));
  }

  await Holiday.create({ title: "Christmas Day", date: "2026-12-25", type: "Public Holiday" });
  await Announcement.create([
    { title: "Year-End Townhall & Team Lunch", date: "18 Dec 2026", summary: "Join the leadership townhall at 3:30 PM followed by floor lunch." },
    { title: "Q4 Tax Declaration Window Open", date: "02 Dec 2026", summary: "Submit investment proofs in the HR portal before 20 Dec 2026." },
  ]);
  console.log("Demo data added. HR account HR001 uses HR_ADMIN_PASSWORD. Employees: EMP101 or EMP102 / password123");
}
await mongoose.disconnect();
