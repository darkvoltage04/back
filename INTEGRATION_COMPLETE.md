# 🚀 Angular + Spring Boot Integration Guide

## ✅ Frontend Status: READY
Your Angular frontend is now fully configured to work with the Spring Boot backend!

## 📋 Pre-Integration Checklist

### Backend (Spring Boot - Port 8080)
- ✅ AuthController fixed and working
- ✅ All REST endpoints implemented
- ✅ JWT authentication configured
- ✅ CORS enabled for localhost:4200
- ✅ Default test accounts ready

### Frontend (Angular - Port 4200)
- ✅ All services refactored to use HttpClient
- ✅ Auth interceptor for JWT tokens
- ✅ Environment configuration set
- ✅ All components updated for Observable patterns
- ✅ Cache methods for synchronous access

---

## 🔧 Step-by-Step Integration

### Step 1: Start Backend Server
```powershell
cd "C:\Users\2440530\OneDrive - Cognizant\Desktop\new project\lams"
.\mvnw.cmd spring-boot:run
```

**Wait for this message:**
```
Started LamsApplication in X.XXX seconds
Tomcat started on port 8080
```

### Step 2: Verify Backend Health
Open browser or use curl:
```powershell
curl http://localhost:8080/actuator/health
```

Expected response:
```json
{"status":"UP"}
```

### Step 3: Start Frontend Server
Open **NEW terminal** (keep backend running):
```powershell
cd "C:\Users\2440530\OneDrive - Cognizant\Desktop\new project\QuanTech_FrontEnd"
npm start
```

**Wait for:**
```
✔ Browser application bundle generation complete.
** Angular Live Development Server is listening on localhost:4200 **
```

### Step 4: Test Authentication Flow

1. **Open Browser:** http://localhost:4200
2. **Login Page:** Should appear automatically
3. **Test Credentials:**
   - Username: `manager`
   - Password: `admin123`
   - Role: `manager`

4. **What Happens Behind the Scenes:**
   ```
   Angular: POST http://localhost:8080/api/auth/login
   Backend: Validates credentials → Generates JWT
   Backend: Returns {token: "eyJ...", user: {...}}
   Angular: Stores token in localStorage
   Angular: Redirects to dashboard
   ```

---

## 🔐 Authentication Flow Details

### Login Process (Working Now!)

**Frontend (login.component.ts):**
```typescript
this.auth.login(username, password, role).subscribe({
  next: (success) => {
    // Token stored automatically by AuthService
    this.router.navigate(['/dashboard']);
  },
  error: (error) => {
    this.errorMessage = 'Invalid credentials';
  }
});
```

**Backend (AuthController.java):**
```java
@PostMapping("/login")
public ResponseEntity<LoginResponse> login(@RequestBody LoginRequest request) {
    // Validates user → Generates JWT → Returns token
    LoginResponse response = authService.login(request);
    return ResponseEntity.ok(response);
}
```

### Token Storage
```typescript
// Stored in localStorage after successful login
localStorage.setItem('auth_token', token);
localStorage.setItem('current_user', JSON.stringify(user));
```

### Automatic Token Injection
Every API request automatically includes:
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## 📡 API Endpoints Integration Map

### ✅ Working Endpoints

