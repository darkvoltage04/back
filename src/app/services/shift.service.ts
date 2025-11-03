import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { Shift, ShiftSwapRequest } from '../models/shift.model';

@Injectable({
  providedIn: 'root'
})
export class ShiftService {
  private apiUrl = `${environment.apiUrl}/shifts`;
  
  // Cache subjects
  private shiftsSubject = new BehaviorSubject<Shift[]>([]);
  private swapRequestsSubject = new BehaviorSubject<ShiftSwapRequest[]>([]);

  constructor(private http: HttpClient) {}

  // ============= SHIFT OPERATIONS =============

  /**
   * Get all shifts (Manager only)
   */
  getShifts(): Observable<Shift[]> {
    return this.http.get<Shift[]>(this.apiUrl).pipe(
      tap(shifts => this.shiftsSubject.next(shifts))
    );
  }

  /**
   * Get shift by ID
   */
  getShiftById(id: string): Observable<Shift> {
    return this.http.get<Shift>(`${this.apiUrl}/${id}`);
  }

  /**
   * Get shifts for a specific employee
   */
  getShiftsByEmployee(employeeId: string): Observable<Shift[]> {
    return this.http.get<Shift[]>(`${this.apiUrl}/employee/${employeeId}`).pipe(
      tap(shifts => this.shiftsSubject.next(shifts))
    );
  }

  /**
   * Create a new shift (Manager only)
   */
  createShift(shift: Partial<Shift>): Observable<Shift> {
    return this.http.post<Shift>(this.apiUrl, shift).pipe(
      tap(newShift => {
        const current = this.shiftsSubject.value;
        this.shiftsSubject.next([...current, newShift]);
      })
    );
  }

  /**
   * Update an existing shift (Manager only)
   */
  updateShift(shiftId: string, shift: Partial<Shift>): Observable<Shift> {
    return this.http.put<Shift>(`${this.apiUrl}/${shiftId}`, shift).pipe(
      tap(updatedShift => {
        const current = this.shiftsSubject.value;
        const index = current.findIndex(s => s.ShiftID === shiftId);
        if (index !== -1) {
          current[index] = updatedShift;
          this.shiftsSubject.next([...current]);
        }
      })
    );
  }

  /**
   * Delete a shift (Manager only)
   */
  deleteShift(shiftId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${shiftId}`).pipe(
      tap(() => {
        const current = this.shiftsSubject.value;
        this.shiftsSubject.next(current.filter(s => s.ShiftID !== shiftId));
      })
    );
  }

  // ============= SHIFT SWAP OPERATIONS =============

  /**
   * Get shift swap requests with optional status filter
   */
  getSwapRequests(status?: string): Observable<ShiftSwapRequest[]> {
    let params = new HttpParams();
    if (status) {
      params = params.set('status', status);
    }
    
    return this.http.get<ShiftSwapRequest[]>(`${this.apiUrl}/swap-requests`, { params }).pipe(
      tap(swaps => this.swapRequestsSubject.next(swaps))
    );
  }

  /**
   * Request a shift swap
   */
  requestShiftSwap(swapRequest: Partial<ShiftSwapRequest>): Observable<ShiftSwapRequest> {
    return this.http.post<ShiftSwapRequest>(`${this.apiUrl}/swap-request`, swapRequest).pipe(
      tap(newSwap => {
        const current = this.swapRequestsSubject.value;
        this.swapRequestsSubject.next([...current, newSwap]);
      })
    );
  }

  /**
   * Approve a shift swap request (Manager only)
   */
  approveSwapRequest(swapId: string): Observable<ShiftSwapRequest> {
    return this.http.put<ShiftSwapRequest>(`${this.apiUrl}/swap/${swapId}/approve`, {}).pipe(
      tap(approvedSwap => {
        const current = this.swapRequestsSubject.value;
        const index = current.findIndex(s => s.SwapID === swapId);
        if (index !== -1) {
          current[index] = approvedSwap;
          this.swapRequestsSubject.next([...current]);
        }
      })
    );
  }

  /**
   * Reject a shift swap request (Manager only)
   */
  rejectSwapRequest(swapId: string): Observable<ShiftSwapRequest> {
    return this.http.put<ShiftSwapRequest>(`${this.apiUrl}/swap/${swapId}/reject`, {}).pipe(
      tap(rejectedSwap => {
        const current = this.swapRequestsSubject.value;
        const index = current.findIndex(s => s.SwapID === swapId);
        if (index !== -1) {
          current[index] = rejectedSwap;
          this.swapRequestsSubject.next([...current]);
        }
      })
    );
  }

  // ============= ADDITIONAL METHODS =============

  /**
   * Get shifts for a specific employee (alias for getShiftsByEmployee)
   */
  getEmployeeShifts(employeeId: string): Observable<Shift[]> {
    return this.getShiftsByEmployee(employeeId);
  }

  /**
   * Assign a shift to an employee (Manager only)
   */
  assignShift(employeeId: string, date: string, shiftType: string): Observable<Shift> {
    const shiftData = {
      EmployeeID: employeeId,
      Date: date,
      ShiftType: shiftType as 'Morning' | 'Evening' | 'Night'
    };
    return this.createShift(shiftData);
  }

  // ============= CACHE ACCESSORS (Synchronous) =============

  /**
   * Get cached shifts synchronously (for use in getters/templates)
   */
  getShiftsFromCache(): Shift[] {
    return this.shiftsSubject.value;
  }

  /**
   * Get cached swap requests synchronously (for use in getters/templates)
   */
  getSwapRequestsFromCache(): ShiftSwapRequest[] {
    return this.swapRequestsSubject.value;
  }

  /**
   * Get a specific shift from cache by ID
   */
  getShiftFromCache(shiftId: string): Shift | undefined {
    return this.shiftsSubject.value.find(s => s.ShiftID === shiftId);
  }

  /**
   * Get shifts for a specific employee from cache
   */
  getShiftsByEmployeeFromCache(employeeId: string): Shift[] {
    return this.shiftsSubject.value.filter(s => s.EmployeeID === employeeId);
  }

  /**
   * Get swap requests for a specific employee from cache
   */
  getSwapRequestsByEmployeeFromCache(employeeId: string): ShiftSwapRequest[] {
    return this.swapRequestsSubject.value.filter(s => s.EmployeeID === employeeId);
  }
}
