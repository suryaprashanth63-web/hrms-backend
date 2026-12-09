import mongoose from "mongoose";

const { Schema, model } = mongoose;
const opts = { timestamps: true };

const userSchema = new Schema(
  {
    employeeId: { type: String, required: true, unique: true, uppercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ["employee", "hr"], default: "employee" },
    active: { type: Boolean, default: true },
    mustChangePassword: { type: Boolean, default: false },
    name: { type: String, required: true },
    designation: String,
    department: String,
    joiningDate: String,
    reportingManager: String,
    workLocation: String,
    phone: String,
    email: String,
    address: String,
    dateOfBirth: String,
    bloodGroup: String,
    emergencyContact: { name: String, relationship: String, phone: String },
    photo: {
      approvedUri: { type: String, default: null },
      pendingUri: { type: String, default: null },
      approvalStatus: { type: String, default: "none" },
    },
    idCardVerificationCode: String,
    idProofs: [
      {
        type: { type: String, enum: ["Aadhaar", "PAN"] },
        maskedNumber: String,
        status: { type: String, enum: ["Pending", "Verified", "Rejected"], default: "Pending" },
      },
    ],
    leaveBalances: [{ _id: false, type: { type: String }, available: Number, total: Number }],
  },
  opts,
);

const locationSchema = new Schema(
  {
    status: { type: String, enum: ["captured", "denied", "gps_off", "timeout"] },
    latitude: Number,
    longitude: Number,
    accuracy: Number,
  },
  { _id: false },
);

const attendanceSchema = new Schema(
  {
    employeeId: { type: String, required: true },
    date: { type: String, required: true },
    checkInAt: { type: Date, required: true },
    checkOutAt: { type: Date, default: null },
    checkInLocation: { type: locationSchema, default: null },
    checkOutLocation: { type: locationSchema, default: null },
    late: { type: Boolean, default: false },
  },
  opts,
);
attendanceSchema.index({ employeeId: 1, date: 1 }, { unique: true });

const leaveSchema = new Schema(
  {
    employeeId: { type: String, required: true, index: true },
    type: { type: String, required: true },
    fromDate: String,
    toDate: String,
    days: Number,
    reason: String,
    status: { type: String, enum: ["Pending", "Approved", "Rejected"], default: "Pending" },
    decidedBy: String,
  },
  opts,
);

const money = { type: Number, default: 0, min: 0 };
const payslipSchema = new Schema(
  {
    employeeId: { type: String, required: true },
    monthKey: { type: String, required: true },
    status: { type: String, enum: ["Paid", "Pending"], default: "Pending" },
    paymentDate: { type: String, default: null },
    basic: money,
    hra: money,
    allowances: money,
    pf: money,
    tax: money,
    otherDeductions: money,
  },
  opts,
);
payslipSchema.index({ employeeId: 1, monthKey: 1 }, { unique: true });

const alertSchema = new Schema(
  {
    employeeId: String,
    employeeName: String,
    type: { type: String },
    reason: String,
    message: String,
    seen: { type: Boolean, default: false },
  },
  opts,
);

const announcementSchema = new Schema({ title: String, date: String, summary: String }, opts);
const holidaySchema = new Schema({ title: String, date: String, type: { type: String } }, opts);

export const User = model("User", userSchema);
export const Attendance = model("Attendance", attendanceSchema);
export const Leave = model("Leave", leaveSchema);
export const Payslip = model("Payslip", payslipSchema);
export const Alert = model("Alert", alertSchema);
export const Announcement = model("Announcement", announcementSchema);
export const Holiday = model("Holiday", holidaySchema);
