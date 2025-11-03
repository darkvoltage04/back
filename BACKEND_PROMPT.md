# Spring Boot Backend Development Prompt for QuanTech Employee Management System

## Project Overview
Create a comprehensive Spring Boot backend for the QuanTech Employee Management System that handles employee management, leave requests, attendance tracking, and shift management.

## Technology Stack Requirements

### Core Technologies:
- **Spring Boot**: 3.2.x or latest
- **Java**: 17 or 21
- **Database**: MySQL or PostgreSQL
- **Build Tool**: Maven or Gradle
- **Security**: Spring Security with JWT
- **ORM**: Spring Data JPA / Hibernate

### Additional Dependencies:
- Spring Web
- Spring Data JPA
- Spring Security
- JWT (io.jsonwebtoken:jjwt)
- Lombok (optional, for reducing boilerplate)
- Spring Boot DevTools
- MySQL/PostgreSQL Driver
- Validation API
- Spring Boot Actuator (for monitoring)

## Database Schema

### 1. Employee Table
```sql
CREATE TABLE employees (
    employee_id VARCHAR(20) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,  -- BCrypt encoded
    email VARCHAR(100) UNIQUE,
    phone VARCHAR(20),
    department VARCHAR(50),
    designation VARCHAR(50),
    role VARCHAR(20) NOT NULL,  -- 'Employee' or 'Manager'
    dob DATE,
    address VARCHAR(255),
    joining_date DATE,
    manager_id VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (manager_id) REFERENCES employees(employee_id)
);
```

### 2. Leave Balance Table
```sql
CREATE TABLE leave_balance (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    employee_id VARCHAR(20) NOT NULL,
    leave_type VARCHAR(20) NOT NULL,  -- 'Sick', 'Vacation', 'Casual'
    balance_days INT NOT NULL DEFAULT 0,
    year INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (employee_id) REFERENCES employees(employee_id),
    UNIQUE KEY unique_leave_balance (employee_id, leave_type, year)
);
```

### 3. Leave Requests Table
```sql
CREATE TABLE leave_requests (
    leave_id VARCHAR(50) PRIMARY KEY,
    employee_id VARCHAR(20) NOT NULL,
    leave_type VARCHAR(20) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'Pending',  -- 'Pending', 'Approved', 'Rejected'
    reason TEXT,
    approved_by VARCHAR(20),
    approved_date TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (employee_id) REFERENCES employees(employee_id),
    FOREIGN KEY (approved_by) REFERENCES employees(employee_id)
);
```

### 4. Attendance Table
```sql
CREATE TABLE attendance (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    employee_id VARCHAR(20) NOT NULL,
    clock_in_time TIMESTAMP NOT NULL,
    clock_out_time TIMESTAMP,
    work_hours DECIMAL(5,2),
    attendance_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (employee_id) REFERENCES employees(employee_id),
    INDEX idx_employee_date (employee_id, attendance_date)
);
```

### 5. Shifts Table
```sql
CREATE TABLE shifts (
    shift_id VARCHAR(50) PRIMARY KEY,
    employee_id VARCHAR(20) NOT NULL,
    date DATE NOT NULL,
    shift_type VARCHAR(20) NOT NULL,  -- 'Morning', 'Evening', 'Night'
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (employee_id) REFERENCES employees(employee_id),
    UNIQUE KEY unique_employee_shift (employee_id, date)
);
```

### 6. Shift Swap Requests Table
```sql
CREATE TABLE shift_swap_requests (
    swap_id VARCHAR(50) PRIMARY KEY,
    employee_id VARCHAR(20) NOT NULL,
    date DATE NOT NULL,
    from_shift VARCHAR(20) NOT NULL,
    to_shift VARCHAR(20) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'Pending',
    requested_by VARCHAR(20) NOT NULL,
    approved_by VARCHAR(20),
    approved_date TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (employee_id) REFERENCES employees(employee_id),
    FOREIGN KEY (requested_by) REFERENCES employees(employee_id),
    FOREIGN KEY (approved_by) REFERENCES employees(employee_id)
);
```

## REST API Endpoints

### Authentication Endpoints (Public)

