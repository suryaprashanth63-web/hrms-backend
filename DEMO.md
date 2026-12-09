# HRMS Demo Guide

## Live Links
- **Web HR Panel**: https://hrms-backend-crzb.onrender.com/hr
- **API Health Check**: https://hrms-backend-crzb.onrender.com/api/health
- **Backend Status & Endpoints**: https://hrms-backend-crzb.onrender.com/

## Android App (APK)
- **Where to get the APK**: Download the latest `preview` Android build from your Expo EAS project builds page (`https://expo.dev` → **hrms-app** → **Builds**, or the direct `.apk` link printed by `npx eas-cli@latest build -p android --profile preview`).

### How to install on Android
1. Open the APK download link on your Android phone and download the `.apk` file.
2. When Android asks, tap **Settings** and allow **Install unknown apps** for your browser (or Files app).
3. Tap **Install**.
4. Open **HRMS Portal**.

---

## Demo Logins
| Role | Employee ID | Password |
| :--- | :--- | :--- |
| **HR Admin** | `HR001` | ask Surya |
| **Employee 1** | `EMP101` | `password123` |
| **Employee 2** | `EMP102` | `password123` |

*(If the free Render server has been idle, the first login may show **"Waking up the server, please wait…"** for ~30–50 seconds.)*

---

## 5-Minute Demo Script

1. **Sign in to the HR Panel (Laptop)**
   - Open `https://hrms-backend-crzb.onrender.com/hr`.
   - Sign in as `HR001` (ask Surya for password).
   - Briefly show the live summary cards (**Employees**, **Present Today**, **Pending Leaves**, **Unseen Alerts**).

2. **Add an Employee & Payslip (HR Panel)**
   - Open **Employees & Approvals** → fill in **Add Employee** (for example `EMP103`, name, 8+ char password, designation, department) → click **Create Employee**.
   - Open **Payslips** → create a payslip for `EMP103` (or `EMP101`) for the current month (`YYYY-MM`) and click **Mark Paid**.

3. **Employee Logs In & Checks In with GPS (Phone)**
   - Open **HRMS Portal** on the Android phone (works over mobile data or any Wi-Fi).
   - Log in with the newly created employee (or `EMP101` / `password123`).
   - Tap **Check In** and allow **Location** when prompted.

4. **Verify Live Attendance & Google Maps Link (HR Panel)**
   - In `/hr` → **Overview & Attendance**, click **Refresh**.
   - Show the live check-in time and click the **Map (lat, lng)** link to open the employee's exact check-in coordinates on Google Maps.
   - *(Optional)* Test **Check Out** or another employee check-in with location **Denied** to show the automatic warning appear under **Alerts, News & Holidays**.

5. **Apply & Approve Leave (App ↔ HR Panel)**
   - In the app, open **Apply Leave**, pick a weekday range, enter a reason, and submit.
   - In `/hr` → **Leave Requests**, click **Refresh** and click **Approve**.
   - In the app, return to **Home** and open **Payslip** to confirm the updated leave balance and **Paid** payslip appear immediately.
