import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EmployeeService } from '../../services/employee.service';
import { Employee } from '../../models/employee.model';

@Component({
  selector: 'app-employee-attendance',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './employee-attendance.component.html',
  styleUrls: ['./employee-attendance.component.css'],
})
export class EmployeeAttendanceComponent implements OnInit {
  employees: Employee[] = [];
  filteredEmployees: Employee[] = [];
  term = '';

  constructor(private employeesSrv: EmployeeService) {}

  ngOnInit(): void {
    this.loadEmployees();
  }

  private loadEmployees(): void {
    this.employeesSrv.getEmployees().subscribe({
      next: (employees) => {
        this.employees = employees;
        this.filteredEmployees = employees;
      },
      error: (error) => console.error('Error loading employees:', error)
    });
  }

  onSearchChange(): void {
    if (this.term.trim()) {
      this.filteredEmployees = this.employees.filter(emp => 
        emp.Name.toLowerCase().includes(this.term.toLowerCase()) ||
        emp.EmployeeID.toLowerCase().includes(this.term.toLowerCase())
      );
    } else {
      this.filteredEmployees = this.employees;
    }
  }
}