#### 1. POST `/api/auth/login`
**Request Body:**
```json
{
  "username": "string",
  "password": "string",
  "role": "employee" | "manager"
}
```
**Response:**
```json
{
  "token": "jwt_token_string",
  "user": {
    "id": "E1001",
    "username": "emp",
    "role": "employee",
    "employeeId": "E1001"
  }
}
```

#### 2. GET `/api/auth/verify`
**Headers:** `Authorization: Bearer {token}`
**Response:**
```json
{
  "id": "E1001",
  "username": "emp",
  "role": "employee",
  "employeeId": "E1001"
}
```

#### 3. POST `/api/auth/logout`
**Headers:** `Authorization: Bearer {token}`
**Response:** 200 OK

### Employee Endpoints (Protected)

#### 1. GET `/api/employees`
Get all employees (Manager only)
**Response:** Array of Employee objects

#### 2. GET `/api/employees/{id}`
Get employee by ID
**Response:** Employee object

#### 3. POST `/api/employees`
Create new employee (Manager only)
**Request Body:** Employee object
**Response:** Created Employee object

#### 4. PUT `/api/employees/{id}`
Update employee (Manager only or own profile)
**Request Body:** Employee object
**Response:** Updated Employee object

#### 5. DELETE `/api/employees/{id}`
Delete employee (Manager only)
**Response:** 204 No Content

#### 6. GET `/api/employees/search?term={term}`
Search employees by name, ID, or department
**Response:** Array of Employee objects

#### 7. POST `/api/employees/{id}/change-password`
Change employee password
**Request Body:**
```json
{
  "currentPassword": "string",
  "newPassword": "string"
}
```
**Response:**
```json
{
  "success": true,
  "message": "Password changed successfully"
}
```

### Leave Endpoints (Protected)

#### 1. GET `/api/leaves/requests`
Get all leave requests (Manager only)
**Response:** Array of LeaveRequest objects

#### 2. GET `/api/leaves/requests/{employeeId}`
Get leave requests for specific employee
**Response:** Array of LeaveRequest objects

#### 3. GET `/api/leaves/requests/all`
Get all leave requests (Manager only)
**Response:** Array of LeaveRequest objects

#### 4. GET `/api/leaves/balance/{employeeId}`
Get leave balance for employee
**Response:** Array of LeaveBalance objects

#### 5. POST `/api/leaves/requests`
Submit leave request
**Request Body:**
```json
{
  "employeeId": "E1001",
  "leaveType": "Vacation",
  "startDate": "2025-01-15",
  "endDate": "2025-01-17",
  "reason": "Family vacation"
}
```
**Response:** Created LeaveRequest object

#### 6. PUT `/api/leaves/requests/{leaveId}/approve`
Approve leave request (Manager only)
**Response:** Updated LeaveRequest object

#### 7. PUT `/api/leaves/requests/{leaveId}/reject`
Reject leave request (Manager only)
**Response:** Updated LeaveRequest object

### Attendance Endpoints (Protected)

#### 1. GET `/api/attendance`
Get all attendance records (Manager only)
**Response:** Array of Attendance objects

#### 2. GET `/api/attendance/{employeeId}`
Get attendance for specific employee
**Response:** Array of Attendance objects

#### 3. GET `/api/attendance/{employeeId}/today`
Get today's attendance for employee
**Response:** Attendance object or null

#### 4. POST `/api/attendance/clock-in`
Clock in for work
**Request Body:**
```json
{
  "employeeId": "E1001"
}
```
**Response:** Created Attendance object

#### 5. POST `/api/attendance/clock-out`
Clock out from work
**Request Body:**
```json
{
  "employeeId": "E1001"
}
```
**Response:** Updated Attendance object with work hours

#### 6. GET `/api/attendance/{employeeId}/is-clocked-in`
Check if employee is currently clocked in
**Response:**
```json
true
```

### Shift Endpoints (Protected)

#### 1. GET `/api/shifts`
Get all shifts (Manager only)
**Response:** Array of Shift objects

#### 2. GET `/api/shifts/{employeeId}`
Get shifts for specific employee
**Response:** Array of Shift objects

#### 3. GET `/api/shifts/all`
Get all shifts with employee details (Manager only)
**Response:** Array of Shift objects

