import jwt from "jsonwebtoken";
import { User } from "../models/index.js";
import { HttpError } from "../utils/index.js";

export async function auth(req, res, next) {
  const token = (req.headers.authorization || "").replace(/^Bearer /, "");
  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
  } catch {
    throw new HttpError(401, "Please log in again.");
  }
  const user = await User.findById(payload.id);
  if (!user || !user.active) throw new HttpError(401, "Account not available.");
  req.user = user;
  next();
}

export function hrOnly(req, res, next) {
  if (req.user.role !== "hr") throw new HttpError(403, "Only HR can do this.");
  next();
}
