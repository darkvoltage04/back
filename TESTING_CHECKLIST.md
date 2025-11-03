# ✅ Integration Testing Checklist

Use this checklist to verify the Angular ↔ Spring Boot integration is working correctly.

## 🚀 Pre-Testing Setup

- [ ] Backend server running on `localhost:8080`
  ```powershell
  cd lams
  .\mvnw.cmd spring-boot:run
  ```
  **Wait for:** "Started LamsApplication"

- [ ] Frontend server running on `localhost:4200`
  ```powershell
  cd QuanTech_FrontEnd
  npm start
  ```
  **Wait for:** "Angular Live Development Server is listening on localhost:4200"

- [ ] Browser opened to `http://localhost:4200`
- [ ] Browser DevTools open (F12)
- [ ] Console tab visible (check for errors)
- [ ] Network tab visible (check API calls)

---

## 🔐 Authentication Tests

### Test 1: Manager Login
- [ ] Navigate to `http://localhost:4200`
- [ ] Login page loads without errors
- [ ] Enter credentials:
  - Username: `manager`
  - Password: `admin123`
  - Role: `manager`
- [ ] Click Login button
- [ ] **Expected:** Redirects to dashboard (no errors in console)
- [ ] **Verify:** `localStorage.getItem('auth_token')` returns a token
- [ ] **Verify:** Dashboard shows data (not empty)

### Test 2: Employee Login
- [ ] Logout (if logged in)
- [ ] Login page loads
- [ ] Enter credentials:
  - Username: `john.doe`
  - Password: `password123`
  - Role: `employee`
- [ ] Click Login button
- [ ] **Expected:** Redirects to dashboard
- [ ] **Verify:** Dashboard shows employee-specific data

### Test 3: Invalid Login
- [ ] Try invalid credentials
- [ ] **Expected:** Error message displays
- [ ] **Expected:** Stays on login page

### Test 4: Token Injection
- [ ] Login successfully
- [ ] Open Network tab (F12)
- [ ] Navigate to any page (Employees, Attendance, etc.)
- [ ] Click on any XHR request in Network tab
- [ ] Check Headers section
- [ ] **Verify:** `Authorization: Bearer eyJ...` present in request headers

---

## 👥 Employee Management Tests (Manager Only)

### Test 5: View All Employees
- [ ] Login as manager
- [ ] Navigate to "Employee Management"
- [ ] **Expected:** List of employees displays
- [ ] **Expected:** No errors in console
- [ ] **Verify Network:** `GET /api/employees` returns 200

### Test 6: Search Employee
- [ ] In Employee Management page
- [ ] Type in search box
- [ ] **Expected:** List filters in real-time
- [ ] **Expected:** Search results match query

### Test 7: Add New Employee
- [ ] Click "Add Employee" button
- [ ] Fill in form:
  - Employee ID: `E9999`
  - Name: `Test User`
  - Email: `test@company.com`
  - Department: `IT`
  - Role: `Employee`
  - Username: `testuser`
  - Password: `test123`
- [ ] Click Submit
- [ ] **Expected:** Success message or redirect
- [ ] **Expected:** New employee appears in list
- [ ] **Verify Network:** `POST /api/employees` returns 201
- [ ] **Verify:** Employee persists after page refresh

### Test 8: Edit Employee
- [ ] Click "Edit" on any employee
- [ ] Change some fields (e.g., email)
- [ ] Click Save
- [ ] **Expected:** Changes saved successfully
- [ ] **Expected:** Updated data shows in list
- [ ] **Verify Network:** `PUT /api/employees/{id}` returns 200

### Test 9: Delete Employee
- [ ] Click "Delete" on test employee (E9999)
- [ ] Confirm deletion
- [ ] **Expected:** Employee removed from list
- [ ] **Verify Network:** `DELETE /api/employees/{id}` returns 204

---

## 📝 Leave Management Tests

### Test 10: View Leave Requests (Manager)
- [ ] Login as manager
- [ ] Navigate to "Leave Requests"
- [ ] **Expected:** List of all leave requests
- [ ] **Verify Network:** `GET /api/leave/requests/all` returns 200

### Test 11: Submit Leave Request
- [ ] Login as employee
- [ ] Navigate to "Leave Requests"
- [ ] Click "New Request" or similar
- [ ] Fill form:
  - Leave Type: `Vacation`
  - Start Date: Future date
  - End Date: Future date + 2 days
  - Reason: `Family vacation`
- [ ] Submit
- [ ] **Expected:** Request submitted successfully
- [ ] **Verify Network:** `POST /api/leave/requests` returns 201

### Test 12: Check Leave Balance
- [ ] Navigate to "Leave Balance"
- [ ] **Expected:** Shows available leave days
- [ ] **Verify Network:** `GET /api/leave/balance/{id}` returns 200

### Test 13: Approve Leave (Manager)
- [ ] Login as manager
- [ ] Navigate to "Leave Requests"
- [ ] Find a pending request
- [ ] Click "Approve"
- [ ] **Expected:** Status changes to "Approved"
- [ ] **Verify Network:** `PUT /api/leave/requests/{id}/approve` returns 200

### Test 14: Reject Leave (Manager)
- [ ] Find another pending request
- [ ] Click "Reject"
- [ ] **Expected:** Status changes to "Rejected"
- [ ] **Verify Network:** `PUT /api/leave/requests/{id}/reject` returns 200

---

## ⏰ Attendance Tests

