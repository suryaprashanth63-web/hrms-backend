# HRMS backend

## Run
1. npm install
2. Copy .env.example to .env and fill in MONGODB_URI and JWT_SECRET
3. npm run seed   (adds demo data, once)
4. npm start

Demo logins: HR001 / hradmin123, EMP101 or EMP102 / password123.
These are for demo only. Do not use them with real staff data.

## APIs (all start with /api; all except login and health need "Authorization: Bearer <token>")
Auth:       POST /auth/login, GET /auth/me
Attendance: GET /attendance/today, GET /attendance/history, POST /attendance/check-in, POST /attendance/check-out
            body: { "location": { "status": "captured|denied|gps_off|timeout", "latitude", "longitude", "accuracy" } }
            HR: GET /attendance?date=YYYY-MM-DD
Leave:      GET /leave, POST /leave   HR: GET /leave/all, PATCH /leave/:id
Payslips:   GET /payslips   HR: GET /payslips/all, POST /payslips, PATCH /payslips/:id
Profile:    GET /profile, POST /profile/photo
Home:       GET /dashboard   HR: GET /dashboard/hr
HR only:    /employees, /alerts, POST and DELETE for /announcements and /holidays
