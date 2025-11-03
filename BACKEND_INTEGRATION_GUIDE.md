# QuanTech Employee Management System - Backend Integration Guide

## Overview
This document outlines the changes made to the Angular frontend to support Spring Boot backend integration.

## Changes Made

### 1. Environment Configuration
- **Created**: `src/environments/environment.ts` and `environment.development.ts`
- **Purpose**: Centralized API URL configuration
- **Default API URL**: `http://localhost:8080/api`

### 2. HTTP Client Setup
- **Updated**: `src/app/app.config.ts`
- **Added**: `provideHttpClient` with `authInterceptor`
- All HTTP requests now automatically include JWT Bearer tokens

### 3. Authentication Interceptor
- **Created**: `src/app/interceptors/auth.interceptor.ts`
- **Purpose**: Automatically adds `Authorization: Bearer <token>` header to all HTTP requests
- Tokens are stored in localStorage

### 4. Service Layer Updates
All services have been updated to use HTTP calls instead of localStorage:

#### AuthService (`src/app/services/auth.service.ts`)
- `login()`: Now returns `Observable<boolean>` and calls `/api/auth/login`
- Token management with localStorage
- Automatic token verification on app load

#### EmployeeService (`src/app/services/employee.service.ts`)
- `getEmployees()`: GET `/api/employees`
- `getEmployee(id)`: GET `/api/employees/{id}`
- `addEmployee()`: POST `/api/employees`
- `updateEmployee()`: PUT `/api/employees/{id}`
- `deleteEmployee()`: DELETE `/api/employees/{id}`
- `search()`: GET `/api/employees/search?term={term}`
- `changePassword()`: POST `/api/employees/{id}/change-password`

#### LeaveService (`src/app/services/leave.service.ts`)
- `getLeaveRequests()`: GET `/api/leaves/requests` or `/api/leaves/requests/{employeeId}`
- `getAllLeaveRequests()`: GET `/api/leaves/requests/all`
- `getLeaveBalance()`: GET `/api/leaves/balance/{employeeId}`
- `submitRequest()`: POST `/api/leaves/requests`
- `approveRequest()`: PUT `/api/leaves/requests/{id}/approve`
- `rejectRequest()`: PUT `/api/leaves/requests/{id}/reject`

#### AttendanceService (`src/app/services/attendance.service.ts`)
- `getAttendance()`: GET `/api/attendance` or `/api/attendance/{employeeId}`
- `getTodayAttendance()`: GET `/api/attendance/{employeeId}/today`
- `clockIn()`: POST `/api/attendance/clock-in`
- `clockOut()`: POST `/api/attendance/clock-out`
- `isClockedIn()`: GET `/api/attendance/{employeeId}/is-clocked-in`

#### ShiftService (`src/app/services/shift.service.ts`)
- `getShifts()`: GET `/api/shifts` or `/api/shifts/{employeeId}`
- `getAllShifts()`: GET `/api/shifts/all`
- `createShift()`: POST `/api/shifts`
- `getSwapRequests()`: GET `/api/shifts/swap-requests?status={status}`
- `requestShiftSwap()`: POST `/api/shifts/swap-requests`
- `approveSwapRequest()`: PUT `/api/shifts/swap-requests/{id}/approve`
- `rejectSwapRequest()`: PUT `/api/shifts/swap-requests/{id}/reject`

## Component Updates Required

Since services now return Observables instead of synchronous data, components need to be updated:

### Before (Old Pattern):
```typescript
const employees = this.employeeService.getEmployees();
```

### After (New Pattern):
```typescript
this.employeeService.getEmployees().subscribe(employees => {
  // Handle employees data
});
```

### Using Signals with Async Data:
```typescript
employees = signal<Employee[]>([]);

ngOnInit() {
  this.employeeService.getEmployees().subscribe(data => {
    this.employees.set(data);
  });
}
```

## Running the Application

### Development Mode:
```bash
npm install
npm start
```

The application will run on `http://localhost:4200` and expect the backend at `http://localhost:8080`.

### Backend Requirements:
- Spring Boot backend running on port 8080
- CORS enabled for `http://localhost:4200`
- JWT authentication implemented
- All REST endpoints as documented above

## Next Steps

1. ✅ Frontend services updated to use HTTP
2. ⏳ Update components to handle Observable responses
3. ⏳ Create Spring Boot backend (see BACKEND_PROMPT.md)
4. ⏳ Test end-to-end integration
5. ⏳ Handle error scenarios and loading states
6. ⏳ Add proper error handling UI

## Important Notes

- **Authentication**: Components using `AuthService.login()` need to subscribe to the Observable
- **Error Handling**: Add proper error handling in components (loading states, error messages)
- **CORS**: Backend must allow requests from `http://localhost:4200`
- **JWT Tokens**: Tokens are stored in localStorage with key `auth_token`
- **Cache**: Services maintain local signal-based caches for performance

## Security Considerations

1. JWT tokens are stored in localStorage (consider HttpOnly cookies for production)
2. All authenticated requests include Bearer token via interceptor
3. Token expiry handling should be implemented
4. Refresh token mechanism recommended for production

## Environment Variables

Update `environment.ts` for production:
```typescript
export const environment = {
  production: true,
  apiUrl: 'https://your-production-api.com/api'
};
```
