# HRMS Backend

Express 5 + Mongoose 8 backend for the HRMS mobile app (`hrms-app`) and Web HR Panel.

## Live Deployment (Render)
- **Status & Endpoints**: https://hrms-backend-crzb.onrender.com/
- **Web HR Panel**: https://hrms-backend-crzb.onrender.com/hr
- **Health Check**: https://hrms-backend-crzb.onrender.com/api/health
- **API Base URL**: https://hrms-backend-crzb.onrender.com/api

## Local Setup
1. Install dependencies:
   ```powershell
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in:
   - `MONGODB_URI` (your MongoDB connection string)
   - `JWT_SECRET` (at least 32 random characters)
   - `OFFICE_START` (default `09:30`)
   - `HR_ADMIN_PASSWORD` (at least 8 characters, required only when seeding an empty database)
3. Seed demo data (optional, runs only if the database has no users):
   ```powershell
   npm run seed
   ```
4. Start the server:
   ```powershell
   npm start
   ```

Demo employee logins seeded by `scripts/seed.js`: `EMP101` / `password123`, `EMP102` / `password123`. For `HR001`, use the `HR_ADMIN_PASSWORD` you set (and change it via `POST /api/auth/change-password` or the **Change Password** tab in `/hr`).

## APIs
All routes start with `/api`; all except `/api/health` and `/api/auth/login` require `Authorization: Bearer <token>`.

- **Auth**: `POST /auth/login`, `GET /auth/me`, `POST /auth/change-password`
- **Attendance**: `GET /attendance/today`, `GET /attendance/history`, `POST /attendance/check-in`, `POST /attendance/check-out` (`{ "location": { "status": "captured|denied|gps_off|timeout", "latitude", "longitude", "accuracy" } }`), HR: `GET /attendance?date=YYYY-MM-DD`
- **Leave**: `GET /leave`, `POST /leave`, HR: `GET /leave/all`, `PATCH /leave/:id`
- **Payslips**: `GET /payslips`, HR: `GET /payslips/all`, `POST /payslips`, `PATCH /payslips/:id`
- **Profile**: `GET /profile`, `POST /profile/photo`
- **Dashboard**: `GET /dashboard`, HR: `GET /dashboard/hr`
- **HR Management**: `/employees`, `/alerts`, `POST`/`DELETE` `/announcements` and `/holidays`
