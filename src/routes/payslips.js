import { Router } from "express";
import { hrOnly } from "../middleware/auth.js";
import { Payslip, User } from "../models/index.js";
import { HttpError, dateKey, longDate, pick, text } from "../utils/index.js";
import { payslipView } from "../utils/views.js";

const router = Router();
const AMOUNTS = ["basic", "hra", "allowances", "pf", "tax", "otherDeductions"];

router.get("/", async (req, res) => {
  const slips = await Payslip.find({ employeeId: req.user.employeeId }).sort({ monthKey: -1 });
  res.json(slips.map(payslipView));
});

router.get("/all", hrOnly, async (req, res) => {
  const slips = await Payslip.find().sort({ monthKey: -1, employeeId: 1 });
  res.json(slips.map(payslipView));
});

router.post("/", hrOnly, async (req, res) => {
  const employeeId = text(req.body?.employeeId).toUpperCase();
  const monthKey = text(req.body?.monthKey);
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(monthKey)) throw new HttpError(400, "Month must be like 2026-12.");
  if (!(await User.exists({ employeeId }))) throw new HttpError(404, "Employee not found.");
  try {
    const slip = await Payslip.create({ employeeId, monthKey, ...pick(req.body, AMOUNTS) });
    res.status(201).json(payslipView(slip));
  } catch (err) {
    if (err.code === 11000) throw new HttpError(409, "Payslip for this month already exists.");
    throw err;
  }
});

router.patch("/:id", hrOnly, async (req, res) => {
  const update = pick(req.body, AMOUNTS);
  const { status } = req.body || {};
  if (status !== undefined) {
    if (!["Paid", "Pending"].includes(status)) throw new HttpError(400, "Status must be Paid or Pending.");
    update.status = status;
    update.paymentDate = status === "Paid" ? longDate(dateKey()) : null;
  }
  const slip = await Payslip.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
  if (!slip) throw new HttpError(404, "Payslip not found.");
  res.json(payslipView(slip));
});

export default router;
