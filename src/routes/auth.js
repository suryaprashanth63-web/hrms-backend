import bcrypt from "bcryptjs";
import { Router } from "express";
import rateLimit, { ipKeyGenerator } from "express-rate-limit";
import jwt from "jsonwebtoken";
import { auth } from "../middleware/auth.js";
import { User } from "../models/index.js";
import { HttpError, text } from "../utils/index.js";
import { profileView } from "../utils/views.js";

const router = Router();
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: "draft-8",
  keyGenerator: (req) => {
    const id = text(req.body?.employeeId).toUpperCase() || "UNKNOWN";
    return `${id}:${ipKeyGenerator(req.ip || "")}`;
  },
  handler: (req, res) => {
    const reset = req.rateLimit?.resetTime;
    const mins = reset ? Math.max(1, Math.ceil((reset.getTime() - Date.now()) / 60000)) : 15;
    res.status(429).json({
      error: `Too many attempts, try again in ${mins} minute${mins === 1 ? "" : "s"}`,
      retryAfterMinutes: mins,
    });
  },
});

router.post("/login", limiter, async (req, res) => {
  const employeeId = text(req.body?.employeeId).toUpperCase();
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  const user = await User.findOne({ employeeId }).select("+passwordHash");
  if (!user || !user.active || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new HttpError(401, "Invalid Employee ID or Password.");
  }
  const token = jwt.sign({ id: String(user._id) }, process.env.JWT_SECRET, { expiresIn: "12h" });
  res.json({ token, user: profileView(user) });
});

router.get("/me", auth, (req, res) => res.json(profileView(req.user)));

router.post("/change-password", auth, async (req, res) => {
  const currentPassword = typeof req.body?.currentPassword === "string" ? req.body.currentPassword : "";
  const newPassword = typeof req.body?.newPassword === "string" ? req.body.newPassword : "";

  if (!currentPassword || newPassword.length < 8) {
    throw new HttpError(400, "Current password and a new password (at least 8 characters) are required.");
  }
  if (newPassword === currentPassword) {
    throw new HttpError(400, "New password must be different from your current password.");
  }

  const user = await User.findById(req.user._id).select("+passwordHash");
  if (!user || !(await bcrypt.compare(currentPassword, user.passwordHash))) {
    throw new HttpError(401, "Current password is incorrect.");
  }

  user.passwordHash = await bcrypt.hash(newPassword, 10);
  user.mustChangePassword = false;
  await user.save();
  res.json({ ok: true, message: "Password updated." });
});

export default router;
