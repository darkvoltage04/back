import { Component, signal, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AttendanceService } from '../../services/attendance.service';
import { EmployeeService } from '../../services/employee.service';
import { AuthService } from '../../services/auth.service';
import { Attendance } from '../../models/attendance.model';

@Component({
  selector: 'app-attendance',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './attendance.component.html',
  styleUrls: ['./attendance.component.css'],
})
export class AttendanceComponent implements OnInit, OnDestroy {
  now = signal(new Date());
  private _tick?: number;
  currentEmployee: any;

  constructor(
    private attendanceService: AttendanceService,
    private employeeService: EmployeeService,
    private authService: AuthService
  ) {
    // Get the currently authenticated user
    const currentUserId = this.authService.getCurrentEmployeeId();
    this.currentEmployee = currentUserId
      ? this.employeeService.getEmployee(currentUserId)
      : null;
  }

  ngOnInit() {
    this._tick = window.setInterval(() => this.now.set(new Date()), 1000);
  }

  ngOnDestroy() {
    if (this._tick) window.clearInterval(this._tick);
  }

  isClockedIn(): boolean {
    return this.currentEmployee
      ? this.attendanceService.isClockedInFromCache(this.currentEmployee.EmployeeID)
      : false;
  }

  getAttendanceRecords(): Attendance[] {
    return this.attendanceService.getAttendanceFromCache();
  }

  getTodayAttendance(): Attendance | undefined {
    if (!this.currentEmployee) return undefined;
    
    const today = new Date().toISOString().split('T')[0];
    const todayAttendance = this.attendanceService.getAttendanceFromCache()
      .find(a => a.EmployeeID === this.currentEmployee.EmployeeID && 
                 a.ClockInTime?.startsWith(today));
    return todayAttendance || undefined;
  }

  toggleClock(): void {
    if (!this.currentEmployee) return;

    if (this.isClockedIn()) {
      const todayAttendance = this.getTodayAttendance();
      if (todayAttendance && todayAttendance.id) {
        this.attendanceService.clockOut(todayAttendance.id.toString(), this.currentEmployee.EmployeeID).subscribe();
      }
    } else {
      this.attendanceService.clockIn(this.currentEmployee.EmployeeID).subscribe();
    }
  }

  formatTime(timeString?: string): string {
    if (!timeString) return '-';
    return new Date(timeString).toLocaleTimeString();
  }

  formatDate(timeString?: string): string {
    if (!timeString) return '-';
    return new Date(timeString).toLocaleDateString();
  }
}