#### 4. POST `/api/shifts`
Create new shift (Manager only)
**Request Body:**
```json
{
  "employeeId": "E1001",
  "date": "2025-01-15",
  "shiftType": "Morning"
}
```
**Response:** Created Shift object
- Automatically calculates start_time and end_time based on shiftType
- Morning: 09:00-17:00, Evening: 17:00-01:00, Night: 01:00-09:00

#### 5. GET `/api/shifts/swap-requests?status={status}`
Get shift swap requests
**Query Param:** status (optional): "Pending", "Approved", "Rejected"
**Response:** Array of ShiftSwapRequest objects

#### 6. POST `/api/shifts/swap-requests`
Request shift swap
**Request Body:**
```json
{
  "employeeId": "E1001",
  "date": "2025-01-15",
  "fromShift": "Morning",
  "toShift": "Evening"
}
```
**Response:** Created ShiftSwapRequest object

#### 7. PUT `/api/shifts/swap-requests/{swapId}/approve`
Approve shift swap (Manager only)
**Response:** Updated ShiftSwapRequest object
- Also updates the actual shift record

#### 8. PUT `/api/shifts/swap-requests/{swapId}/reject`
Reject shift swap (Manager only)
**Response:** Updated ShiftSwapRequest object

## Security Configuration

### JWT Configuration:
- Secret Key: Use environment variable or application.properties
- Token Expiration: 24 hours (configurable)
- Token Prefix: "Bearer "
- Header: "Authorization"

### CORS Configuration:
```java
@Configuration
public class CorsConfig {
    @Bean
    public CorsFilter corsFilter() {
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowCredentials(true);
        config.addAllowedOrigin("http://localhost:4200");
        config.addAllowedHeader("*");
        config.addAllowedMethod("*");
        source.registerCorsConfiguration("/api/**", config);
        return new CorsFilter(source);
    }
}
```

### Role-Based Access:
- **Public**: `/api/auth/**`
- **Employee Role**: Can access own data, submit requests
- **Manager Role**: Can access all data, approve/reject requests, manage employees

## Validation Rules

### Employee:
- employee_id: Required, unique, pattern: E\\d{4}
- username: Required, unique, 3-50 characters
- password: Required, min 6 characters (encrypted with BCrypt)
- email: Valid email format
- role: Required, must be "Employee" or "Manager"

### Leave Request:
- employee_id: Required, must exist
- leave_type: Required, must be "Sick", "Vacation", or "Casual"
- start_date: Required, cannot be in past
- end_date: Required, must be >= start_date
- Validate sufficient leave balance before approval

### Attendance:
- employee_id: Required, must exist
- clock_in_time: Required
- Cannot clock in twice in same day without clocking out
- work_hours: Auto-calculated on clock out

### Shift:
- employee_id: Required, must exist
- date: Required, cannot be in past
- shift_type: Required, must be "Morning", "Evening", or "Night"
- Unique constraint: one employee cannot have multiple shifts on same date

## Business Logic

### Leave Approval:
1. Verify manager role
2. Check leave balance
3. Calculate leave days (end_date - start_date + 1)
4. Deduct from leave balance upon approval
5. Update leave_requests table with status and approver info

### Attendance Clock Out:
1. Find today's clock-in record
2. Calculate work hours: (clock_out_time - clock_in_time)
3. Update attendance record with clock_out_time and work_hours

### Shift Swap Approval:
1. Verify manager role
2. Update swap request status
3. Update actual shift record with new shift type and times
4. Log approval details

## Sample Data Initialization

Create a data initializer that populates:
- 2 test users: 
  - Username: "emp", Password: "emp123", Role: "employee", ID: "E1001"
  - Username: "mgnr", Password: "mgnr123", Role: "manager", ID: "E1002"
- Default leave balances for all employees (Sick: 10, Vacation: 15, Casual: 5)
- Sample attendance records for last 7 days
- Sample shifts for current month

## Error Handling

Implement global exception handler with:
- 400 Bad Request: Validation errors
- 401 Unauthorized: Invalid/expired token
- 403 Forbidden: Insufficient permissions
- 404 Not Found: Resource not found
- 409 Conflict: Business rule violations (e.g., already clocked in)
- 500 Internal Server Error: Unexpected errors

