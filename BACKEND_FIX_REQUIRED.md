# Backend Fixes Required

## Overview
The frontend is correctly calling the backend API endpoints, but the Spring Boot backend is missing some REST controller methods. This is causing 500 errors.

## Issues Found

### 1. CORS Configuration Missing ✅ Priority
**Error:** `Access-Control-Allow-Origin header missing`

**Solution:** Add CORS configuration to Spring Boot backend. See `CORS_FIX_GUIDE.md` for complete instructions.

**Quick Fix - Add to each controller:**
```java
@CrossOrigin(origins = "http://localhost:4200")
```

### 2. Missing Leave Request Endpoints
**Error:** `GET http://localhost:8080/api/leaves/requests → 500 (No static resource)`

**Required Endpoints in LeaveController:**

```java
@RestController
@RequestMapping("/api/leaves")
@CrossOrigin(origins = "http://localhost:4200")
public class LeaveController {
    
    @Autowired
    private LeaveService leaveService;
    
    // Get leave requests for an employee
    @GetMapping("/requests/{employeeId}")
    public ResponseEntity<List<LeaveRequest>> getLeaveRequests(@PathVariable String employeeId) {
        List<LeaveRequest> requests = leaveService.getLeaveRequestsByEmployeeId(employeeId);
        return ResponseEntity.ok(requests);
    }
    
    // Get all leave requests (for managers)
    @GetMapping("/requests/all")
    public ResponseEntity<List<LeaveRequest>> getAllLeaveRequests() {
        List<LeaveRequest> requests = leaveService.getAllLeaveRequests();
        return ResponseEntity.ok(requests);
    }
    
    // Get leave balance for an employee
    @GetMapping("/balance/{employeeId}")
    public ResponseEntity<List<LeaveBalance>> getLeaveBalance(@PathVariable String employeeId) {
        List<LeaveBalance> balance = leaveService.getLeaveBalance(employeeId);
        return ResponseEntity.ok(balance);
    }
    
    // Submit a leave request
    @PostMapping("/request")
    public ResponseEntity<LeaveRequest> submitLeaveRequest(@RequestBody LeaveRequest request) {
        LeaveRequest created = leaveService.submitLeaveRequest(request);
        return ResponseEntity.ok(created);
    }
    
    // Approve leave request (manager only)
    @PutMapping("/approve/{requestId}")
    public ResponseEntity<LeaveRequest> approveLeave(@PathVariable Long requestId) {
        LeaveRequest updated = leaveService.approveLeaveRequest(requestId);
        return ResponseEntity.ok(updated);
    }
    
    // Reject leave request (manager only)
    @PutMapping("/reject/{requestId}")
    public ResponseEntity<LeaveRequest> rejectLeave(@PathVariable Long requestId) {
        LeaveRequest updated = leaveService.rejectLeaveRequest(requestId);
        return ResponseEntity.ok(updated);
    }
    
    // Cancel leave request
    @PutMapping("/cancel/{requestId}")
    public ResponseEntity<LeaveRequest> cancelLeave(@PathVariable Long requestId) {
        LeaveRequest updated = leaveService.cancelLeaveRequest(requestId);
        return ResponseEntity.ok(updated);
    }
}
```

### 3. Missing Attendance Endpoint
**Error:** `GET http://localhost:8080/api/attendance/E1048/is-clocked-in → 500 (No static resource)`

**Required Endpoint in AttendanceController:**

```java
@RestController
@RequestMapping("/api/attendance")
@CrossOrigin(origins = "http://localhost:4200")
public class AttendanceController {
    
    @Autowired
    private AttendanceService attendanceService;
    
    // Check if employee is currently clocked in
    @GetMapping("/{employeeId}/is-clocked-in")
    public ResponseEntity<Boolean> isClockedIn(@PathVariable String employeeId) {
        boolean isClockedIn = attendanceService.isClockedIn(employeeId);
        return ResponseEntity.ok(isClockedIn);
    }
    
    // Get today's attendance for an employee
    @GetMapping("/{employeeId}/today")
    public ResponseEntity<Attendance> getTodayAttendance(@PathVariable String employeeId) {
        Attendance attendance = attendanceService.getTodayAttendance(employeeId);
        return ResponseEntity.ok(attendance);
    }
    
    // Get attendance records for an employee
    @GetMapping("/{employeeId}")
    public ResponseEntity<List<Attendance>> getAttendance(@PathVariable String employeeId) {
        List<Attendance> records = attendanceService.getAttendanceByEmployeeId(employeeId);
        return ResponseEntity.ok(records);
    }
    
    // Get all attendance records
    @GetMapping
    public ResponseEntity<List<Attendance>> getAllAttendance() {
        List<Attendance> records = attendanceService.getAllAttendance();
        return ResponseEntity.ok(records);
    }
    
    // Clock in
    @PostMapping("/clock-in")
    public ResponseEntity<Attendance> clockIn(@RequestBody Map<String, String> payload) {
        String employeeId = payload.get("employeeId");
        Attendance attendance = attendanceService.clockIn(employeeId);
        return ResponseEntity.ok(attendance);
    }
    
    // Clock out
    @PostMapping("/clock-out")
    public ResponseEntity<Attendance> clockOut(@RequestBody Map<String, String> payload) {
        String employeeId = payload.get("employeeId");
        Attendance attendance = attendanceService.clockOut(employeeId);
        return ResponseEntity.ok(attendance);
    }
}
```

