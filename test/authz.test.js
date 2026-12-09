import assert from "node:assert/strict";
import test from "node:test";
import jwt from "jsonwebtoken";
import { app } from "../src/app.js";
import { User } from "../src/models/index.js";

const TEST_SECRET = "test-secret-key-at-least-32-characters-long";

async function withServer(fn) {
  process.env.JWT_SECRET = process.env.JWT_SECRET || TEST_SECRET;
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const { port } = server.address();
  try {
    await fn(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test("Unauthenticated requests to protected routes return 401", async () => {
  await withServer(async (base) => {
    for (const [method, path] of [
      ["GET", "/api/auth/me"],
      ["POST", "/api/auth/change-password"],
      ["GET", "/api/dashboard"],
      ["GET", "/api/dashboard/hr"],
      ["GET", "/api/employees"],
      ["POST", "/api/employees"],
      ["GET", "/api/attendance/today"],
      ["GET", "/api/attendance"],
      ["GET", "/api/leave"],
      ["GET", "/api/leave/all"],
      ["GET", "/api/payslips"],
      ["GET", "/api/payslips/all"],
      ["GET", "/api/profile"],
      ["GET", "/api/alerts"],
      ["POST", "/api/announcements"],
      ["POST", "/api/holidays"],
    ]) {
      const res = await fetch(`${base}${path}`, { method });
      assert.equal(res.status, 401, `${method} ${path} should require auth`);
    }
  });
});

test("Employee role is blocked (403) from all HR-only routes", async (t) => {
  const originalFindById = User.findById;
  t.after(() => {
    User.findById = originalFindById;
  });

  User.findById = async () => ({
    _id: "507f1f77bcf86cd799439011",
    employeeId: "EMP101",
    role: "employee",
    active: true,
    name: "Test Employee",
  });

  process.env.JWT_SECRET = process.env.JWT_SECRET || TEST_SECRET;
  const empToken = jwt.sign({ id: "507f1f77bcf86cd799439011" }, process.env.JWT_SECRET);

  await withServer(async (base) => {
    const hrRoutes = [
      ["GET", "/api/dashboard/hr"],
      ["GET", "/api/attendance"],
      ["GET", "/api/employees"],
      ["GET", "/api/employees/EMP102"],
      ["POST", "/api/employees"],
      ["PATCH", "/api/employees/EMP102"],
      ["PATCH", "/api/employees/EMP102/photo"],
      ["PATCH", "/api/employees/EMP102/id-proofs/507f1f77bcf86cd799439012"],
      ["GET", "/api/leave/all"],
      ["PATCH", "/api/leave/507f1f77bcf86cd799439012"],
      ["GET", "/api/payslips/all"],
      ["POST", "/api/payslips"],
      ["PATCH", "/api/payslips/507f1f77bcf86cd799439012"],
      ["GET", "/api/alerts"],
      ["PATCH", "/api/alerts/507f1f77bcf86cd799439012"],
      ["POST", "/api/announcements"],
      ["DELETE", "/api/announcements/507f1f77bcf86cd799439012"],
      ["POST", "/api/holidays"],
      ["DELETE", "/api/holidays/507f1f77bcf86cd799439012"],
    ];

    for (const [method, path] of hrRoutes) {
      const res = await fetch(`${base}${path}`, {
        method,
        headers: {
          Authorization: `Bearer ${empToken}`,
          "Content-Type": "application/json",
        },
        body: method === "POST" || method === "PATCH" ? JSON.stringify({}) : undefined,
      });
      assert.equal(res.status, 403, `${method} ${path} should return 403 for employee`);
    }
  });
});
