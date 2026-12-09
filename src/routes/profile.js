import { Router } from "express";
import { HttpError } from "../utils/index.js";
import { profileView } from "../utils/views.js";

const router = Router();

router.get("/", (req, res) => res.json(profileView(req.user)));

// The app sends the photo as a "data:image/jpeg;base64,..." text
router.post("/photo", async (req, res) => {
  const image = req.body?.image;
  if (typeof image !== "string" || !/^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(image)) {
    throw new HttpError(400, "Please send a JPG or PNG photo.");
  }
  if (image.length > 2_000_000) throw new HttpError(413, "Photo is too large. Use a smaller one.");
  req.user.photo.pendingUri = image;
  req.user.photo.approvalStatus = "pending_hr_approval";
  await req.user.save();
  res.json(profileView(req.user));
});

export default router;
