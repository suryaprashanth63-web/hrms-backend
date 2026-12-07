import bcrypt from "bcryptjs";
import { Router } from "express";
import rateLimit from "express-rate-limit";
import jwt from "jsonwebtoken";
import { auth } from "../middleware/auth.js";
import { User } from "../models/index.js";
import { HttpError, text } from "../utils/index.js";
import { profileView } from "../utils/views.js";

const router = Router();
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  skipSuccessfulRequests: true,
  message: { error: "Too many login attempts. Try again later." },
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

export default router;
