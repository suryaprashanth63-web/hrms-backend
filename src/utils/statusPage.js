import mongoose from "mongoose";
import { COMPANY } from "./views.js";

const ENDPOINTS = [
  ["GET", "/api/health", "Public", "Server health check"],
  ["POST", "/api/auth/login", "Public", "Login with employeeId & password"],
  ["GET", "/api/auth/me", "Auth", "Current logged-in user profile"],
  ["POST", "/api/auth/change-password", "Auth", "Change current user password"],
  ["GET", "/api/dashboard", "Auth", "Employee home summary"],
  ["GET", "/api/dashboard/hr", "HR", "HR overview counts"],
  ["GET", "/api/attendance/today", "Auth", "Today's check-in/out status"],
  ["GET", "/api/attendance/history", "Auth", "Recent attendance records"],
  ["POST", "/api/attendance/check-in", "Auth", "Mark check-in with location"],
  ["POST", "/api/attendance/check-out", "Auth", "Mark check-out with location"],
  ["GET", "/api/attendance?date=YYYY-MM-DD", "HR", "All employees attendance for date"],
  ["GET", "/api/leave", "Auth", "Leave balances and requests"],
  ["POST", "/api/leave", "Auth", "Apply for leave"],
  ["GET", "/api/leave/all", "HR", "All leave requests"],
  ["PATCH", "/api/leave/:id", "HR", "Approve or reject leave request"],
  ["GET", "/api/payslips", "Auth", "Employee payslips"],
  ["GET", "/api/payslips/all", "HR", "All payslips"],
  ["POST", "/api/payslips", "HR", "Create payslip"],
  ["PATCH", "/api/payslips/:id", "HR", "Update payslip or mark Paid"],
  ["GET", "/api/profile", "Auth", "Profile details"],
  ["POST", "/api/profile/photo", "Auth", "Upload profile photo for HR approval"],
  ["GET", "/api/employees", "HR", "List all employees"],
  ["POST", "/api/employees", "HR", "Create employee"],
  ["PATCH", "/api/employees/:employeeId", "HR", "Update employee details"],
  ["GET", "/api/alerts", "HR", "Location-missing alerts"],
  ["GET", "/api/announcements", "Auth", "Company announcements"],
  ["GET", "/api/holidays", "Auth", "Holiday calendar"],
];

/** Render a lightweight HTML status and endpoint directory page for GET /. */
export function renderStatusPage() {
  const dbConnected = mongoose.connection.readyState === 1;
  const rows = ENDPOINTS.map(
    ([method, path, access, desc]) =>
      `<tr><td><code>${method}</code></td><td><code>${path}</code></td><td>${access}</td><td>${desc}</td></tr>`,
  ).join("");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>HRMS Backend Status</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; max-width: 900px; margin: 32px auto; padding: 0 16px; color: #111827; background: #f9fafb; }
    .card { background: #fff; border: 1px solid #e5e7eb; border-radius: 10px; padding: 20px; margin-bottom: 20px; }
    .badge { display: inline-block; padding: 4px 10px; border-radius: 999px; font-size: 13px; font-weight: 600; }
    .ok { background: #dcfce7; color: #166534; }
    .err { background: #fee2e2; color: #991b1b; }
    table { width: 100%; border-collapse: collapse; font-size: 14px; }
    th, td { text-align: left; padding: 8px 10px; border-bottom: 1px solid #e5e7eb; }
    th { color: #4b5563; font-weight: 600; }
    code { background: #f3f4f6; padding: 2px 6px; border-radius: 4px; font-size: 13px; }
    button { background: #111827; color: #fff; border: 0; border-radius: 6px; padding: 8px 14px; cursor: pointer; font-size: 14px; }
    pre { background: #111827; color: #f9fafb; padding: 12px; border-radius: 6px; overflow-x: auto; display: none; }
  </style>
</head>
<body>
  <div class="card">
    <h1 style="margin-top:0">${COMPANY.companyName} — HRMS Backend</h1>
    <p>
      <span class="badge ok">Server Running</span>
      <span class="badge ${dbConnected ? "ok" : "err"}">MongoDB ${dbConnected ? "Connected" : "Disconnected"}</span>
    </p>
    <p>API Base URL: <code>/api</code> &middot; <a href="/api/health">/api/health</a> &middot; <a href="/hr">Open HR Panel (/hr)</a></p>
    <button type="button" onclick="checkHealth()">Test /api/health</button>
    <pre id="health-out"></pre>
  </div>
  <div class="card">
    <h2 style="margin-top:0">Available Endpoints</h2>
    <table>
      <thead><tr><th>Method</th><th>Path</th><th>Access</th><th>Description</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
  </div>
  <script>
    async function checkHealth() {
      const el = document.getElementById("health-out");
      el.style.display = "block";
      try {
        const res = await fetch("/api/health");
        el.textContent = "HTTP " + res.status + "\\n" + JSON.stringify(await res.json(), null, 2);
      } catch (e) {
        el.textContent = "Error: " + e.message;
      }
    }
  </script>
</body>
</html>`;
}
