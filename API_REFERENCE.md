# API Quick Reference

## Base URL
```
http://localhost:8080/api
```

## Authentication

### Login
```http
POST /auth/login
Content-Type: application/json

{
  "username": "emp",
  "password": "emp123",
  "role": "employee"
}

Response: 200 OK
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "E1001",
    "username": "emp",
    "role": "employee",
    "employeeId": "E1001"
  }
}
```

### Verify Token
```http
GET /auth/verify
Authorization: Bearer {token}

Response: 200 OK
{
  "id": "E1001",
  "username": "emp",
  "role": "employee",
  "employeeId": "E1001"
}
```

## Employees

### Get All Employees (Manager Only)
```http
GET /employees
Authorization: Bearer {token}
```

### Get Employee by ID
```http
GET /employees/{id}
Authorization: Bearer {token}
```

### Create Employee (Manager Only)
```http
POST /employees
Authorization: Bearer {token}
Content-Type: application/json

{
  "employeeId": "E1016",
  "name": "John Doe",
  "username": "johndoe",
  "password": "password123",
  "email": "john@company.com",
  "department": "IT",
  "role": "Employee"
}
```

### Update Employee
```http
PUT /employees/{id}
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "John Updated",
  "email": "john.updated@company.com"
}
```

### Search Employees
```http
GET /employees/search?term=john
Authorization: Bearer {token}
```

### Change Password
```http
POST /employees/{id}/change-password
Authorization: Bearer {token}
Content-Type: application/json

{
  "currentPassword": "old123",
  "newPassword": "new123"
}
```

## Leave Management

### Get Leave Requests
```http
GET /leaves/requests/{employeeId}
Authorization: Bearer {token}
```

### Get All Leave Requests (Manager)
```http
GET /leaves/requests/all
Authorization: Bearer {token}
```

### Get Leave Balance
```http
GET /leaves/balance/{employeeId}
Authorization: Bearer {token}

Response:
[
  {
    "employeeId": "E1001",
    "leaveType": "Vacation",
    "balanceDays": 15
  },
  {
    "employeeId": "E1001",
    "leaveType": "Sick",
    "balanceDays": 10
  }
]
```

### Submit Leave Request
```http
POST /leaves/requests
Authorization: Bearer {token}
Content-Type: application/json

{
  "employeeId": "E1001",
  "leaveType": "Vacation",
  "startDate": "2025-02-01",
  "endDate": "2025-02-03",
  "reason": "Family vacation"
}
```

### Approve Leave (Manager)
```http
PUT /leaves/requests/{leaveId}/approve
Authorization: Bearer {token}
```

### Reject Leave (Manager)
```http
PUT /leaves/requests/{leaveId}/reject
Authorization: Bearer {token}
```

## Attendance

### Get Attendance Records
```http
GET /attendance/{employeeId}
Authorization: Bearer {token}
```

### Get Today's Attendance
```http
GET /attendance/{employeeId}/today
Authorization: Bearer {token}

Response:
{
  "employeeId": "E1001",
  "clockInTime": "2025-01-15T09:00:00",
  "clockOutTime": null,
  "workHours": null
}
```

### Clock In
```http
POST /attendance/clock-in
Authorization: Bearer {token}
Content-Type: application/json

{
  "employeeId": "E1001"
}
```

### Clock Out
```http
POST /attendance/clock-out
Authorization: Bearer {token}
Content-Type: application/json

{
  "employeeId": "E1001"
}

Response:
{
  "employeeId": "E1001",
  "clockInTime": "2025-01-15T09:00:00",
  "clockOutTime": "2025-01-15T17:30:00",
  "workHours": 8.5
}
```

### Check if Clocked In
```http
GET /attendance/{employeeId}/is-clocked-in
Authorization: Bearer {token}

Response: true or false
```

## Shift Management

### Get Shifts for Employee
```http
GET /shifts/{employeeId}
Authorization: Bearer {token}
```

### Get All Shifts (Manager)
```http
GET /shifts/all
Authorization: Bearer {token}
```

### Create Shift (Manager)
```http
POST /shifts
Authorization: Bearer {token}
Content-Type: application/json

{
  "employeeId": "E1001",
  "date": "2025-02-01",
  "shiftType": "Morning"
}

Response:
{
  "shiftId": "S123456789",
  "employeeId": "E1001",
  "date": "2025-02-01",
  "shiftType": "Morning",
  "startTime": "09:00",
  "endTime": "17:00"
}
```

### Get Swap Requests
```http
GET /shifts/swap-requests?status=Pending
Authorization: Bearer {token}
```

### Request Shift Swap
```http
POST /shifts/swap-requests
Authorization: Bearer {token}
Content-Type: application/json

{
  "employeeId": "E1001",
  "date": "2025-02-01",
  "fromShift": "Morning",
  "toShift": "Evening"
}
```

### Approve Swap (Manager)
```http
PUT /shifts/swap-requests/{swapId}/approve
Authorization: Bearer {token}
```

### Reject Swap (Manager)
```http
PUT /shifts/swap-requests/{swapId}/reject
Authorization: Bearer {token}
```

## Common Response Codes

| Code | Meaning | Description |
|------|---------|-------------|
| 200 | OK | Request successful |
| 201 | Created | Resource created successfully |
| 204 | No Content | Delete successful |
| 400 | Bad Request | Validation error or invalid data |
| 401 | Unauthorized | Invalid or missing token |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource not found |
| 409 | Conflict | Business rule violation |
| 500 | Server Error | Internal server error |

## Error Response Format

```json
{
  "timestamp": "2025-01-15T10:30:00",
  "status": 400,
  "error": "Bad Request",
  "message": "Insufficient leave balance",
  "path": "/api/leaves/requests"
}
```

## Test Credentials

### Employee Account
- **Username:** emp
- **Password:** emp123
- **Role:** employee
- **Employee ID:** E1001

### Manager Account
- **Username:** mgnr
- **Password:** mgnr123
- **Role:** manager
- **Employee ID:** E1002

## Shift Types

| Type | Start Time | End Time |
|------|-----------|----------|
| Morning | 09:00 | 17:00 |
| Evening | 17:00 | 01:00 |
| Night | 01:00 | 09:00 |

## Leave Types

- **Sick**: 10 days per year
- **Vacation**: 15 days per year
- **Casual**: 5 days per year

## Status Values

### Leave Request Status
- `Pending`
- `Approved`
- `Rejected`

### Shift Swap Status
- `Pending`
- `Approved`
- `Rejected`

## Notes

1. All endpoints except `/auth/login` require JWT token
2. Manager endpoints return 403 if accessed by employee role
3. Dates should be in ISO format: `YYYY-MM-DD`
4. Timestamps in ISO format: `YYYY-MM-DDTHH:mm:ss`
5. Leave balance is automatically deducted upon approval
6. Cannot clock in twice without clocking out
7. Work hours are auto-calculated on clock out
8. Shift times are auto-assigned based on shift type
