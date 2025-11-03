# QuanTech LAMS - Leave & Attendance Management System (Frontend)

**Angular 19 Frontend Application** for employee leave and attendance management system.

[![Angular](https://img.shields.io/badge/Angular-19.x-red.svg)](https://angular.io/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue.svg)](https://www.typescriptlang.org/)
[![Status](https://img.shields.io/badge/Status-Ready%20for%20Integration-green.svg)]()

## 🎯 Overview

QuanTech LAMS Frontend is a modern, responsive Angular application for managing employee leave requests, attendance tracking, and shift scheduling. It integrates seamlessly with the Spring Boot backend via RESTful APIs with JWT authentication.

## ✨ Key Features

### For Employees
- ✅ Personal profile management
- ✅ Submit and track leave requests
- ✅ Check leave balance
- ✅ Clock in/out for attendance
- ✅ View attendance history
- ✅ Request shift swaps
- ✅ Dashboard with personal KPIs

### For Managers
- ✅ All employee features
- ✅ Employee management (add/edit/delete)
- ✅ Approve/reject leave requests
- ✅ View team attendance
- ✅ Manage shifts and schedules
- ✅ Approve shift swap requests
- ✅ Generate reports and analytics

## 🚀 Quick Start

### Prerequisites
- Node.js 18.x or higher
- npm 9.x or higher
- Angular CLI 19.x: `npm install -g @angular/cli@19`
- Backend server running on `localhost:8080`

### Installation

```powershell
# Install dependencies
npm install

# Start development server
npm start
```

Open browser: **http://localhost:4200**

### Test Credentials
- **Manager:** `manager` / `admin123`
- **Employee:** `john.doe` / `password123`

## 📡 Backend Integration

### Start Backend First
```powershell
cd "C:\Users\2440530\OneDrive - Cognizant\Desktop\new project\lams"
.\mvnw.cmd spring-boot:run
```

### API Configuration
- **Development:** `http://localhost:8080/api`
- **Production:** Configure in `src/environments/environment.ts`

### Authentication
- JWT-based authentication
- Token automatically injected via HTTP interceptor
- Stored in localStorage

## 🛠 Tech Stack

- **Angular:** 19.x
- **TypeScript:** 5.x
- **RxJS:** 7.x (Reactive programming)
- **Angular Signals:** Latest (State management)
- **HttpClient:** API communication
- **CSS3:** Styling

## 📁 Project Structure

```
src/
├── app/
│   ├── features/           # Feature components
│   │   ├── login/
│   │   ├── dashboard/
│   │   ├── employee-management/
│   │   ├── leave-requests/
│   │   ├── attendance/
│   │   └── shifts/
│   ├── services/          # Business logic
│   │   ├── auth.service.ts
│   │   ├── employee.service.ts
│   │   ├── leave.service.ts
│   │   ├── attendance.service.ts
│   │   └── shift.service.ts
│   ├── guards/            # Route protection
│   ├── interceptors/      # HTTP interceptor
│   │   └── auth.interceptor.ts
│   ├── models/            # TypeScript interfaces
│   └── app.routes.ts      # Routing configuration
├── environments/          # Environment configs
└── assets/               # Static files
```

## 📜 Available Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Start dev server (port 4200) |
| `npm run build` | Build for production |
| `npm test` | Run unit tests |
| `ng generate component <name>` | Generate component |
| `ng generate service <name>` | Generate service |

## 🔌 API Endpoints

Complete list of integrated endpoints:

### Authentication
- `POST /api/auth/login` - User login

### Employee Management
- `GET /api/employees` - Get all employees
- `GET /api/employees/{id}` - Get employee by ID
- `POST /api/employees` - Create employee (Manager)
- `PUT /api/employees/{id}` - Update employee
- `DELETE /api/employees/{id}` - Delete employee (Manager)

### Leave Management
- `GET /api/leave/requests/all` - Get all leave requests (Manager)
- `POST /api/leave/requests` - Submit leave request
- `PUT /api/leave/requests/{id}/approve` - Approve leave (Manager)
- `PUT /api/leave/requests/{id}/reject` - Reject leave (Manager)
- `GET /api/leave/balance/{id}` - Get leave balance

### Attendance
- `POST /api/attendance/clock-in` - Clock in
- `POST /api/attendance/clock-out` - Clock out
- `GET /api/attendance/employee/{id}` - Get attendance records

### Shift Management
- `GET /api/shifts/all` - Get all shifts (Manager)
- `POST /api/shifts` - Create shift (Manager)
- `GET /api/shifts/swap-requests` - Get swap requests
- `POST /api/shifts/swap-requests` - Request shift swap

**Full API documentation:** See `API_REFERENCE.md`

## 🐛 Troubleshooting

### CORS Error
Ensure backend `SecurityConfig` allows `http://localhost:4200`

### 401 Unauthorized
- Check if logged in
- Verify token: `localStorage.getItem('auth_token')`
- Re-login if token expired

### Backend Connection Refused
Start backend server first on port 8080

### npm install fails
```powershell
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

## 📚 Documentation

| Document | Description |
|----------|-------------|
| `BACKEND_PROMPT.md` | Complete backend specification |
| `API_REFERENCE.md` | API endpoint reference |
| `INTEGRATION_COMPLETE.md` | Integration guide |
| `FRONTEND_STATUS.md` | Component status report |

## 🚢 Deployment

### Build for Production
```powershell
npm run build
```
Output: `dist/quan-tech-front-end/browser/`

### Update Production API
Edit `src/environments/environment.ts`:
```typescript
apiUrl: 'https://api.yourcompany.com/api'
```

## 📝 Testing Checklist

- [ ] Login with both manager and employee credentials
- [ ] View dashboard with real data
- [ ] Add/edit/delete employee
- [ ] Submit leave request
- [ ] Approve leave request (manager)
- [ ] Clock in/out
- [ ] Request shift swap

## 🎉 Status

✅ **READY FOR PRODUCTION INTEGRATION**

All services converted to HTTP, components updated for Observable patterns, JWT authentication configured, and backend integration complete.

---

**Version:** 1.0.0  
**Last Updated:** October 31, 2025  
**Maintained by:** Cognizant Technology Solutions

For detailed setup instructions, see `INTEGRATION_COMPLETE.md`
