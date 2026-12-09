import { COMPANY } from "./views.js";

/** Render the standalone Web HR Admin Panel served at GET /hr. */
export function renderHrPage() {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>HR Panel — ${COMPANY.companyName}</title>
  <style>
    :root { --bg:#f8fafc; --card:#fff; --border:#e2e8f0; --text:#0f172a; --muted:#64748b; --primary:#2563eb; --primary-dark:#1d4ed8; --ok:#166534; --ok-bg:#dcfce7; --warn:#92400e; --warn-bg:#fef3c7; --err:#991b1b; --err-bg:#fee2e2; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: var(--bg); color: var(--text); }
    header { background: #fff; border-bottom: 1px solid var(--border); padding: 14px 24px; display: flex; align-items: center; justify-content: space-between; gap: 12px; }
    header h1 { margin: 0; font-size: 18px; }
    .sub { color: var(--muted); font-size: 13px; }
    main { max-width: 1120px; margin: 24px auto; padding: 0 16px; }
    .card { background: var(--card); border: 1px solid var(--border); border-radius: 12px; padding: 20px; margin-bottom: 18px; }
    .login-wrap { max-width: 420px; margin: 60px auto; }
    label { display: block; font-size: 13px; font-weight: 600; margin: 12px 0 6px; color: #334155; }
    input, select, textarea { width: 100%; padding: 10px 12px; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 14px; font-family: inherit; background: #fff; }
    button { background: var(--primary); color: #fff; border: 0; border-radius: 8px; padding: 9px 14px; font-size: 14px; font-weight: 600; cursor: pointer; }
    button:hover { background: var(--primary-dark); }
    button.sec { background: #e2e8f0; color: var(--text); }
    button.sec:hover { background: #cbd5e1; }
    button.ok { background: #16a34a; }
    button.err { background: #dc2626; }
    button.sm { padding: 5px 10px; font-size: 12px; }
    .tabs { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 16px; }
    .tab { background: #fff; color: var(--muted); border: 1px solid var(--border); }
    .tab.active { background: var(--primary); color: #fff; border-color: var(--primary); }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px; margin-bottom: 18px; }
    .stat { background: #fff; border: 1px solid var(--border); border-radius: 10px; padding: 14px; }
    .stat .k { font-size: 12px; color: var(--muted); }
    .stat .v { font-size: 24px; font-weight: 700; margin-top: 4px; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th, td { text-align: left; padding: 9px 10px; border-bottom: 1px solid var(--border); vertical-align: middle; }
    th { color: var(--muted); font-weight: 600; }
    .badge { display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 12px; font-weight: 600; }
    .b-ok { background: var(--ok-bg); color: var(--ok); }
    .b-warn { background: var(--warn-bg); color: var(--warn); }
    .b-err { background: var(--err-bg); color: var(--err); }
    .row { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; }
    .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 10px; }
    .msg { padding: 10px 12px; border-radius: 8px; margin-bottom: 12px; font-size: 13px; display: none; }
    .msg.err { background: var(--err-bg); color: var(--err); display: block; }
    .msg.ok { background: var(--ok-bg); color: var(--ok); display: block; }
    .msg.info { background: #eff6ff; color: #1d4ed8; border: 1px solid #bfdbfe; display: block; }
    .hidden { display: none !important; }
    img.avatar { width: 42px; height: 42px; border-radius: 50%; object-fit: cover; border: 1px solid var(--border); }
  </style>
</head>
<body>
  <header>
    <div>
      <h1>${COMPANY.companyName} — HR Panel</h1>
      <div class="sub"><a href="/" style="color:inherit">Backend Status</a> &middot; MongoDB Live</div>
    </div>
    <div id="hdr-user" class="row hidden">
      <span id="hdr-name" class="sub"></span>
      <button class="sec sm" onclick="refreshAll()">Refresh</button>
      <button class="sec sm" onclick="doLogout()">Logout</button>
    </div>
  </header>

  <main>
    <section id="login-view" class="card login-wrap">
      <h2 style="margin-top:0">HR Admin Sign In</h2>
      <p class="sub">Sign in with an HR account (for example <code>HR001</code>).</p>
      <div id="login-msg" class="msg"></div>
      <form onsubmit="doLogin(event)">
        <label>Employee ID</label>
        <input id="login-id" placeholder="e.g. HR001" autocomplete="username" autocapitalize="none" autocorrect="off" required />
        <label>Password</label>
        <div class="row" style="gap:6px;flex-wrap:nowrap">
          <input id="login-pw" type="password" placeholder="Enter password" autocomplete="current-password" autocapitalize="none" autocorrect="off" required style="flex:1" />
          <button type="button" id="login-pw-toggle" class="sec sm" onclick="toggleLoginPw()">Show</button>
        </div>
        <div style="margin-top:16px">
          <button type="submit" style="width:100%">Sign In to HR Panel</button>
        </div>
      </form>
    </section>

    <section id="panel-view" class="hidden">
      <div id="global-msg" class="msg"></div>
      <div class="tabs">
        <button class="tab active" data-tab="overview" onclick="switchTab('overview', this)">Overview &amp; Attendance</button>
        <button class="tab" data-tab="leaves" onclick="switchTab('leaves', this)">Leave Requests</button>
        <button class="tab" data-tab="employees" onclick="switchTab('employees', this)">Employees &amp; Approvals</button>
        <button class="tab" data-tab="payslips" onclick="switchTab('payslips', this)">Payslips</button>
        <button class="tab" data-tab="company" onclick="switchTab('company', this)">Alerts, News &amp; Holidays</button>
        <button class="tab" data-tab="security" onclick="switchTab('security', this)">Change Password</button>
      </div>

      <div id="tab-overview" class="tab-pane">
        <div id="hr-stats" class="grid"></div>
        <div class="card">
          <div class="row" style="justify-content:space-between;margin-bottom:10px">
            <h3 style="margin:0">Daily Attendance</h3>
            <div class="row">
              <input id="att-date" type="date" style="width:auto" onchange="loadAttendance()" />
            </div>
          </div>
          <div style="overflow-x:auto">
            <table>
              <thead><tr><th>Employee</th><th>Check In</th><th>Check Out</th><th>Status</th><th>Location</th></tr></thead>
              <tbody id="att-body"></tbody>
            </table>
          </div>
        </div>
      </div>

      <div id="tab-leaves" class="tab-pane hidden">
        <div class="card" style="overflow-x:auto">
          <h3 style="margin-top:0">All Leave Requests</h3>
          <table>
            <thead><tr><th>Employee</th><th>Type</th><th>Dates</th><th>Days</th><th>Reason</th><th>Status</th><th>Action</th></tr></thead>
            <tbody id="leave-body"></tbody>
          </table>
        </div>
      </div>

      <div id="tab-employees" class="tab-pane hidden">
        <div class="card">
          <h3 style="margin-top:0">Add Employee</h3>
          <form id="add-emp-form" autocomplete="off" onsubmit="createEmployee(event)">
            <div class="form-grid">
              <input id="emp-id" name="new_emp_id" autocomplete="off" placeholder="Employee ID (e.g. EMP103)" required />
              <input id="emp-name" name="new_emp_name" autocomplete="off" placeholder="Full Name" required />
              <div class="row" style="gap:6px;flex-wrap:nowrap">
                <input id="emp-pw" name="new_emp_password" type="password" autocomplete="new-password" placeholder="Password (min 8 chars)" required style="flex:1" />
                <button type="button" id="emp-pw-toggle" class="sec sm" onclick="toggleEmpPw()">Show</button>
              </div>
              <input id="emp-desig" name="new_emp_desig" autocomplete="off" placeholder="Designation" />
              <input id="emp-dept" name="new_emp_dept" autocomplete="off" placeholder="Department" />
              <input id="emp-email" name="new_emp_email" autocomplete="off" placeholder="Email" />
              <input id="emp-phone" name="new_emp_phone" autocomplete="off" placeholder="Phone" />
              <input id="emp-loc" name="new_emp_loc" autocomplete="off" placeholder="Work Location" />
            </div>
            <div style="margin-top:12px"><button type="submit">Create Employee</button></div>
          </form>
        </div>
        <div id="emp-edit-card" class="card hidden">
          <div class="row" style="justify-content:space-between;margin-bottom:8px">
            <h3 style="margin:0">Edit Employee: <code id="edit-emp-label"></code></h3>
            <button type="button" class="sec sm" onclick="closeEditEmployee()">Cancel</button>
          </div>
          <p class="sub" style="margin-top:0">Employee ID and role cannot be changed.</p>
          <form onsubmit="saveEmployeeEdit(event)">
            <div class="form-grid">
              <div><label style="margin-top:0">Full Name</label><input id="edit-name" required /></div>
              <div><label style="margin-top:0">Designation</label><input id="edit-desig" /></div>
              <div><label style="margin-top:0">Department</label><input id="edit-dept" /></div>
              <div><label style="margin-top:0">Reporting Manager</label><input id="edit-mgr" /></div>
              <div><label style="margin-top:0">Work Location</label><input id="edit-loc" /></div>
              <div><label style="margin-top:0">Phone</label><input id="edit-phone" /></div>
              <div><label style="margin-top:0">Email</label><input id="edit-email" /></div>
              <div><label style="margin-top:0">Address</label><input id="edit-addr" /></div>
              <div><label style="margin-top:0">Date of Birth</label><input id="edit-dob" placeholder="e.g. 18 May 1995" /></div>
              <div><label style="margin-top:0">Blood Group</label><input id="edit-blood" placeholder="e.g. O+" /></div>
              <div><label style="margin-top:0">Emergency Contact Name</label><input id="edit-em-name" /></div>
              <div><label style="margin-top:0">Emergency Relationship</label><input id="edit-em-rel" /></div>
              <div><label style="margin-top:0">Emergency Phone</label><input id="edit-em-phone" /></div>
            </div>
            <div class="row" style="margin-top:14px">
              <button type="submit">Save Changes</button>
              <button type="button" class="sec" onclick="closeEditEmployee()">Cancel</button>
            </div>
          </form>
        </div>
        <div class="card" style="overflow-x:auto">
          <h3 style="margin-top:0">Employees</h3>
          <table>
            <thead><tr><th>ID</th><th>Name</th><th>Role / Dept</th><th>Contact</th><th>Photo / ID Proofs</th><th>Status &amp; Actions</th></tr></thead>
            <tbody id="emp-body"></tbody>
          </table>
        </div>
      </div>

      <div id="tab-payslips" class="tab-pane hidden">
        <div class="card">
          <h3 style="margin-top:0">Create Payslip</h3>
          <form onsubmit="createPayslip(event)">
            <div class="form-grid">
              <input id="pay-emp" placeholder="Employee ID (e.g. EMP101)" required />
              <input id="pay-month" placeholder="Month (YYYY-MM)" required />
              <input id="pay-basic" type="number" placeholder="Basic" min="0" required />
              <input id="pay-hra" type="number" placeholder="HRA" min="0" value="0" />
              <input id="pay-allow" type="number" placeholder="Allowances" min="0" value="0" />
              <input id="pay-pf" type="number" placeholder="PF" min="0" value="0" />
              <input id="pay-tax" type="number" placeholder="Tax" min="0" value="0" />
              <input id="pay-other" type="number" placeholder="Other Deductions" min="0" value="0" />
            </div>
            <div style="margin-top:12px"><button type="submit">Create Payslip</button></div>
          </form>
        </div>
        <div class="card" style="overflow-x:auto">
          <h3 style="margin-top:0">All Payslips</h3>
          <table>
            <thead><tr><th>Employee</th><th>Month</th><th>Gross</th><th>Deductions</th><th>Take Home</th><th>Status</th><th>Action</th></tr></thead>
            <tbody id="pay-body"></tbody>
          </table>
        </div>
      </div>

      <div id="tab-company" class="tab-pane hidden">
        <div class="card">
          <h3 style="margin-top:0">Attendance Location Alerts</h3>
          <table>
            <thead><tr><th>Employee</th><th>Message</th><th>Status</th><th>Action</th></tr></thead>
            <tbody id="alert-body"></tbody>
          </table>
        </div>
        <div class="card">
          <h3 style="margin-top:0">Announcements</h3>
          <form onsubmit="createAnnouncement(event)" class="row" style="margin-bottom:12px">
            <input id="ann-title" placeholder="Announcement title" style="flex:1;min-width:200px" required />
            <input id="ann-sum" placeholder="Summary" style="flex:2;min-width:240px" required />
            <button type="submit">Post</button>
          </form>
          <table>
            <thead><tr><th>Date</th><th>Title</th><th>Summary</th><th>Action</th></tr></thead>
            <tbody id="ann-body"></tbody>
          </table>
        </div>
        <div class="card">
          <h3 style="margin-top:0">Holidays</h3>
          <form onsubmit="createHoliday(event)" class="row" style="margin-bottom:12px">
            <input id="hol-title" placeholder="Holiday title" style="flex:2;min-width:180px" required />
            <input id="hol-date" type="date" style="width:auto" required />
            <input id="hol-type" placeholder="Type (e.g. Public Holiday)" style="flex:1;min-width:150px" />
            <button type="submit">Add Holiday</button>
          </form>
          <table>
            <thead><tr><th>Date</th><th>Title</th><th>Type</th><th>Action</th></tr></thead>
            <tbody id="hol-body"></tbody>
          </table>
        </div>
      </div>

      <div id="tab-security" class="tab-pane hidden">
        <div class="card" style="max-width:460px">
          <h3 style="margin-top:0">Change HR Password</h3>
          <form onsubmit="changePassword(event)">
            <label>Current Password</label>
            <input id="pw-cur" type="password" autocomplete="current-password" required />
            <label>New Password (min 8 characters)</label>
            <input id="pw-new" type="password" minlength="8" autocomplete="new-password" required />
            <div style="margin-top:14px"><button type="submit">Update Password</button></div>
          </form>
        </div>
      </div>
    </section>
  </main>

  <script>
    const STORAGE_KEY = "hrms_hr_token";
    let token = sessionStorage.getItem(STORAGE_KEY) || "";

    const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
    const badge = (text, cls) => '<span class="badge ' + cls + '">' + esc(text) + '</span>';

    function showMsg(id, text, kind) {
      const el = document.getElementById(id);
      if (!text) {
        el.textContent = "";
        el.className = "msg";
        return;
      }
      const cls = kind === true || kind === "err" ? "err" : kind === "info" ? "info" : "ok";
      el.textContent = text;
      el.className = "msg " + cls;
      if (cls === "ok") setTimeout(() => { el.className = "msg"; }, 3500);
    }

    async function api(method, path, body, opts) {
      const controller = new AbortController();
      const timeoutMs = (opts && opts.timeoutMs) || 60000;
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      let res;
      try {
        res = await fetch("/api" + path, {
          method,
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: "Bearer " + token } : {}),
          },
          body: body === undefined ? undefined : JSON.stringify(body),
          signal: controller.signal,
        });
      } catch (err) {
        const netErr = new Error("Server is waking up, wait a minute");
        netErr.isTransient = true;
        throw netErr;
      } finally {
        clearTimeout(timer);
      }
      if (res.status === 204) return null;
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const httpErr = new Error(data.error || "Request failed (" + res.status + ")");
        httpErr.status = res.status;
        if (res.status >= 502) httpErr.isTransient = true;
        throw httpErr;
      }
      return data;
    }

    function toggleLoginPw() {
      const pw = document.getElementById("login-pw");
      const btn = document.getElementById("login-pw-toggle");
      const show = pw.type === "password";
      pw.type = show ? "text" : "password";
      btn.textContent = show ? "Hide" : "Show";
    }

    function switchTab(name, btn) {
      document.querySelectorAll(".tab-pane").forEach((el) => el.classList.add("hidden"));
      document.querySelectorAll(".tab").forEach((el) => el.classList.remove("active"));
      document.getElementById("tab-" + name).classList.remove("hidden");
      btn.classList.add("active");
    }

    async function doLogin(e) {
      e.preventDefault();
      showMsg("login-msg", "");
      const wakeTimer = setTimeout(() => {
        showMsg("login-msg", "Server is waking up, wait a minute", "info");
      }, 2000);
      try {
        const employeeId = document.getElementById("login-id").value.trim();
        const password = document.getElementById("login-pw").value;
        let data;
        try {
          data = await api("POST", "/auth/login", { employeeId, password }, { timeoutMs: 60000 });
        } catch (firstErr) {
          if (!firstErr || !firstErr.isTransient) throw firstErr;
          showMsg("login-msg", "Server is waking up, wait a minute", "info");
          data = await api("POST", "/auth/login", { employeeId, password }, { timeoutMs: 60000 });
        }
        if (data.user?.role !== "hr") {
          throw new Error("This account is not an HR account.");
        }
        showMsg("login-msg", "");
        token = data.token;
        sessionStorage.setItem(STORAGE_KEY, token);
        enterPanel(data.user);
      } catch (err) {
        let msg = err.message;
        if (err.isTransient) {
          msg = "Server is waking up, wait a minute";
        } else if (err.status === 401) {
          msg = "Wrong Employee ID or password";
        } else if (err.status === 429 && !String(msg).includes("Too many attempts")) {
          msg = "Too many attempts, try again in 15 minutes";
        }
        showMsg("login-msg", msg, true);
      } finally {
        clearTimeout(wakeTimer);
      }
    }

    function doLogout() {
      token = "";
      sessionStorage.removeItem(STORAGE_KEY);
      document.getElementById("panel-view").classList.add("hidden");
      document.getElementById("hdr-user").classList.add("hidden");
      document.getElementById("login-view").classList.remove("hidden");
    }

    async function enterPanel(user) {
      document.getElementById("login-view").classList.add("hidden");
      document.getElementById("panel-view").classList.remove("hidden");
      document.getElementById("hdr-user").classList.remove("hidden");
      document.getElementById("hdr-name").textContent = user.name + " (" + user.employeeId + ")";
      clearAddEmployeeForm();
      await refreshAll();
    }

    async function refreshAll() {
      try {
        const hr = await api("GET", "/dashboard/hr");
        const dateEl = document.getElementById("att-date");
        if (!dateEl.value) dateEl.value = hr.date;
        document.getElementById("hr-stats").innerHTML = [
          ["Employees", hr.totalEmployees],
          ["Present Today", hr.present],
          ["Late Today", hr.late],
          ["On Leave", hr.onLeave],
          ["Not Checked In", hr.notCheckedIn],
          ["Pending Leaves", hr.pendingLeaves],
          ["Unseen Alerts", hr.unseenAlerts],
        ].map(([k, v]) => '<div class="stat"><div class="k">' + esc(k) + '</div><div class="v">' + esc(v) + '</div></div>').join("");

        await Promise.all([loadAttendance(), loadLeaves(), loadEmployees(), loadPayslips(), loadCompany()]);
      } catch (err) {
        if (err.message.includes("log in")) return doLogout();
        showMsg("global-msg", err.message, true);
      }
    }

    function formatLoc(label, loc) {
      if (!loc) return esc(label) + ": -";
      if (loc.status === "captured" && Number.isFinite(loc.latitude) && Number.isFinite(loc.longitude)) {
        const q = encodeURIComponent(loc.latitude + "," + loc.longitude);
        const coords = loc.latitude.toFixed(4) + ", " + loc.longitude.toFixed(4);
        return esc(label) + ': <a href="https://www.google.com/maps?q=' + q + '" target="_blank" rel="noopener noreferrer">Map (' + esc(coords) + ')</a>';
      }
      return esc(label) + ": " + badge(loc.status || "missing", "b-err");
    }

    async function loadAttendance() {
      const date = document.getElementById("att-date").value;
      const list = await api("GET", "/attendance" + (date ? "?date=" + encodeURIComponent(date) : ""));
      document.getElementById("att-body").innerHTML = list.length
        ? list.map((r) => '<tr><td><strong>' + esc(r.name || r.employeeId) + '</strong><br><span class="sub">' + esc(r.employeeId) + '</span></td><td>' + esc(r.checkInTime || "-") + '</td><td>' + esc(r.checkOutTime || "-") + '</td><td>' + (r.late ? badge("Late", "b-warn") : badge("On Time", "b-ok")) + '</td><td><div>' + formatLoc("IN", r.checkInLocation) + '</div><div style="margin-top:4px">' + formatLoc("OUT", r.checkOutLocation) + '</div></td></tr>').join("")
        : '<tr><td colspan="5" class="sub">No attendance records for this date.</td></tr>';
    }

    async function loadLeaves() {
      const list = await api("GET", "/leave/all");
      document.getElementById("leave-body").innerHTML = list.length
        ? list.map((l) => {
            const cls = l.status === "Approved" ? "b-ok" : l.status === "Rejected" ? "b-err" : "b-warn";
            const act = l.status === "Pending"
              ? '<button class="ok sm" onclick="decideLeave(\\'' + esc(l.id) + '\\', \\'Approved\\')">Approve</button> <button class="err sm" onclick="decideLeave(\\'' + esc(l.id) + '\\', \\'Rejected\\')">Reject</button>'
              : '<span class="sub">-</span>';
            return '<tr><td><strong>' + esc(l.name || l.employeeId) + '</strong><br><span class="sub">' + esc(l.employeeId) + '</span></td><td>' + esc(l.type) + '</td><td>' + esc(l.fromDate) + ' → ' + esc(l.toDate) + '</td><td>' + esc(l.days) + '</td><td>' + esc(l.reason) + '</td><td>' + badge(l.status, cls) + '</td><td>' + act + '</td></tr>';
          }).join("")
        : '<tr><td colspan="7" class="sub">No leave requests.</td></tr>';
    }

    async function decideLeave(id, status) {
      try {
        await api("PATCH", "/leave/" + encodeURIComponent(id), { status });
        showMsg("global-msg", "Leave marked " + status + ".", false);
        await refreshAll();
      } catch (err) { showMsg("global-msg", err.message, true); }
    }

    let employeesById = {};
    let editingEmployeeId = "";

    async function loadEmployees() {
      const list = await api("GET", "/employees");
      employeesById = Object.fromEntries(list.map((u) => [u.employeeId, u]));
      document.getElementById("emp-body").innerHTML = list.map((u) => {
        const photoImg = u.photo?.pendingUri?.startsWith("data:image/")
          ? '<img class="avatar" src="' + esc(u.photo.pendingUri) + '" /> '
          : u.photo?.approvedUri?.startsWith("data:image/")
            ? '<img class="avatar" src="' + esc(u.photo.approvedUri) + '" /> '
            : "";
        const photoAct = u.photo?.pendingUri
          ? '<div>' + photoImg + badge("Photo Pending", "b-warn") + ' <button class="ok sm" onclick="decidePhoto(\\'' + esc(u.employeeId) + '\\', true)">Approve</button> <button class="err sm" onclick="decidePhoto(\\'' + esc(u.employeeId) + '\\', false)">Reject</button></div>'
          : (photoImg || "");
        const proofs = (u.idProofs || []).map((p) => {
          const cls = p.status === "Verified" ? "b-ok" : p.status === "Rejected" ? "b-err" : "b-warn";
          const btns = p.status === "Pending"
            ? ' <button class="ok sm" onclick="decideProof(\\'' + esc(u.employeeId) + '\\',\\'' + esc(p.id) + '\\',\\'Verified\\')">Verify</button> <button class="err sm" onclick="decideProof(\\'' + esc(u.employeeId) + '\\',\\'' + esc(p.id) + '\\',\\'Rejected\\')">Reject</button>'
            : "";
          return '<div style="margin-top:4px">' + esc(p.type) + ' (' + esc(p.maskedNumber) + ') ' + badge(p.status, cls) + btns + '</div>';
        }).join("");
        const editBtn = '<button class="sm" onclick="openEditEmployee(\\'' + esc(u.employeeId) + '\\')">Edit</button>';
        const activeBtn = '<button class="sec sm" onclick="toggleActive(\\'' + esc(u.employeeId) + '\\',' + (!u.active) + ')">' + (u.active ? "Deactivate" : "Activate") + '</button>';
        return '<tr><td><code>' + esc(u.employeeId) + '</code></td><td>' + esc(u.name) + '</td><td>' + esc(u.designation || "-") + '<br><span class="sub">' + esc(u.department || "-") + '</span></td><td>' + esc(u.email || "-") + '<br><span class="sub">' + esc(u.phone || "-") + '</span></td><td>' + photoAct + proofs + '</td><td>' + (u.active ? badge("Active", "b-ok") : badge("Inactive", "b-err")) + ' <div class="row" style="margin-top:6px;gap:6px">' + editBtn + activeBtn + '</div></td></tr>';
      }).join("");
    }

    function openEditEmployee(empId) {
      const u = employeesById[empId];
      if (!u) return;
      editingEmployeeId = empId;
      document.getElementById("edit-emp-label").textContent = u.employeeId;
      document.getElementById("edit-name").value = u.name || "";
      document.getElementById("edit-desig").value = u.designation || "";
      document.getElementById("edit-dept").value = u.department || "";
      document.getElementById("edit-mgr").value = u.reportingManager || "";
      document.getElementById("edit-loc").value = u.workLocation || "";
      document.getElementById("edit-phone").value = u.phone || "";
      document.getElementById("edit-email").value = u.email || "";
      document.getElementById("edit-addr").value = u.address || "";
      document.getElementById("edit-dob").value = u.dateOfBirth || "";
      document.getElementById("edit-blood").value = u.bloodGroup || "";
      document.getElementById("edit-em-name").value = u.emergencyContact?.name || "";
      document.getElementById("edit-em-rel").value = u.emergencyContact?.relationship || "";
      document.getElementById("edit-em-phone").value = u.emergencyContact?.phone || "";
      const card = document.getElementById("emp-edit-card");
      card.classList.remove("hidden");
      card.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    function closeEditEmployee() {
      editingEmployeeId = "";
      document.getElementById("emp-edit-card").classList.add("hidden");
    }

    async function saveEmployeeEdit(e) {
      e.preventDefault();
      if (!editingEmployeeId) return;
      try {
        await api("PATCH", "/employees/" + encodeURIComponent(editingEmployeeId), {
          name: document.getElementById("edit-name").value.trim(),
          designation: document.getElementById("edit-desig").value.trim(),
          department: document.getElementById("edit-dept").value.trim(),
          reportingManager: document.getElementById("edit-mgr").value.trim(),
          workLocation: document.getElementById("edit-loc").value.trim(),
          phone: document.getElementById("edit-phone").value.trim(),
          email: document.getElementById("edit-email").value.trim(),
          address: document.getElementById("edit-addr").value.trim(),
          dateOfBirth: document.getElementById("edit-dob").value.trim(),
          bloodGroup: document.getElementById("edit-blood").value.trim(),
          emergencyContact: {
            name: document.getElementById("edit-em-name").value.trim(),
            relationship: document.getElementById("edit-em-rel").value.trim(),
            phone: document.getElementById("edit-em-phone").value.trim(),
          },
        });
        closeEditEmployee();
        showMsg("global-msg", "Employee details updated.", false);
        await refreshAll();
      } catch (err) { showMsg("global-msg", err.message, true); }
    }

    function toggleEmpPw() {
      const pw = document.getElementById("emp-pw");
      const btn = document.getElementById("emp-pw-toggle");
      const show = pw.type === "password";
      pw.type = show ? "text" : "password";
      btn.textContent = show ? "Hide" : "Show";
    }

    function clearAddEmployeeForm() {
      const form = document.getElementById("add-emp-form");
      if (form) form.reset();
      ["emp-id", "emp-name", "emp-pw", "emp-desig", "emp-dept", "emp-email", "emp-phone", "emp-loc"].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.value = "";
      });
      const pw = document.getElementById("emp-pw");
      const btn = document.getElementById("emp-pw-toggle");
      if (pw) pw.type = "password";
      if (btn) btn.textContent = "Show";
    }

    async function createEmployee(e) {
      e.preventDefault();
      try {
        await api("POST", "/employees", {
          employeeId: document.getElementById("emp-id").value,
          name: document.getElementById("emp-name").value,
          password: document.getElementById("emp-pw").value,
          designation: document.getElementById("emp-desig").value,
          department: document.getElementById("emp-dept").value,
          email: document.getElementById("emp-email").value,
          phone: document.getElementById("emp-phone").value,
          workLocation: document.getElementById("emp-loc").value,
        });
        clearAddEmployeeForm();
        showMsg("global-msg", "Employee created.", false);
        await refreshAll();
      } catch (err) { showMsg("global-msg", err.message, true); }
    }

    async function decidePhoto(empId, approve) {
      try {
        await api("PATCH", "/employees/" + encodeURIComponent(empId) + "/photo", { approve });
        showMsg("global-msg", "Photo " + (approve ? "approved" : "rejected") + ".", false);
        await loadEmployees();
      } catch (err) { showMsg("global-msg", err.message, true); }
    }

    async function decideProof(empId, proofId, status) {
      try {
        await api("PATCH", "/employees/" + encodeURIComponent(empId) + "/id-proofs/" + encodeURIComponent(proofId), { status });
        showMsg("global-msg", "ID proof updated.", false);
        await loadEmployees();
      } catch (err) { showMsg("global-msg", err.message, true); }
    }

    async function toggleActive(empId, active) {
      try {
        await api("PATCH", "/employees/" + encodeURIComponent(empId), { active });
        showMsg("global-msg", "Employee status updated.", false);
        await refreshAll();
      } catch (err) { showMsg("global-msg", err.message, true); }
    }

    async function loadPayslips() {
      const list = await api("GET", "/payslips/all");
      document.getElementById("pay-body").innerHTML = list.length
        ? list.map((p) => {
            const cls = p.status === "Paid" ? "b-ok" : "b-warn";
            const next = p.status === "Paid" ? "Pending" : "Paid";
            return '<tr><td><code>' + esc(p.employeeId) + '</code></td><td>' + esc(p.monthLabel) + '</td><td>₹' + esc(p.grossEarnings) + '</td><td>₹' + esc(p.totalDeductions) + '</td><td><strong>₹' + esc(p.takeHomePay) + '</strong></td><td>' + badge(p.status, cls) + (p.paymentDate ? '<br><span class="sub">' + esc(p.paymentDate) + '</span>' : "") + '</td><td><button class="sm ' + (next === "Paid" ? "ok" : "sec") + '" onclick="setPayslipStatus(\\'' + esc(p.id) + '\\',\\'' + next + '\\')">Mark ' + next + '</button></td></tr>';
          }).join("")
        : '<tr><td colspan="7" class="sub">No payslips found.</td></tr>';
    }

    async function createPayslip(e) {
      e.preventDefault();
      try {
        await api("POST", "/payslips", {
          employeeId: document.getElementById("pay-emp").value,
          monthKey: document.getElementById("pay-month").value,
          basic: Number(document.getElementById("pay-basic").value),
          hra: Number(document.getElementById("pay-hra").value || 0),
          allowances: Number(document.getElementById("pay-allow").value || 0),
          pf: Number(document.getElementById("pay-pf").value || 0),
          tax: Number(document.getElementById("pay-tax").value || 0),
          otherDeductions: Number(document.getElementById("pay-other").value || 0),
        });
        e.target.reset();
        showMsg("global-msg", "Payslip created.", false);
        await loadPayslips();
      } catch (err) { showMsg("global-msg", err.message, true); }
    }

    async function setPayslipStatus(id, status) {
      try {
        await api("PATCH", "/payslips/" + encodeURIComponent(id), { status });
        showMsg("global-msg", "Payslip marked " + status + ".", false);
        await loadPayslips();
      } catch (err) { showMsg("global-msg", err.message, true); }
    }

    async function loadCompany() {
      const [alerts, anns, hols] = await Promise.all([api("GET", "/alerts"), api("GET", "/announcements"), api("GET", "/holidays")]);
      document.getElementById("alert-body").innerHTML = alerts.length
        ? alerts.map((a) => '<tr><td><strong>' + esc(a.employeeName) + '</strong> (' + esc(a.employeeId) + ')</td><td>' + esc(a.message) + '</td><td>' + (a.seen ? badge("Seen", "b-ok") : badge("Unseen", "b-warn")) + '</td><td>' + (a.seen ? "-" : '<button class="sm sec" onclick="markAlertSeen(\\'' + esc(a._id) + '\\')">Mark Seen</button>') + '</td></tr>').join("")
        : '<tr><td colspan="4" class="sub">No location alerts.</td></tr>';
      document.getElementById("ann-body").innerHTML = anns.length
        ? anns.map((a) => '<tr><td>' + esc(a.date) + '</td><td><strong>' + esc(a.title) + '</strong></td><td>' + esc(a.summary) + '</td><td><button class="err sm" onclick="deleteAnn(\\'' + esc(a._id) + '\\')">Delete</button></td></tr>').join("")
        : '<tr><td colspan="4" class="sub">No announcements.</td></tr>';
      document.getElementById("hol-body").innerHTML = hols.length
        ? hols.map((h) => '<tr><td>' + esc(h.date) + '</td><td><strong>' + esc(h.title) + '</strong></td><td>' + esc(h.type) + '</td><td><button class="err sm" onclick="deleteHol(\\'' + esc(h._id) + '\\')">Delete</button></td></tr>').join("")
        : '<tr><td colspan="4" class="sub">No holidays.</td></tr>';
    }

    async function markAlertSeen(id) { await api("PATCH", "/alerts/" + encodeURIComponent(id)); await refreshAll(); }
    async function createAnnouncement(e) {
      e.preventDefault();
      try {
        await api("POST", "/announcements", { title: document.getElementById("ann-title").value, summary: document.getElementById("ann-sum").value });
        e.target.reset();
        await loadCompany();
      } catch (err) { showMsg("global-msg", err.message, true); }
    }
    async function deleteAnn(id) { await api("DELETE", "/announcements/" + encodeURIComponent(id)); await loadCompany(); }
    async function createHoliday(e) {
      e.preventDefault();
      try {
        await api("POST", "/holidays", { title: document.getElementById("hol-title").value, date: document.getElementById("hol-date").value, type: document.getElementById("hol-type").value });
        e.target.reset();
        await loadCompany();
      } catch (err) { showMsg("global-msg", err.message, true); }
    }
    async function deleteHol(id) { await api("DELETE", "/holidays/" + encodeURIComponent(id)); await loadCompany(); }
    async function changePassword(e) {
      e.preventDefault();
      try {
        await api("POST", "/auth/change-password", {
          currentPassword: document.getElementById("pw-cur").value,
          newPassword: document.getElementById("pw-new").value,
        });
        e.target.reset();
        showMsg("global-msg", "Password updated successfully.", false);
      } catch (err) { showMsg("global-msg", err.message, true); }
    }

    (async () => {
      if (!token) return;
      try {
        const user = await api("GET", "/auth/me");
        if (user?.role === "hr") return enterPanel(user);
      } catch {}
      doLogout();
    })();
  </script>
</body>
</html>`;
}
