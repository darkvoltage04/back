import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { EmployeeService } from '../../services/employee.service';
import { Employee } from '../../models/employee.model';

@Component({
  selector: 'app-employee-management',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './employee-management.component.html',
  styleUrls: ['./employee-management.component.css'],
})
export class EmployeeManagementComponent implements OnInit {
  employees: Employee[] = [];
  filteredEmployees: Employee[] = [];
  searchTerm = '';
  showAddForm = false;
  editingEmployee: Employee | null = null;
  employeeForm!: FormGroup;
  isSubmitted = false;
  showPassword = false;

  constructor(
    private employeeService: EmployeeService,
    private formBuilder: FormBuilder
  ) {
    this.initializeForm();
  }

  ngOnInit() {
    this.loadEmployees();
  }

  private initializeForm() {
    this.employeeForm = this.formBuilder.group({
      employeeId: ['', Validators.required],
      name: ['', [Validators.required, Validators.minLength(2)]],
      department: ['', Validators.required],
      email: ['', [Validators.email]],
      role: ['Employee', Validators.required],
      username: [''],
      password: ['']
    });
  }

  loadEmployees() {
    this.employeeService.getEmployees().subscribe({
      next: (employees) => {
        this.employees = employees;
        this.filteredEmployees = [...this.employees];
      },
      error: (err) => console.error('Failed to load employees', err)
    });
  }

  addNewEmployee() {
    this.resetForm();
    this.employeeForm.patchValue({
      employeeId: this.generateEmployeeId()
    });
    this.showAddForm = true;
  }

  searchEmployees() {
    if (!this.searchTerm.trim()) {
      this.filteredEmployees = [...this.employees];
    } else {
      this.employeeService.search(this.searchTerm).subscribe({
        next: (employees) => {
          this.filteredEmployees = employees;
        },
        error: (err) => console.error('Search failed', err)
      });
    }
  }

  addEmployee() {
    this.isSubmitted = true;
    if (this.employeeForm.valid) {
      const formValue = this.employeeForm.value;
      const employee: Employee = {
        EmployeeID: formValue.employeeId || this.generateEmployeeId(),
        Name: formValue.name,
        Department: formValue.department,
        Email: formValue.email,
        Role: formValue.role,
        Username: formValue.username || this.generateUsername(formValue.name),
        Password: formValue.password || this.generatePassword(),
      };

      this.employeeService.addEmployee(employee).subscribe({
        next: () => {
          this.loadEmployees();
          this.resetForm();
        },
        error: (err) => console.error('Failed to add employee', err)
      });
    }
  }

  editEmployee(employee: Employee) {
    this.editingEmployee = { ...employee };
    this.employeeForm.patchValue({
      employeeId: employee.EmployeeID,
      name: employee.Name,
      department: employee.Department,
      email: employee.Email || '',
      role: employee.Role,
      username: employee.Username || '',
      password: employee.Password || ''
    });
    this.showAddForm = true;
  }

  updateEmployee() {
    this.isSubmitted = true;
    if (this.editingEmployee && this.employeeForm.valid) {
      const formValue = this.employeeForm.value;
      const updatedEmployee: Employee = {
        EmployeeID: this.editingEmployee.EmployeeID,
        Name: formValue.name,
        Department: formValue.department,
        Email: formValue.email,
        Role: formValue.role,
        Username: formValue.username,
        Password: formValue.password,
      };

      this.employeeService.updateEmployee(
        this.editingEmployee.EmployeeID,
        updatedEmployee
      ).subscribe({
        next: () => {
          this.loadEmployees();
          this.resetForm();
        },
        error: (err) => console.error('Failed to update employee', err)
      });
    }
  }

  deleteEmployee(employeeId: string) {
    if (confirm('Are you sure you want to delete this employee?')) {
      this.employeeService.deleteEmployee(employeeId).subscribe({
        next: () => {
          this.loadEmployees();
        },
        error: (err) => console.error('Failed to delete employee', err)
      });
    }
  }

  resetForm() {
    this.employeeForm.reset();
    this.employeeForm.patchValue({
      role: 'Employee'
    });
    this.editingEmployee = null;
    this.showAddForm = false;
    this.isSubmitted = false;
    this.showPassword = false;
  }

  // Getter methods for form validation
  get name() { return this.employeeForm.get('name'); }
  get department() { return this.employeeForm.get('department'); }
  get email() { return this.employeeForm.get('email'); }

  // Toggle password visibility
  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  generateEmployeeId(): string {
    const lastId =
      this.employees.length > 0
        ? Math.max(
            ...this.employees.map((e) => parseInt(e.EmployeeID.substring(1)))
          )
        : 1000;
    return `E${lastId + 1}`;
  }

  generateUsername(name?: string): string {
    const userName = name?.toLowerCase().replace(/\s+/g, '') || 'user';
    const randomNum = Math.floor(Math.random() * 1000);
    return `${userName}${randomNum}`;
  }

  generatePassword(): string {
    const chars =
      'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let password = '';
    for (let i = 0; i < 8; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
  }
}
