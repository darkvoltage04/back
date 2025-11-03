import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, BehaviorSubject } from 'rxjs';
import { Attendance } from '../models/attendance.model';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AttendanceService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/attendance`;
  private attendanceSignal = signal<Attendance[]>([]);
  private clockedInStatusSubject = new BehaviorSubject<Map<string, boolean>>(new Map());

  // Get all attendance records
  getAllAttendance(): Observable<Attendance[]> {
    return this.http.get<Attendance[]>(this.apiUrl).pipe(
      tap((attendance: Attendance[]) => this.attendanceSignal.set(attendance))
    );
  }

  // Get attendance for a specific employee
  getAttendance(employeeId: string): Observable<Attendance[]> {
    return this.http.get<Attendance[]>(`${this.apiUrl}/employee/${employeeId}`).pipe(
      tap((attendance: Attendance[]) => this.attendanceSignal.set(attendance))
    );
  }

  // Get attendance by date
  getAttendanceByDate(date: string): Observable<Attendance[]> {
    return this.http.get<Attendance[]>(`${this.apiUrl}/date/${date}`).pipe(
      tap((attendance: Attendance[]) => this.attendanceSignal.set(attendance))
    );
  }

  // Get specific attendance by ID
  getAttendanceById(id: string): Observable<Attendance> {
    return this.http.get<Attendance>(`${this.apiUrl}/${id}`);
  }

  // Clock in
  clockIn(employeeId: string): Observable<Attendance> {
    return this.http.post<Attendance>(`${this.apiUrl}/clock-in`, { employeeId }).pipe(
      tap((attendance: Attendance) => {
        this.attendanceSignal.update((list: Attendance[]) => [attendance, ...list]);
        // Update clocked-in status
        const statusMap = this.clockedInStatusSubject.value;
        statusMap.set(employeeId, true);
        this.clockedInStatusSubject.next(statusMap);
      })
    );
  }

  // Clock out (backend expects attendanceId in request body)
  clockOut(attendanceId: string, employeeId: string): Observable<Attendance> {
    return this.http.post<Attendance>(`${this.apiUrl}/clock-out`, { attendanceId }).pipe(
      tap((attendance: Attendance) => {
        this.attendanceSignal.update((list: Attendance[]) =>
          list.map((a: Attendance) => 
            (a.id?.toString() === attendanceId || a.EmployeeID === employeeId) ? attendance : a
          )
        );
        // Update clocked-in status
        const statusMap = this.clockedInStatusSubject.value;
        statusMap.set(employeeId, false);
        this.clockedInStatusSubject.next(statusMap);
      })
    );
  }

  // Check if employee is currently clocked in
  // Since backend doesn't have /is-clocked-in endpoint, we check today's attendance
  checkClockedInStatus(employeeId: string): void {
    this.getAttendance(employeeId).subscribe(records => {
      const today = new Date().toISOString().split('T')[0];
      const todayRecord = records.find(r => 
        r.date?.startsWith(today) || r.ClockInTime?.startsWith(today)
      );
      const isClocked = todayRecord ? 
        !!(todayRecord.clockInTime || todayRecord.ClockInTime) && 
        !(todayRecord.clockOutTime || todayRecord.ClockOutTime) : 
        false;
      
      const statusMap = this.clockedInStatusSubject.value;
      statusMap.set(employeeId, isClocked);
      this.clockedInStatusSubject.next(statusMap);
    });
  }

  // Cache accessor
  getAttendanceFromCache(): Attendance[] {
    return this.attendanceSignal();
  }

  // Get clocked-in status from cache
  isClockedInFromCache(employeeId: string): boolean {
    return this.clockedInStatusSubject.value.get(employeeId) || false;
  }
}