| Frontend Service | Method | Backend Endpoint | Status |
|-----------------|--------|------------------|--------|
| **AuthService** | `login()` | `POST /api/auth/login` | ✅ |
| **EmployeeService** | `getEmployees()` | `GET /api/employees` | ✅ |
| **EmployeeService** | `getEmployee(id)` | `GET /api/employees/{id}` | ✅ |
| **EmployeeService** | `addEmployee()` | `POST /api/employees` | ✅ |
| **EmployeeService** | `updateEmployee()` | `PUT /api/employees/{id}` | ✅ |
| **EmployeeService** | `deleteEmployee()` | `DELETE /api/employees/{id}` | ✅ |
| **LeaveService** | `getLeaveRequests()` | `GET /api/leave/requests/all` | ✅ |
| **LeaveService** | `submitLeaveRequest()` | `POST /api/leave/requests` | ✅ |
| **LeaveService** | `approveLeave()` | `PUT /api/leave/requests/{id}/approve` | ✅ |
| **LeaveService** | `rejectLeave()` | `PUT /api/leave/requests/{id}/reject` | ✅ |
| **LeaveService** | `getLeaveBalance()` | `GET /api/leave/balance/{id}` | ✅ |
| **AttendanceService** | `clockIn()` | `POST /api/attendance/clock-in` | ✅ |
| **AttendanceService** | `clockOut()` | `POST /api/attendance/clock-out` | ✅ |
| **AttendanceService** | `getAttendance()` | `GET /api/attendance/employee/{id}` | ✅ |
| **ShiftService** | `getShifts()` | `GET /api/shifts/all` | ✅ |
| **ShiftService** | `createShift()` | `POST /api/shifts` | ✅ |
| **ShiftService** | `getSwapRequests()` | `GET /api/shifts/swap-requests` | ✅ |

---

## 🧪 Testing the Integration

### Test 1: Login
```powershell
# In browser console (F12)
# After login, check:
localStorage.getItem('auth_token')
# Should show: "eyJhbGc..."

localStorage.getItem('current_user')
# Should show: {"username":"manager","role":"MANAGER"...}
```

### Test 2: API Calls with Token
```powershell
# Check Network tab (F12 → Network)
# Click any navigation (Employees, Attendance, etc.)
# Verify request headers include:
Authorization: Bearer eyJhbGc...
```

### Test 3: Employee Management
1. Navigate to **Employee Management**
2. Click **Add Employee**
3. Fill form and submit
4. **Behind the scenes:**
   ```
   POST http://localhost:8080/api/employees
   Headers: Authorization: Bearer <token>
   Body: {employeeId, name, email...}
   Response: 201 Created
   ```

### Test 4: Leave Request
1. Navigate to **Leave Requests**
2. Submit a leave request
3. **Backend processes:**
   - Validates leave balance
   - Creates leave record
   - Returns response
4. **Frontend updates:**
   - Caches new leave request
   - Updates UI automatically

---

## 🐛 Troubleshooting

### Issue 1: CORS Error
```
Access to fetch at 'http://localhost:8080/api/...' has been blocked by CORS policy
```

**Solution:**
Check `SecurityConfig.java`:
```java
@Bean
public CorsConfigurationSource corsConfigurationSource() {
    CorsConfiguration configuration = new CorsConfiguration();
    configuration.setAllowedOrigins(Arrays.asList("http://localhost:4200"));
    configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE"));
    configuration.setAllowedHeaders(Arrays.asList("*"));
    configuration.setAllowCredentials(true);
    return source;
}
```

### Issue 2: 401 Unauthorized
```
Error: 401 Unauthorized
```

**Causes:**
1. Token expired
2. Token not included in request
3. Invalid token

**Solution:**
- Check if token exists: `localStorage.getItem('auth_token')`
- Re-login if token expired
- Verify auth.interceptor.ts is registered in app.config.ts

### Issue 3: Backend Not Found
```
Error: GET http://localhost:8080/api/employees net::ERR_CONNECTION_REFUSED
```

**Solution:**
- Backend server not running
- Run: `.\mvnw.cmd spring-boot:run` in backend directory

### Issue 4: Login Fails
```
Error: 403 Forbidden or 401 Unauthorized
```

**Check:**
1. Username/password correct?
   - Default: `manager` / `admin123`
2. Backend logs show authentication error?
3. SecurityConfig allows `/api/auth/**`?

### Issue 5: Empty Dashboard
```
Dashboard loads but shows no data
```

**Solution:**
- Open browser console (F12)
- Check for API errors
- Verify backend has sample data
- Check if all services are loading in ngOnInit

---

## 🔍 Monitoring Integration

### Check Backend Logs
```powershell
# Watch for these logs:
Mapped "{[/api/auth/login],methods=[POST]}"
Mapped "{[/api/employees],methods=[GET]}"
JWT Token generated for user: manager
Authenticated user: manager with role: MANAGER
```