## All Required Backend Endpoints

Based on the frontend code, here are ALL the endpoints your Spring Boot backend must implement:

### Authentication (`/api/auth`)
- ✅ `POST /auth/login` - User login
- ✅ `POST /auth/logout` - User logout

### Employees (`/api/employees`)
- ✅ `GET /employees` - Get all employees
- ✅ `GET /employees/{id}` - Get employee by ID
- ✅ `POST /employees` - Create employee
- ✅ `PUT /employees/{id}` - Update employee
- ✅ `DELETE /employees/{id}` - Delete employee
- ✅ `PUT /employees/{id}/change-password` - Change password

### Attendance (`/api/attendance`)
- ✅ `GET /attendance` - Get all attendance
- ✅ `GET /attendance/{employeeId}` - Get attendance for employee
- ⚠️ **MISSING** `GET /attendance/{employeeId}/is-clocked-in` - Check if clocked in
- ⚠️ **MISSING** `GET /attendance/{employeeId}/today` - Get today's attendance
- ✅ `POST /attendance/clock-in` - Clock in
- ✅ `POST /attendance/clock-out` - Clock out

### Leave Management (`/api/leaves`)
- ⚠️ **MISSING** `GET /leaves/requests/{employeeId}` - Get leave requests for employee
- ⚠️ **MISSING** `GET /leaves/requests/all` - Get all leave requests (manager)
- ⚠️ **MISSING** `GET /leaves/balance/{employeeId}` - Get leave balance
- ⚠️ **MISSING** `POST /leaves/request` - Submit leave request
- ⚠️ **MISSING** `PUT /leaves/approve/{requestId}` - Approve leave
- ⚠️ **MISSING** `PUT /leaves/reject/{requestId}` - Reject leave
- ⚠️ **MISSING** `PUT /leaves/cancel/{requestId}` - Cancel leave

### Shifts (`/api/shifts`)
- ✅ `GET /shifts` - Get all shifts
- ✅ `GET /shifts/{id}` - Get shift by ID
- ✅ `GET /shifts/employee/{employeeId}` - Get shifts for employee
- ✅ `POST /shifts` - Create shift
- ✅ `PUT /shifts/{id}` - Update shift
- ✅ `DELETE /shifts/{id}` - Delete shift
- ✅ `POST /shifts/assign` - Assign shift to employee
- ✅ `POST /shifts/swap-request` - Request shift swap
- ✅ `GET /shifts/swap-requests` - Get all swap requests
- ✅ `PUT /shifts/swap-requests/{id}/approve` - Approve swap
- ✅ `PUT /shifts/swap-requests/{id}/reject` - Reject swap

### Reports/Analytics (`/api/reports` or `/api/analytics`)
These endpoints may or may not be implemented depending on your backend:
- `GET /reports/attendance` - Attendance reports
- `GET /reports/leave-analytics` - Leave analytics
- `GET /reports/kpis` - KPI metrics
- `GET /reports/shift-coverage` - Shift coverage

## Implementation Steps

### Step 1: Add CORS Configuration
Add global CORS configuration to allow Angular frontend (localhost:4200) to call the backend. See `CORS_FIX_GUIDE.md`.

### Step 2: Implement Missing Endpoints
1. Create or update `LeaveController.java`
2. Update `AttendanceController.java` to add missing methods
3. Ensure all service methods exist in `LeaveService.java` and `AttendanceService.java`

### Step 3: Test Each Endpoint
Use Postman or curl to test each endpoint:

```bash
# Test leave requests (with JWT token)
curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:8080/api/leaves/requests/E1001

# Test attendance check
curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:8080/api/attendance/E1001/is-clocked-in
```

### Step 4: Verify Database Schema
Ensure your database has the required tables:
- `employees`
- `attendance`
- `leave_requests`
- `leave_balances`
- `shifts`
- `shift_assignments`
- `swap_requests`

### Step 5: Check Security Configuration
Make sure JWT authentication allows these endpoints for the appropriate roles:
- Employee endpoints: Accessible by own employee ID
- Manager endpoints (e.g., `/all`, `/approve`, `/reject`): Accessible by managers only

## Quick Checklist

- [ ] CORS configuration added
- [ ] LeaveController implemented with all 7 endpoints
- [ ] AttendanceController updated with 2 missing endpoints
- [ ] Service layer methods implemented
- [ ] Database tables exist
- [ ] Security configuration allows appropriate access
- [ ] JWT authentication working
- [ ] Test all endpoints with Postman

## Next Steps

1. **Apply CORS fix first** (see `CORS_FIX_GUIDE.md`) - This will fix all CORS errors
2. **Implement missing endpoints** (see code above)
3. **Restart Spring Boot application**
4. **Test in Angular frontend** - Errors should be resolved

## Testing After Fixes

Once you've made these backend changes:

1. Restart your Spring Boot application
2. In the Angular app, try to:
   - Login
   - View dashboard
   - Check attendance status
   - Submit leave request
   - View leave balance

All API calls should now work without 500 errors.
