// Alerts, announcements and holidays
import { Router } from "express";
import { hrOnly } from "../middleware/auth.js";
import { Alert, Announcement, Holiday } from "../models/index.js";
import { HttpError, dateKey, isDateKey, longDate, text } from "../utils/index.js";

const router = Router();

router.get("/alerts", hrOnly, async (req, res) => res.json(await Alert.find().sort({ createdAt: -1 }).limit(100)));

router.patch("/alerts/:id", hrOnly, async (req, res) => {
  const alert = await Alert.findByIdAndUpdate(req.params.id, { seen: true }, { new: true });
  if (!alert) throw new HttpError(404, "Alert not found.");
  res.json(alert);
});

router.get("/announcements", async (req, res) => res.json(await Announcement.find().sort({ createdAt: -1 })));

router.post("/announcements", hrOnly, async (req, res) => {
  const title = text(req.body?.title);
  const summary = text(req.body?.summary);
  if (!title || !summary) throw new HttpError(400, "Title and summary are required.");
  res.status(201).json(await Announcement.create({ title, summary, date: longDate(dateKey()) }));
});

router.delete("/announcements/:id", hrOnly, async (req, res) => {
  await Announcement.findByIdAndDelete(req.params.id);
  res.status(204).end();
});

router.get("/holidays", async (req, res) => res.json(await Holiday.find().sort({ date: 1 })));

router.post("/holidays", hrOnly, async (req, res) => {
  const title = text(req.body?.title);
  const { date } = req.body || {};
  if (!title || !isDateKey(date)) throw new HttpError(400, "Title and date (YYYY-MM-DD) are required.");
  res.status(201).json(await Holiday.create({ title, date, type: text(req.body?.type) || "Public Holiday" }));
});

router.delete("/holidays/:id", hrOnly, async (req, res) => {
  await Holiday.findByIdAndDelete(req.params.id);
  res.status(204).end();
});

export default router;
