import bcrypt from "bcryptjs";
import { Router } from "express";
import { hrOnly } from "../middleware/auth.js";
import { User } from "../models/index.js";
import { HttpError, pick, text } from "../utils/index.js";
import { profileView } from "../utils/views.js";

const router = Router();
router.use(hrOnly);

const FIELDS = [
  "name", "designation", "department", "joiningDate", "reportingManager", "workLocation", "phone",
  "email", "address", "dateOfBirth", "bloodGroup", "emergencyContact", "leaveBalances", "active",
];

async function findEmployee(id) {
  const user = await User.findOne({ employeeId: String(id).toUpperCase() });
  if (!user) throw new HttpError(404, "Employee not found.");
  return user;
}

router.get("/", async (req, res) => {
  const users = await User.find({ role: "employee" }).sort({ employeeId: 1 });
  res.json(users.map(profileView));
});

router.get("/:employeeId", async (req, res) => res.json(profileView(await findEmployee(req.params.employeeId))));

router.post("/", async (req, res) => {
  const employeeId = text(req.body?.employeeId).toUpperCase();
  const password = req.body?.password;
  if (!employeeId || !text(req.body?.name)) throw new HttpError(400, "Employee ID and name are required.");
  if (typeof password !== "string" || password.length < 8) {
    throw new HttpError(400, "Password must be at least 8 characters.");
  }
  try {
    const user = await User.create({
      leaveBalances: [
        { type: "Casual Leave", available: 12, total: 12 },
        { type: "Sick Leave", available: 10, total: 10 },
        { type: "Earned Leave", available: 15, total: 15 },
      ],
      ...pick(req.body, FIELDS),
      employeeId,
      passwordHash: await bcrypt.hash(password, 10),
      mustChangePassword: true,
      idCardVerificationCode: `QR-VER-${employeeId}-${Math.floor(1000 + Math.random() * 9000)}`,
    });
    res.status(201).json(profileView(user));
  } catch (err) {
    if (err.code === 11000) throw new HttpError(409, "This Employee ID already exists.");
    throw err;
  }
});

router.patch("/:employeeId", async (req, res) => {
  const user = await findEmployee(req.params.employeeId);
  user.set(pick(req.body, FIELDS));
  await user.save();
  res.json(profileView(user));
});

router.patch("/:employeeId/photo", async (req, res) => {
  const user = await findEmployee(req.params.employeeId);
  if (!user.photo.pendingUri) throw new HttpError(409, "No photo is waiting for approval.");
  const approve = req.body?.approve === true;
  if (approve) user.photo.approvedUri = user.photo.pendingUri;
  user.photo.pendingUri = null;
  user.photo.approvalStatus = approve ? "approved" : "rejected";
  await user.save();
  res.json(profileView(user));
});

router.patch("/:employeeId/id-proofs/:proofId", async (req, res) => {
  const user = await findEmployee(req.params.employeeId);
  const proof = user.idProofs.id(req.params.proofId);
  if (!proof) throw new HttpError(404, "ID proof not found.");
  if (!["Verified", "Rejected", "Pending"].includes(req.body?.status)) throw new HttpError(400, "Invalid status.");
  proof.status = req.body.status;
  await user.save();
  res.json(profileView(user));
});

export default router;
