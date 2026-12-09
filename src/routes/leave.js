import { Router } from "express";
import { hrOnly } from "../middleware/auth.js";
import { Holiday, Leave, User } from "../models/index.js";
import { HttpError, isDateKey, text, workingDays } from "../utils/index.js";
import { leaveView } from "../utils/views.js";

const router = Router();

async function leaveData(user) {
  const fresh = await User.findById(user._id);
  const requests = await Leave.find({ employeeId: fresh.employeeId }).sort({ createdAt: -1 });
  return { balances: fresh.toObject().leaveBalances, requests: requests.map(leaveView) };
}

router.get("/", async (req, res) => res.json(await leaveData(req.user)));

router.post("/", async (req, res) => {
  const type = text(req.body?.type);
  const reason = text(req.body?.reason);
  const { fromDate, toDate } = req.body || {};
  const balance = req.user.leaveBalances.find((b) => b.type === type);

  if (!balance) throw new HttpError(400, "Please select a leave type.");
  if (!isDateKey(fromDate)) throw new HttpError(400, "From Date must use YYYY-MM-DD format.");
  if (!isDateKey(toDate)) throw new HttpError(400, "To Date must use YYYY-MM-DD format.");
  if (fromDate > toDate) throw new HttpError(400, "From Date cannot be after To Date.");
  if (reason.length < 4) throw new HttpError(400, "Please enter a brief reason (at least 4 characters).");

  const holidays = (await Holiday.find()).map((h) => h.date);
  const days = workingDays(fromDate, toDate, holidays).length;
  if (!days) throw new HttpError(400, "Those dates are all weekends or holidays.");
  if (days > balance.available) throw new HttpError(400, `Only ${balance.available} days of ${type} left.`);

  const overlap = await Leave.exists({
    employeeId: req.user.employeeId,
    status: { $in: ["Pending", "Approved"] },
    fromDate: { $lte: toDate },
    toDate: { $gte: fromDate },
  });
  if (overlap) throw new HttpError(409, "You already have leave for some of these dates.");

  await Leave.create({ employeeId: req.user.employeeId, type, fromDate, toDate, days, reason });
  res.status(201).json(await leaveData(req.user));
});

// HR: see all requests, then approve or reject
router.get("/all", hrOnly, async (req, res) => {
  const [requests, users] = await Promise.all([Leave.find().sort({ createdAt: -1 }), User.find()]);
  const names = Object.fromEntries(users.map((u) => [u.employeeId, u.name]));
  res.json(requests.map((r) => ({ ...leaveView(r), name: names[r.employeeId] })));
});

router.patch("/:id", hrOnly, async (req, res) => {
  const status = req.body?.status;
  if (!["Approved", "Rejected"].includes(status)) throw new HttpError(400, "Status must be Approved or Rejected.");

  const request = await Leave.findOneAndUpdate(
    { _id: req.params.id, status: "Pending" },
    { status, decidedBy: req.user.employeeId },
    { new: true },
  );
  if (!request) throw new HttpError(409, "This request was not found or is already decided.");

  if (status === "Approved") {
    // Reduce the balance only if enough days are still left
    const employee = await User.findOne({ employeeId: request.employeeId });
    const i = employee ? employee.leaveBalances.findIndex((x) => x.type === request.type) : -1;
    if (i < 0) {
      await Leave.updateOne({ _id: request._id }, { status: "Pending", decidedBy: null });
      throw new HttpError(409, "Leave balance type not found for employee.");
    }
    const available = `leaveBalances.${i}.available`;
    const result = await User.updateOne(
      { _id: employee._id, [available]: { $gte: request.days } },
      { $inc: { [available]: -request.days } },
    );
    if (!result.modifiedCount) {
      await Leave.updateOne({ _id: request._id }, { status: "Pending", decidedBy: null });
      throw new HttpError(409, "Not enough leave balance.");
    }
  }
  res.json(leaveView(request));
});

export default router;
