import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ShiftService } from '../../services/shift.service';
import { EmployeeService } from '../../services/employee.service';
import { AuthService } from '../../services/auth.service';
import { Shift, ShiftSwapRequest } from '../../models/shift.model';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-shifts',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './shifts.component.html',
  styleUrls: ['./shifts.component.css'],
})
export class ShiftsComponent implements OnInit {
  today: string = new Date().toISOString().split('T')[0];
  currentEmployee: any;
  isManager = false;
  message = '';

  swap = { date: '', from: 'Morning' as const, to: 'Evening' as const };
  newShift = {
    employeeId: '',
    date: '',
    shiftType: 'Morning' as const,
  };

  constructor(
    private shiftService: ShiftService,
    private employeeService: EmployeeService,
    private auth: AuthService
  ) {
    this.isManager = this.auth.currentUser()?.role === 'manager';
  }

  ngOnInit(): void {
    // Load all required data
    forkJoin({
      employees: this.employeeService.getEmployees(),
      shifts: this.shiftService.getShifts(),
      swaps: this.shiftService.getSwapRequests()
    }).subscribe({
      next: () => {
        // Get the currently authenticated user after data is loaded
        const currentUserId = this.auth.getCurrentEmployeeId();
        this.currentEmployee = currentUserId
          ? this.employeeService.getEmployeeFromCache(currentUserId)
          : null;
      },
      error: (error) => console.error('Error loading shifts data:', error)
    });
  }

  get shifts(): Shift[] {
    return this.currentEmployee
      ? this.shiftService.getShiftsByEmployeeFromCache(this.currentEmployee.EmployeeID)
          .filter(shift => shift && shift.EmployeeID && shift.Date && shift.ShiftType)
      : [];
  }

  get allShifts(): Shift[] {
    return this.shiftService.getShiftsFromCache()
      .filter(shift => shift && shift.EmployeeID && shift.Date && shift.ShiftType);
  }

  get swapRequests(): ShiftSwapRequest[] {
    return this.shiftService.getSwapRequestsFromCache();
  }

  get pendingSwapRequests(): ShiftSwapRequest[] {
    return this.swapRequests.filter((r) => r.Status === 'Pending');
  }

  requestSwap(): void {
    if (!this.currentEmployee) return;

    // Validation: Date is mandatory for shift swap
    if (!this.swap.date || this.swap.date.trim() === '') {
      this.message = 'Date is required to request a shift swap!';
      setTimeout(() => (this.message = ''), 3000);
      return;
    }

    const swapRequest = {
      EmployeeID: this.currentEmployee.EmployeeID,
      Date: this.swap.date,
      FromShift: this.swap.from,
      ToShift: this.swap.to
    };

    this.shiftService.requestShiftSwap(swapRequest).subscribe({
      next: () => {
        this.message = `Swap request submitted for ${this.swap.date}: ${this.swap.from} → ${this.swap.to}`;
        this.swap = { date: '', from: 'Morning', to: 'Evening' };
        setTimeout(() => (this.message = ''), 3000);
      },
      error: (error) => {
        this.message = 'Error submitting swap request';
        console.error('Swap request error:', error);
        setTimeout(() => (this.message = ''), 3000);
      }
    });

    setTimeout(() => (this.message = ''), 3000);
  }

  createShift(): void {
    if (!this.isManager) return;

    // Validation: Employee ID is mandatory
    if (!this.newShift.employeeId || this.newShift.employeeId.trim() === '') {
      this.message = 'Employee ID is required to create a new shift!';
      setTimeout(() => (this.message = ''), 3000);
      return;
    }

    // Validation: Date is required
    if (!this.newShift.date || this.newShift.date.trim() === '') {
      this.message = 'Date is required to create a new shift!';
      setTimeout(() => (this.message = ''), 3000);
      return;
    }

    this.shiftService.assignShift(
      this.newShift.employeeId,
      this.newShift.date,
      this.newShift.shiftType
    ).subscribe({
      next: () => {
        this.message = 'New shift created successfully!';
        this.newShift = {
          employeeId: '',
          date: '',
          shiftType: 'Morning',
        };
        setTimeout(() => (this.message = ''), 3000);
      },
      error: (error) => {
        this.message = 'Error creating shift';
        console.error('Create shift error:', error);
        setTimeout(() => (this.message = ''), 3000);
      }
    });
  }

  approveSwap(swapId: string): void {
    if (!this.isManager) return;
    this.shiftService.approveSwapRequest(swapId);
  }

  rejectSwap(swapId: string): void {
    if (!this.isManager) return;
    this.shiftService.rejectSwapRequest(swapId);
  }

  getEmployeeName(employeeId: string): string {
    const employee = this.employeeService.getEmployeeFromCache(employeeId);
    return employee ? employee.Name : employeeId;
  }

  // Helper methods for form validation
  isCreateShiftFormValid(): boolean {
    return !!(this.newShift.employeeId && this.newShift.employeeId.trim() !== '' &&
              this.newShift.date && this.newShift.date.trim() !== '');
  }

  isSwapRequestFormValid(): boolean {
    return !!(this.swap.date && this.swap.date.trim() !== '');
  }
}
