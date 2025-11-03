import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { LeaveBalance, LeaveRequest, LeaveType } from '../models/leave.model';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class LeaveService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/leaves`;
  private requestsSignal = signal<LeaveRequest[]>([]);
  private balanceSignal = signal<LeaveBalance[]>([]);

  constructor() {
    // Data will be loaded on demand via HTTP calls
  }

  // Get leave requests for a specific employee
  getLeaveRequests(employeeId: string): Observable<LeaveRequest[]> {
    return this.http.get<LeaveRequest[]>(`${this.apiUrl}/employee/${employeeId}`).pipe(
      tap((requests: LeaveRequest[]) => this.requestsSignal.set(requests))
    );
  }

  // Get all leave requests (for managers/admins)
  getAllLeaveRequests(): Observable<LeaveRequest[]> {
    return this.http.get<LeaveRequest[]>(`${this.apiUrl}`).pipe(
      tap((requests: LeaveRequest[]) => this.requestsSignal.set(requests))
    );
  }

  // Get leaves by status (PENDING, APPROVED, REJECTED)
  getLeavesByStatus(status: string): Observable<LeaveRequest[]> {
    return this.http.get<LeaveRequest[]>(`${this.apiUrl}/status/${status}`).pipe(
      tap((requests: LeaveRequest[]) => this.requestsSignal.set(requests))
    );
  }

  // Get leave balance for an employee (if you have a separate balance endpoint)
  getLeaveBalance(employeeId: string): Observable<LeaveBalance[]> {
    // Note: This endpoint might not exist in your backend
    // If not, you'll need to calculate balance from leave requests
    return this.http.get<LeaveBalance[]>(`${this.apiUrl}/balance/${employeeId}`).pipe(
      tap((balance: LeaveBalance[]) => this.balanceSignal.set(balance))
    );
  }

  // Submit/Apply for leave
  submitRequest(
    employeeId: string,
    leaveType: LeaveType,
    startDate: string,
    endDate: string,
    reason?: string
  ): Observable<LeaveRequest> {
    const request = {
      employeeId,
      leaveType,
      startDate,
      endDate,
      reason
    };
    return this.http.post<LeaveRequest>(`${this.apiUrl}`, request).pipe(
      tap((newRequest: LeaveRequest) => {
        this.requestsSignal.update((list: LeaveRequest[]) => [newRequest, ...list]);
      })
    );
  }

  // Approve leave request (Manager/Admin)
  approveRequest(leaveId: string): Observable<LeaveRequest> {
    return this.http.put<LeaveRequest>(`${this.apiUrl}/${leaveId}/approve`, {}).pipe(
      tap((approved: LeaveRequest) => {
        this.requestsSignal.update((list: LeaveRequest[]) =>
          list.map((req: LeaveRequest) => req.LeaveID === leaveId ? approved : req)
        );
      })
    );
  }

  // Reject leave request (Manager/Admin)
  rejectRequest(leaveId: string): Observable<LeaveRequest> {
    return this.http.put<LeaveRequest>(`${this.apiUrl}/${leaveId}/reject`, {}).pipe(
      tap((rejected: LeaveRequest) => {
        this.requestsSignal.update((list: LeaveRequest[]) =>
          list.map((req: LeaveRequest) => req.LeaveID === leaveId ? rejected : req)
        );
      })
    );
  }

  // Cancel leave request
  cancelRequest(leaveId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${leaveId}`).pipe(
      tap(() => {
        this.requestsSignal.update((list: LeaveRequest[]) =>
          list.filter((req: LeaveRequest) => req.LeaveID !== leaveId)
        );
      })
    );
  }

  // Cache accessors
  getLeaveRequestsFromCache(): LeaveRequest[] {
    return this.requestsSignal();
  }

  getLeaveBalanceFromCache(): LeaveBalance[] {
    return this.balanceSignal();
  }

  private initializeDefaultBalances(): void {
    // No longer needed - data comes from backend
    if (false && this.balanceSignal().length === 0) {
      const defaultBalances: LeaveBalance[] = [];
      const employeeIds = [
        'E1001',
        'E1002',
        'E1003',
        'E1004',
        'E1005',
        'E1006',
        'E1007',
        'E1008',
        'E1009',
        'E1010',
        'E1011',
        'E1012',
        'E1013',
        'E1014',
        'E1015',
      ];
      const leaveTypes: LeaveType[] = ['Sick', 'Vacation', 'Casual'];

      employeeIds.forEach((employeeId) => {
        leaveTypes.forEach((leaveType) => {
          defaultBalances.push({
            EmployeeID: employeeId,
            LeaveType: leaveType,
            BalanceDays:
              leaveType === 'Sick' ? 10 : leaveType === 'Vacation' ? 15 : 5,
          });
        });
      });

      // No longer needed - data comes from backend
    }
  }

  private initializeSampleLeaveRequests(): void {
    // No longer needed - data comes from backend
    if (false && this.requestsSignal().length === 0) {
      const sampleRequests: LeaveRequest[] = [
        {
          LeaveID: 'LR001',
          EmployeeID: 'E1001',
          LeaveType: 'Vacation',
          StartDate: '2024-12-20',
          EndDate: '2024-12-22',
          Status: 'Approved',
          Reason: 'Family vacation',
        },
        {
          LeaveID: 'LR002',
          EmployeeID: 'E1003',
          LeaveType: 'Sick',
          StartDate: '2024-12-15',
          EndDate: '2024-12-15',
          Status: 'Approved',
          Reason: 'Flu',
        },
        {
          LeaveID: 'LR003',
          EmployeeID: 'E1004',
          LeaveType: 'Casual',
          StartDate: '2024-12-18',
          EndDate: '2024-12-18',
          Status: 'Pending',
          Reason: 'Personal work',
        },
        {
          LeaveID: 'LR004',
          EmployeeID: 'E1006',
          LeaveType: 'Vacation',
          StartDate: '2024-12-25',
          EndDate: '2024-12-27',
          Status: 'Pending',
          Reason: 'Holiday break',
        },
        {
          LeaveID: 'LR005',
          EmployeeID: 'E1008',
          LeaveType: 'Sick',
          StartDate: '2024-12-12',
          EndDate: '2024-12-13',
          Status: 'Approved',
          Reason: 'Medical appointment',
        },
        {
          LeaveID: 'LR006',
          EmployeeID: 'E1010',
          LeaveType: 'Casual',
          StartDate: '2024-12-19',
          EndDate: '2024-12-19',
          Status: 'Rejected',
          Reason: 'Personal event',
        },
        {
          LeaveID: 'LR007',
          EmployeeID: 'E1012',
          LeaveType: 'Vacation',
          StartDate: '2024-12-30',
          EndDate: '2025-01-03',
          Status: 'Pending',
          Reason: 'New Year vacation',
        },
        {
          LeaveID: 'LR008',
          EmployeeID: 'E1014',
          LeaveType: 'Sick',
          StartDate: '2024-12-16',
          EndDate: '2024-12-16',
          Status: 'Approved',
          Reason: 'Doctor visit',
        },
      ];
      // No longer needed
    }
  }
}
