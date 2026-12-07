import cors from "cors";
import express from "express";
import { auth } from "./middleware/auth.js";
import attendance from "./routes/attendance.js";
import authRoutes from "./routes/auth.js";
import company from "./routes/company.js";
import dashboard from "./routes/dashboard.js";
import employees from "./routes/employees.js";
import leave from "./routes/leave.js";
import payslips from "./routes/payslips.js";
import profile from "./routes/profile.js";
import { renderHrPage } from "./utils/hrPage.js";
import { renderStatusPage } from "./utils/statusPage.js";

export const app = express();
app.set("trust proxy", 1);
app.use(cors());
app.use(express.json({ limit: "3mb" }));

app.get("/", (req, res) => res.type("html").send(renderStatusPage()));
app.get("/hr", (req, res) => res.type("html").send(renderHrPage()));
app.get("/api/health", (req, res) => res.json({ ok: true }));
app.use("/api/auth", authRoutes);

app.use("/api", auth); // everything below needs a login
app.use("/api/attendance", attendance);
app.use("/api/leave", leave);
app.use("/api/payslips", payslips);
app.use("/api/profile", profile);
app.use("/api/employees", employees);
app.use("/api/dashboard", dashboard);
app.use("/api", company);

app.use((req, res) => res.status(404).json({ error: "Not found." }));

app.use((err, req, res, next) => {
  if (err.name === "CastError" || err.name === "ValidationError") {
    return res.status(400).json({ error: "Some of the details are not valid." });
  }
  const status = err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({ error: status === 500 ? "Something went wrong on the server." : err.message });
});
