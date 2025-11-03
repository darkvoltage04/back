import { Component, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { AttendanceService } from '../../services/attendance.service';
import { LeaveService } from '../../services/leave.service';
import { ShiftService } from '../../services/shift.service';
import { EmployeeService } from '../../services/employee.service';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
})
export class DashboardComponent implements OnInit {
  currentEmployee: any;
  isManager = false;

  constructor(
    private auth: AuthService,
    private router: Router,
    private attendanceService: AttendanceService,
    private leaveService: LeaveService,
    private shiftService: ShiftService,
    private employeeService: EmployeeService
  ) {
    this.isManager = this.auth.currentUser()?.role === 'manager';
  }

  ngOnInit(): void {
    const currentEmployeeId = this.auth.getCurrentEmployeeId() || 'E1001';
    
    // Load all required data
    forkJoin({
      employees: this.employeeService.getEmployees(),
      attendance: this.isManager 
        ? this.attendanceService.getAllAttendance() 
        : this.attendanceService.getAttendance(currentEmployeeId),
      leaves: this.isManager
        ? this.leaveService.getAllLeaveRequests()
        : this.leaveService.getLeaveRequests(currentEmployeeId),
      shifts: this.shiftService.getShifts(),
      swaps: this.shiftService.getSwapRequests()
    }).subscribe({
      next: () => {
        // Data loaded, now set current employee from cache
        this.currentEmployee = this.employeeService.getEmployeeFromCache(currentEmployeeId);
        // Check clocked-in status
        this.attendanceService.checkClockedInStatus(currentEmployeeId);
      },
      error: (error) => {
        console.error('Error loading dashboard data:', error);
      }
    });
  }

  logout() {
    const ok = window.confirm('Are you sure you want to logout?');
    if (!ok) return;
    this.auth.logout();
    this.router.navigate(['/login']);
  }

  get todayAttendancePercentage(): number {
    const today = new Date().toISOString().split('T')[0];
    const todayAttendance = this.attendanceService
      .getAttendanceFromCache()
      .filter((a) => a.ClockInTime?.startsWith(today) || a.clockInTime?.startsWith(today));
    const totalEmployees = this.employeeService.getEmployeesFromCache().length;
    return totalEmployees > 0
      ? Math.round((todayAttendance.length / totalEmployees) * 100)
      : 0;
  }

  get pendingLeaveRequests(): number {
    const allPendingRequests = this.leaveService
      .getLeaveRequestsFromCache()
      .filter((l) => l.Status === 'Pending');

    if (this.isManager) {
      // Managers see all pending requests
      return allPendingRequests.length;
    } else {
      // Employees see only their own pending requests
      const currentEmployeeId = this.currentEmployee?.EmployeeID;
      return currentEmployeeId 
        ? allPendingRequests.filter(l => l.EmployeeID === currentEmployeeId).length
        : 0;
    }
  }

  get shiftCoveragePercentage(): number {
    const totalShifts = this.shiftService.getShiftsFromCache().length;
    const totalEmployees = this.employeeService.getEmployeesFromCache().length;
    const expectedShifts = totalEmployees * 7; // 7 days
    return expectedShifts > 0
      ? Math.round((totalShifts / expectedShifts) * 100)
      : 0;
  }

  get isClockedIn(): boolean {
    return this.currentEmployee
      ? this.attendanceService.isClockedInFromCache(this.currentEmployee.EmployeeID)
      : false;
  }

  get recentActivity(): string[] {
    const activities = [];
    const currentEmployeeId = this.currentEmployee?.EmployeeID;

    if (this.isManager) {
      // Managers see all employees' activities
      // Check for recent approved leave requests
      const recentApprovedLeaves = this.leaveService
        .getLeaveRequestsFromCache()
        .filter((l) => l.Status === 'Approved')
        .slice(0, 2);

      recentApprovedLeaves.forEach((leave) => {
        const employee = this.employeeService.getEmployeeFromCache(leave.EmployeeID);
        if (employee) {
          activities.push(
            `${employee.Name}'s ${leave.LeaveType} leave request was approved`
          );
        }
      });

      // Check for recent pending leave requests
      const recentPendingLeaves = this.leaveService
        .getLeaveRequestsFromCache()
        .filter((l) => l.Status === 'Pending')
        .slice(0, 1);

      recentPendingLeaves.forEach((leave) => {
        const employee = this.employeeService.getEmployeeFromCache(leave.EmployeeID);
        if (employee) {
          activities.push(
            `${employee.Name} submitted a ${leave.LeaveType} leave request`
          );
        }
      });

      // Check for recent shift swaps
      const recentSwaps = this.shiftService
        .getSwapRequestsFromCache()
        .filter((s) => s.Status === 'Approved')
        .slice(0, 1);

      recentSwaps.forEach((swap) => {
        const employee = this.employeeService.getEmployeeFromCache(swap.EmployeeID);
        if (employee) {
          activities.push(`Shift swap approved for ${employee.Name}`);
        }
      });
    } else {
      // Employees see only their own activities
      if (currentEmployeeId) {
        // Check for current employee's recent leave requests
        const myLeaveRequests = this.leaveService
          .getLeaveRequestsFromCache()
          .filter((l) => l.EmployeeID === currentEmployeeId)
          .slice(0, 2);

        myLeaveRequests.forEach((leave) => {
          const statusText = leave.Status === 'Pending' 
            ? 'submitted' 
            : leave.Status === 'Approved' 
            ? 'approved' 
            : 'rejected';
          activities.push(
            `Your ${leave.LeaveType} leave request was ${statusText}`
          );
        });

        // Check for current employee's shift swap requests
        const myShiftSwaps = this.shiftService
          .getSwapRequestsFromCache()
          .filter((s) => s.EmployeeID === currentEmployeeId)
          .slice(0, 1);

        myShiftSwaps.forEach((swap) => {
          const statusText = swap.Status === 'Pending'
            ? 'is pending approval'
            : swap.Status === 'Approved'
            ? 'was approved'
            : 'was rejected';
          activities.push(`Your shift swap request ${statusText}`);
        });

        // Check if clocked in today
        if (this.isClockedIn) {
          activities.push('You are currently clocked in');
        }
      }
    }

    // Add attendance sync activity as fallback if no other activities
    if (activities.length === 0) {
      activities.push('Attendance synced at ' + new Date().toLocaleTimeString());
    }

    return activities.slice(0, 3);
  }

  getTodayAttendanceCount(): number {
    const today = new Date().toISOString().split('T')[0];
    return this.attendanceService
      .getAttendanceFromCache()
      .filter((a) => a.ClockInTime?.startsWith(today) || a.clockInTime?.startsWith(today)).length;
  }

  getTotalEmployees(): number {
    return this.employeeService.getEmployeesFromCache().length;
  }

  getShiftCount(): number {
    return this.shiftService.getShiftsFromCache().length;
  }
}