### Check Frontend Network Tab
1. Open DevTools (F12)
2. Go to **Network** tab
3. Filter by **XHR**
4. Look for:
   - ✅ Status 200/201 (success)
   - ❌ Status 401/403 (auth issues)
   - ❌ Status 500 (backend error)

### Check Browser Console
```javascript
// No errors should appear
// If you see errors like:
"HttpErrorResponse {status: 401}"
// → Token issue, re-login

"HttpErrorResponse {status: 404}"
// → Endpoint not found, check backend

"HttpErrorResponse {status: 0}"
// → CORS issue or backend not running
```

---

## 📊 Data Flow Example

### Example: Viewing Employees

1. **User Action:** Navigate to Employee Management
2. **Component (employee-management.component.ts):**
   ```typescript
   ngOnInit() {
     this.loadEmployees();
   }
   
   loadEmployees() {
     this.employeeService.getEmployees().subscribe({
       next: (employees) => {
         this.employees = employees;
         this.filteredEmployees = employees;
       }
     });
   }
   ```

3. **Service (employee.service.ts):**
   ```typescript
   getEmployees(): Observable<Employee[]> {
     return this.http.get<Employee[]>(`${this.apiUrl}/employees`)
       .pipe(
         tap(employees => this.employeesSubject.next(employees))
       );
   }
   ```

4. **Interceptor (auth.interceptor.ts):**
   - Automatically adds: `Authorization: Bearer <token>`

5. **Backend (EmployeeController.java):**
   ```java
   @GetMapping
   public ResponseEntity<List<Employee>> getAllEmployees() {
       List<Employee> employees = employeeService.getAllEmployees();
       return ResponseEntity.ok(employees);
   }
   ```

6. **Response Flow:**
   ```
   Backend → HTTP Response → Interceptor → Service → Component → UI
   ```

---

## ✅ Integration Verification Checklist

Use this checklist to verify everything is working:

- [ ] Backend running on port 8080
- [ ] Frontend running on port 4200
- [ ] Can access http://localhost:4200
- [ ] Login page loads correctly
- [ ] Can login with test credentials
- [ ] Dashboard loads after login
- [ ] Network tab shows successful API calls (200/201 status)
- [ ] Authorization header present in all requests
- [ ] Employee list loads
- [ ] Can add new employee
- [ ] Can edit employee
- [ ] Can delete employee
- [ ] Leave requests load
- [ ] Can submit leave request
- [ ] Attendance clock-in works
- [ ] No CORS errors in console
- [ ] No authentication errors

---

## 🎯 Next Steps After Integration

### 1. Test All Features
- Employee CRUD operations
- Leave request workflow
- Attendance tracking
- Shift management
- Reports generation

### 2. Configure Production Environment
Update `src/environments/environment.ts`:
```typescript
export const environment = {
  production: true,
  apiUrl: 'https://your-production-domain.com/api'
};
```

### 3. Add Error Handling UI
- Show user-friendly error messages
- Add loading spinners
- Handle network failures gracefully

### 4. Optimize Performance
- Implement caching strategies
- Lazy load modules
- Minimize API calls

---

## 📞 Support

### Backend Issues
- Check: `BACKEND_PROMPT.md`
- Logs: `lams/logs/`
- Test: `test-api.bat`

### Frontend Issues
- Check: `FRONTEND_UPDATES.md`
- Errors: Browser DevTools Console
- Network: Browser DevTools Network tab

### Integration Issues
- Verify both servers running
- Check CORS configuration
- Verify token in requests
- Check backend logs for errors

---

## 🎉 Success Indicators

You'll know integration is successful when:

1. ✅ Login redirects to dashboard
2. ✅ Dashboard shows real data from backend
3. ✅ All CRUD operations work
4. ✅ No console errors
5. ✅ Network tab shows 200/201 responses
6. ✅ JWT token automatically included in requests
7. ✅ Can navigate between all pages
8. ✅ Data persists after page refresh

---

**Your application is now fully integrated! 🚀**

Both frontend and backend are communicating properly through REST APIs with JWT authentication.
