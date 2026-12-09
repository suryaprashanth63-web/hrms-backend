// Turns database records into the same shapes the app's services already use.
import { monthLabel, timeText } from "./index.js";

export const COMPANY = {
  companyName: "Northstar Systems Pvt. Ltd.",
  companyTagline: "Employee Identity & Attendance",
  idCardValidTill: "31 Dec 2027",
};

export function profileView(user) {
  const { _id, __v, passwordHash, createdAt, updatedAt, idProofs = [], ...rest } = user.toObject();
  return {
    ...rest,
    mustChangePassword: Boolean(rest.mustChangePassword),
    idProofs: idProofs.map(({ _id: id, ...p }) => ({ id: String(id), ...p })),
    ...COMPANY,
  };
}

export const attendanceView = (r) =>
  r && {
    employeeId: r.employeeId,
    date: r.date,
    checkInTime: timeText(r.checkInAt),
    checkOutTime: timeText(r.checkOutAt),
    checkInAt: r.checkInAt,
    checkOutAt: r.checkOutAt,
    checkInLocation: r.checkInLocation,
    checkOutLocation: r.checkOutLocation,
    late: r.late,
  };

export const leaveView = (l) => ({
  id: String(l._id),
  employeeId: l.employeeId,
  type: l.type,
  fromDate: l.fromDate,
  toDate: l.toDate,
  days: l.days,
  reason: l.reason,
  status: l.status,
});

export function payslipView(p) {
  const grossEarnings = p.basic + p.hra + p.allowances;
  const totalDeductions = p.pf + p.tax + p.otherDeductions;
  return {
    id: String(p._id),
    employeeId: p.employeeId,
    monthKey: p.monthKey,
    monthLabel: monthLabel(p.monthKey),
    status: p.status,
    paymentDate: p.paymentDate,
    basic: p.basic,
    hra: p.hra,
    allowances: p.allowances,
    pf: p.pf,
    tax: p.tax,
    otherDeductions: p.otherDeductions,
    grossEarnings,
    totalDeductions,
    takeHomePay: grossEarnings - totalDeductions,
  };
}