Return standardized error response:
```json
{
  "timestamp": "2025-01-01T10:00:00",
  "status": 400,
  "error": "Bad Request",
  "message": "Validation failed",
  "path": "/api/leaves/requests"
}
```

## Application Properties

```properties
# Server
server.port=8080

# Database
spring.datasource.url=jdbc:mysql://localhost:3306/quantech_db
spring.datasource.username=root
spring.datasource.password=yourpassword
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true

# JWT
jwt.secret=your-secret-key-at-least-256-bits
jwt.expiration=86400000

# Logging
logging.level.root=INFO
logging.level.com.quantech=DEBUG
```

## Project Structure

```
src/main/java/com/quantech/
├── config/
│   ├── SecurityConfig.java
│   ├── CorsConfig.java
│   └── JwtConfig.java
├── controller/
│   ├── AuthController.java
│   ├── EmployeeController.java
│   ├── LeaveController.java
│   ├── AttendanceController.java
│   └── ShiftController.java
├── model/
│   ├── Employee.java
│   ├── LeaveRequest.java
│   ├── LeaveBalance.java
│   ├── Attendance.java
│   ├── Shift.java
│   └── ShiftSwapRequest.java
├── repository/
│   ├── EmployeeRepository.java
│   ├── LeaveRequestRepository.java
│   ├── LeaveBalanceRepository.java
│   ├── AttendanceRepository.java
│   ├── ShiftRepository.java
│   └── ShiftSwapRepository.java
├── service/
│   ├── AuthService.java
│   ├── EmployeeService.java
│   ├── LeaveService.java
│   ├── AttendanceService.java
│   └── ShiftService.java
├── security/
│   ├── JwtTokenProvider.java
│   ├── JwtAuthenticationFilter.java
│   └── UserDetailsServiceImpl.java
├── dto/
│   ├── LoginRequest.java
│   ├── LoginResponse.java
│   ├── ErrorResponse.java
│   └── (other DTOs as needed)
└── exception/
    ├── GlobalExceptionHandler.java
    ├── ResourceNotFoundException.java
    ├── UnauthorizedException.java
    └── BusinessRuleException.java
```

## Testing Requirements

Implement:
1. Unit tests for services (MockMvc, Mockito)
2. Integration tests for repositories
3. API tests for controllers
4. Security tests for authentication/authorization

## Deployment Considerations

1. Use environment variables for sensitive data
2. Enable HTTPS in production
3. Implement rate limiting for API endpoints
4. Add API documentation with Swagger/OpenAPI
5. Set up logging and monitoring
6. Configure database connection pooling
7. Enable Spring Boot Actuator for health checks

## Additional Features (Optional Enhancements)

1. **Email Notifications**: Send email on leave approval/rejection
2. **Report Generation**: PDF reports for attendance, leaves
3. **Dashboard Analytics**: KPIs, charts data endpoints
4. **File Upload**: Employee documents, profile pictures
5. **Audit Logging**: Track all CRUD operations
6. **Pagination**: For list endpoints
7. **Search & Filter**: Advanced filtering options
8. **Caching**: Redis for frequently accessed data
9. **Batch Operations**: Bulk employee imports
10. **Websockets**: Real-time notifications

## Success Criteria

The backend is complete when:
1. ✅ All REST endpoints are implemented and tested
2. ✅ JWT authentication works correctly
3. ✅ Role-based authorization is enforced
4. ✅ Database schema is created with proper relationships
5. ✅ Business logic validation is implemented
6. ✅ Error handling returns meaningful messages
7. ✅ CORS is configured for Angular frontend
8. ✅ Sample data is initialized on first run
9. ✅ API documentation is available
10. ✅ Integration with Angular frontend works end-to-end

## Getting Started Command

```bash
# Using Spring Initializr or
spring init --dependencies=web,data-jpa,security,mysql,lombok,validation,actuator --build=maven --java-version=17 --packaging=jar --name=quantech-backend --group-id=com.quantech --artifact-id=employee-management quantech-backend

cd quantech-backend
# Implement the code as per specifications above
mvn clean install
mvn spring-boot:run
```

Good luck with your Spring Boot backend development!
