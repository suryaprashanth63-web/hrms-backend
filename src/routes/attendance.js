import { Router } from "express";
import { hrOnly } from "../middleware/auth.js";
import { Alert, Attendance, User } from "../models/index.js";
import { HttpError, clock24, dateKey, isDateKey, longDate, timeText } from "../utils/index.js";
import { attendanceView } from "../utils/views.js";

const router = Router();
const REASONS = { denied: "permission denied", gps_off: "GPS off", timeout: "timed out" };

function readLocation(body) {
  const { status, latitude, longitude, accuracy } = body?.location || {};
  const empty = { latitude: null, longitude: null, accuracy: null };
  if (status === "captured") {
    const valid =
      Number.isFinite(latitude) && Math.abs(latitude) <= 90 &&
      Number.isFinite(longitude) && Math.abs(longitude) <= 180;
    if (!valid) throw new HttpError(400, "Location coordinates are not valid.");
    return { status, latitude, longitude, accuracy: Number.isFinite(accuracy) ? accuracy : null };
  }
  if (!REASONS[status]) throw new HttpError(400, "Location status is missing.");
  return { status, ...empty };
}

async function alertIfMissing(user, location, kind, at) {
  if (location.status === "captured") return;
  const action = kind === "IN" ? "checked in" : "checked out";
  await Alert.create({
    employeeId: user.employeeId,
    employeeName: user.name,
    type: `CHECK_${kind}_LOCATION_MISSING`,
    reason: location.status,
    message: `${user.name} (ID: ${user.employeeId}) ${action} on ${longDate(dateKey(at))} at ${timeText(at)}, but location was not captured. Reason: ${REASONS[location.status]}.`,
  });
}

router.get("/today", async (req, res) => {
  const record = await Attendance.findOne({ employeeId: req.user.employeeId, date: dateKey() });
  res.json(attendanceView(record));
});

router.get("/history", async (req, res) => {
  const records = await Attendance.find({ employeeId: req.user.employeeId }).sort({ date: -1 }).limit(60);
  res.json(records.map(attendanceView));
});

router.post("/check-in", async (req, res) => {
  const location = readLocation(req.body);
  const now = new Date();
  let record;
  try {
    record = await Attendance.create({
      employeeId: req.user.employeeId,
      date: dateKey(now),
      checkInAt: now,
      checkInLocation: location,
      late: clock24(now) > (process.env.OFFICE_START || "09:30"),
    });
  } catch (err) {
    if (err.code === 11000) throw new HttpError(409, "Already checked in for today.");
    throw err;
  }
  await alertIfMissing(req.user, location, "IN", now);
  res.status(201).json(attendanceView(record));
});

router.post("/check-out", async (req, res) => {
  const location = readLocation(req.body);
  const now = new Date();
  const filter = { employeeId: req.user.employeeId, date: dateKey(now) };
  const record = await Attendance.findOneAndUpdate(
    { ...filter, checkOutAt: null },
    { checkOutAt: now, checkOutLocation: location },
    { new: true },
  );
  if (!record) {
    const exists = await Attendance.exists(filter);
    throw new HttpError(409, exists ? "Already checked out for today." : "Cannot check out before checking in.");
  }
  await alertIfMissing(req.user, location, "OUT", now);
  res.json(attendanceView(record));
});

// HR: everyone's attendance for one date
router.get("/", hrOnly, async (req, res) => {
  const date = isDateKey(req.query.date) ? req.query.date : dateKey();
  const [records, users] = await Promise.all([
    Attendance.find({ date }),
    User.find({ role: "employee" }),
  ]);
  const names = Object.fromEntries(users.map((u) => [u.employeeId, u.name]));
  res.json(records.map((r) => ({ ...attendanceView(r), name: names[r.employeeId] })));
});

export default router;
