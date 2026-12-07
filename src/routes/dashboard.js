import { Router } from "express";
import { hrOnly } from "../middleware/auth.js";
import { Alert, Announcement, Attendance, Holiday, Leave, Payslip, User } from "../models/index.js";
import { dateKey, longDate, monthLabel, weekday, workingDays } from "../utils/index.js";

const router = Router();

// Employee app Home page
router.get("/", async (req, res) => {
  const { employeeId, createdAt } = req.user;
  const today = dateKey();
  const month = today.slice(0, 7);

  const [records, leaves, holidays, slip, announcements] = await Promise.all([
    Attendance.find({ employeeId, date: { $regex: `^${month}` } }),
    Leave.find({ employeeId, status: "Approved" }),
    Holiday.find().sort({ date: 1 }),
    Payslip.findOne({ employeeId, monthKey: month }),
    Announcement.find().sort({ createdAt: -1 }).limit(5),
  ]);

  // Absent = past working days this month with no check-in and no approved leave.
  // Counting starts from the first attendance record (or the day the account was created).
  const present = new Set(records.map((r) => r.date));
  const first = await Attendance.findOne({ employeeId }).sort({ date: 1 });
  const startedOn = first && first.date < dateKey(createdAt) ? first.date : dateKey(createdAt);
  const absent = workingDays(`${month}-01`, today, holidays.map((h) => h.date)).filter(
    (d) => d < today && d >= startedOn && !present.has(d) && !leaves.some((l) => l.fromDate <= d && d <= l.toDate),
  ).length;

  const next = holidays.find((h) => h.date >= today);

  res.json({
    leaveBalances: req.user.toObject().leaveBalances,
    monthlyAttendance: {
      monthLabel: monthLabel(month),
      present: records.length,
      absent,
      late: records.filter((r) => r.late).length,
    },
    salaryStatus: {
      monthLabel: monthLabel(month),
      status: slip?.status || "Pending",
      paymentDate: slip?.paymentDate || null,
    },
    nextHoliday: next
      ? { title: next.title, date: longDate(next.date), day: weekday(next.date), type: next.type }
      : null,
    announcements: announcements.map((a) => ({ id: String(a._id), title: a.title, date: a.date, summary: a.summary })),
  });
});

// HR panel dashboard
router.get("/hr", hrOnly, async (req, res) => {
  const today = dateKey();
  const employees = await User.find({ role: "employee", active: true });
  const ids = employees.map((e) => e.employeeId);
  const [records, onLeave, pendingLeaves, unseenAlerts] = await Promise.all([
    Attendance.find({ date: today, employeeId: { $in: ids } }),
    Leave.find({ status: "Approved", fromDate: { $lte: today }, toDate: { $gte: today }, employeeId: { $in: ids } }),
    Leave.countDocuments({ status: "Pending" }),
    Alert.countDocuments({ seen: false }),
  ]);
  const here = new Set(records.map((r) => r.employeeId));
  const away = new Set(onLeave.map((l) => l.employeeId).filter((id) => !here.has(id)));
  res.json({
    date: today,
    totalEmployees: ids.length,
    present: here.size,
    late: records.filter((r) => r.late).length,
    onLeave: away.size,
    notCheckedIn: ids.length - here.size - away.size,
    pendingLeaves,
    unseenAlerts,
  });
});

export default router;