### Test 15: Clock In
- [ ] Login as employee
- [ ] Navigate to "Attendance"
- [ ] Click "Clock In" button
- [ ] **Expected:** Success message
- [ ] **Expected:** Clock In button becomes disabled
- [ ] **Expected:** Clock Out button becomes enabled
- [ ] **Verify Network:** `POST /api/attendance/clock-in` returns 201

### Test 16: Clock Out
- [ ] After clocking in
- [ ] Click "Clock Out" button
- [ ] **Expected:** Success message
- [ ] **Expected:** Work hours calculated and displayed
- [ ] **Verify Network:** `POST /api/attendance/clock-out` returns 200

### Test 17: View Attendance History
- [ ] Navigate to attendance history section
- [ ] **Expected:** List of past attendance records
- [ ] **Expected:** Shows clock in/out times
- [ ] **Verify Network:** `GET /api/attendance/employee/{id}` returns 200

---

## 🔄 Shift Management Tests

### Test 18: View Shifts
- [ ] Navigate to "Shifts"
- [ ] **Expected:** List of shifts displays
- [ ] **Verify Network:** `GET /api/shifts/all` or `/api/shifts/{id}` returns 200

### Test 19: Create Shift (Manager)
- [ ] Login as manager
- [ ] Click "Add Shift"
- [ ] Fill form:
  - Employee: Select employee
  - Date: Future date
  - Shift Type: `Morning`
- [ ] Submit
- [ ] **Expected:** Shift created successfully
- [ ] **Verify Network:** `POST /api/shifts` returns 201

### Test 20: Request Shift Swap
- [ ] Login as employee
- [ ] Click "Request Swap" on a shift
- [ ] Fill swap request form
- [ ] Submit
- [ ] **Expected:** Swap request submitted
- [ ] **Verify Network:** `POST /api/shifts/swap-requests` returns 201

### Test 21: Approve Shift Swap (Manager)
- [ ] Login as manager
- [ ] Navigate to swap requests
- [ ] Click "Approve" on pending swap
- [ ] **Expected:** Swap approved
- [ ] **Verify Network:** `PUT /api/shifts/swap-requests/{id}/approve` returns 200

---

## 📊 Dashboard Tests

### Test 22: Manager Dashboard
- [ ] Login as manager
- [ ] View dashboard
- [ ] **Expected:** Shows KPIs:
  - Total employees count
  - Pending leave requests count
  - Today's attendance percentage
  - Shift coverage percentage
- [ ] **Expected:** Recent activity list
- [ ] **Verify:** All numbers are realistic (not 0 or NaN)

### Test 23: Employee Dashboard
- [ ] Login as employee
- [ ] View dashboard
- [ ] **Expected:** Shows personal KPIs:
  - Leave balance
  - Recent leave requests
  - Attendance status
  - Upcoming shifts
- [ ] **Expected:** Personal recent activity

---

## 🧪 Error Handling Tests

### Test 24: Network Error
- [ ] Stop backend server
- [ ] Try to perform any action
- [ ] **Expected:** Appropriate error message
- [ ] **Expected:** App doesn't crash

### Test 25: Token Expiration
- [ ] In browser console: `localStorage.removeItem('auth_token')`
- [ ] Try to navigate to protected page
- [ ] **Expected:** Redirects to login page

### Test 26: Unauthorized Access
- [ ] Login as employee
- [ ] Try to access manager-only features
- [ ] **Expected:** Access denied or hidden UI

---

## 🌐 Browser Console Tests

### Test 27: No Console Errors
- [ ] Clear console (F12 → Console → Clear)
- [ ] Login
- [ ] Navigate through all pages
- [ ] Perform various actions
- [ ] **Expected:** No red errors in console
- [ ] **Allowed:** Warnings (yellow) are OK

### Test 28: Network Tab Verification
- [ ] Open Network tab (F12 → Network)
- [ ] Filter by: XHR
- [ ] Perform actions (login, view data, etc.)
- [ ] **Verify for each request:**
  - Status: 200, 201, or 204 (success)
  - Request Headers: Contains `Authorization: Bearer ...`
  - Response: Contains expected data

---

## 🔄 Data Persistence Tests

### Test 29: Refresh Page
- [ ] Login and navigate to any page
- [ ] View some data
- [ ] Press F5 (refresh)
- [ ] **Expected:** Still logged in
- [ ] **Expected:** Data reloads correctly

### Test 30: Logout and Login Again
- [ ] Logout
- [ ] Login again
- [ ] **Expected:** All previously created data still exists

---

## ✅ Integration Success Indicators

All green checkmarks above should be checked. Specifically verify:

- [✅] Login works without errors
- [✅] Dashboard displays backend data
- [✅] CRUD operations work (Create, Read, Update, Delete)
- [✅] No CORS errors
- [✅] All API calls return 200/201/204
- [✅] JWT token automatically included in requests
- [✅] Data persists after refresh
- [✅] Manager vs Employee permissions enforced
- [✅] No console errors during normal usage

---

## 🎉 Completion

**Congratulations!** If all tests pass, your Angular frontend is successfully integrated with the Spring Boot backend!

### Score Your Integration:
- **30/30 tests pass:** 🟢 Perfect Integration
- **25-29 tests pass:** 🟡 Good, minor issues to fix
- **20-24 tests pass:** 🟠 Functional, needs work
- **< 20 tests pass:** 🔴 Significant issues, review logs

---

## 📝 Notes

Record any issues found during testing:

**Issue:**
**Test #:**
**Error Message:**
**Fix Applied:**

---

*Use this checklist every time you make changes to verify nothing broke.*
