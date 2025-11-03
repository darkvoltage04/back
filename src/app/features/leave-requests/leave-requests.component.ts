import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { LeaveService } from '../../services/leave.service';
import { EmployeeService } from '../../services/employee.service';
import { AuthService } from '../../services/auth.service';
import { LeaveType, LeaveRequest } from '../../models/leave.model';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-leave-requests',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './leave-requests.component.html',
  styleUrl: './leave-requests.component.css'
})
export class LeaveRequestsComponent implements OnInit {
  today: string = new Date().toISOString().split('T')[0];
  leaveForm: FormGroup;
  types: LeaveType[] = ['Sick', 'Vacation', 'Casual'];
  currentEmployee: any;
  isManager = false;
  message = '';

  ngOnInit(): void {
    const currentEmployeeId = this.auth.getCurrentEmployeeId() || 'E1001';
    this.isManager = this.auth.currentUser()?.role === 'manager';
    
    // Load initial data
    forkJoin({
      employees: this.employeeService.getEmployees(),
      leaves: this.isManager 
        ? this.leaveService.getAllLeaveRequests()
        : this.leaveService.getLeaveRequests(currentEmployeeId)
    }).subscribe({
      next: () => {
        this.currentEmployee = this.employeeService.getEmployeeFromCache(currentEmployeeId);
        console.log('Leave requests data loaded');
      },
      error: (error) => console.error('Error loading leave requests data:', error)
    });
  }

  // Custom validator to ensure end date is after start date
  private dateRangeValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const fromControl = control.get('from');
      const toControl = control.get('to');
      
      if (!fromControl?.value || !toControl?.value) {
        return null; // Don't validate if either date is missing
      }
      
      const fromDate = new Date(fromControl.value);
      const toDate = new Date(toControl.value);
      
      if (toDate < fromDate) {
        return { dateRange: true };
      }
      
      return null;
    };
  }

  constructor(
    private fb: FormBuilder,
    private leaveService: LeaveService,
    private employeeService: EmployeeService,
    private auth: AuthService
  ) {
    this.leaveForm = this.fb.group({
      type: ['', Validators.required],
      from: ['', Validators.required],
      to: ['', Validators.required],
      reason: ['']
    }, { validators: this.dateRangeValidator() });

    this.currentEmployee = this.employeeService.getCurrentUser();
    this.isManager = this.auth.currentUser()?.role === 'manager';
  }

  get requests(): LeaveRequest[] {
    return this.leaveService.getLeaveRequestsFromCache();
  }

  get myRequests(): LeaveRequest[] {
    return this.currentEmployee
      ? this.requests.filter(
          (r) => r.EmployeeID === this.currentEmployee!.EmployeeID
        )
      : [];
  }

  get pendingRequests(): LeaveRequest[] {
    return this.requests.filter((r) => r.Status === 'Pending');
  }

  submit(): void {
    if (this.leaveForm.valid) {
      const formData = this.leaveForm.value;

      if (!this.currentEmployee) return;

      const success = this.leaveService.submitRequest(
        this.currentEmployee.EmployeeID,
        formData.type,
        formData.from,
        formData.to,
        formData.reason
      );

      if (success) {
        this.message = 'Leave request submitted successfully!';
        this.leaveForm.reset();
      } else {
        this.message = 'Insufficient leave balance for this request.';
      }

      setTimeout(() => (this.message = ''), 3000);
    }
  }

  approveRequest(leaveId: string): void {
    this.leaveService.approveRequest(leaveId);
  }

  rejectRequest(leaveId: string): void {
    this.leaveService.rejectRequest(leaveId);
  }

  calcDays(from: string, to: string): number {
    if (!from || !to) return 0;
    const a = new Date(from).getTime();
    const b = new Date(to).getTime();
    const days = Math.round((b - a) / (1000 * 60 * 60 * 24)) + 1;
    return Math.max(days, 1);
  }

  getEmployeeName(employeeId: string): string {
    const employee = this.employeeService.getEmployeeFromCache(employeeId);
    return employee ? employee.Name : employeeId;
  }

  // Getter methods for easy access in template
  get type() { return this.leaveForm.get('type'); }
  get from() { return this.leaveForm.get('from'); }
  get to() { return this.leaveForm.get('to'); }
  get reason() { return this.leaveForm.get('reason'); }
}
