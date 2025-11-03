import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Employee } from '../models/employee.model';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class EmployeeService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private apiUrl = `${environment.apiUrl}/employees`;
  private employeesSignal = signal<Employee[]>([]);

  constructor() {
    this.loadEmployees();
  }

  private loadEmployees(): void {
    this.http.get<Employee[]>(this.apiUrl).subscribe({
      next: (employees) => this.employeesSignal.set(employees),
      error: (err) => console.error('Failed to load employees', err)
    });
  }

  getEmployees(): Observable<Employee[]> {
    return this.http.get<Employee[]>(this.apiUrl).pipe(
      tap(employees => this.employeesSignal.set(employees))
    );
  }

  getEmployee(employeeId: string): Observable<Employee> {
    return this.http.get<Employee>(`${this.apiUrl}/${employeeId}`);
  }

  addEmployee(emp: Employee): Observable<Employee> {
    return this.http.post<Employee>(this.apiUrl, emp).pipe(
      tap(newEmployee => {
        this.employeesSignal.update(list => [newEmployee, ...list]);
      })
    );
  }

  updateEmployee(employeeId: string, updatedEmployee: Employee): Observable<Employee> {
    return this.http.put<Employee>(`${this.apiUrl}/${employeeId}`, updatedEmployee).pipe(
      tap(updated => {
        this.employeesSignal.update(list =>
          list.map(emp => emp.EmployeeID === employeeId ? updated : emp)
        );
      })
    );
  }

  deleteEmployee(employeeId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${employeeId}`).pipe(
      tap(() => {
        this.employeesSignal.update(list =>
          list.filter(emp => emp.EmployeeID !== employeeId)
        );
      })
    );
  }

  // Search employees by name
  searchByName(name: string): Observable<Employee[]> {
    return this.http.get<Employee[]>(`${this.apiUrl}/search`, {
      params: { name }
    });
  }

  // Get employees by department
  getByDepartment(department: string): Observable<Employee[]> {
    return this.http.get<Employee[]>(`${this.apiUrl}/department/${department}`);
  }

  // Legacy search method (backwards compatibility)
  search(term: string): Observable<Employee[]> {
    return this.searchByName(term);
  }

  changePassword(
    employeeId: string,
    currentPassword: string,
    newPassword: string
  ): Observable<{ success: boolean; message: string }> {
    return this.http.post<{ success: boolean; message: string }>(
      `${this.apiUrl}/${employeeId}/change-password`,
      { currentPassword, newPassword }
    );
  }

  // Cache accessor for local data
  getEmployeesFromCache(): Employee[] {
    return this.employeesSignal();
  }

  getEmployeeFromCache(employeeId: string): Employee | undefined {
    return this.employeesSignal().find(e => e.EmployeeID === employeeId);
  }

  /**
   * Get current logged-in user
   */
  getCurrentUser(): Employee | null {
    const currentEmployeeId = this.auth.getCurrentEmployeeId();
    if (!currentEmployeeId) return null;
    
    return this.getEmployeeFromCache(currentEmployeeId) || null;
  }

  private initializeDefaultEmployees(): void {
    // This method is no longer needed as data comes from backend
    // Kept for reference only
    if (false && this.employeesSignal().length === 0) {
      const defaultEmployees: Employee[] = [
        {
          EmployeeID: 'E1001',
          Name: 'Dharani',
          Department: 'Project Management',
          Role: 'Employee',
          Email: 'dharani@company.com',
          Phone: '+91-9876543210',
          DOB: '1990-05-15',
          Address: '45 Anna Salai, Thousand Lights, Chennai 600002',
          Designation: 'Project Manager',
          Username: 'emp',
          Password: 'emp123',
          JoiningDate: '2022-01-15',
          ManagerID: 'E1002',
        },
        {
          EmployeeID: 'E1002',
          Name: 'Jyothish',
          Department: 'Sales',
          Role: 'Manager',
          Email: 'jyothish@company.com',
          Phone: '+91-9876543211',
          DOB: '1985-08-22',
          Address: '12 Cathedral Road, Gopalapuram, Chennai 600086',
          Designation: 'Sales Manager',
          Username: 'mgnr',
          Password: 'mgnr123',
          JoiningDate: '2020-03-10',
        },
        {
          EmployeeID: 'E1003',
          Name: 'Vishwa Vajendra',
          Department: 'IT',
          Role: 'Employee',
          Email: 'vishwa.vajendra@company.com',
          Phone: '+91-9876543212',
          DOB: '1992-12-08',
          Address: '78 OMR Road, Thoraipakkam, Chennai 600097',
          Designation: 'Software Developer',
          Username: 'vishwa.vajendra',
          Password: 'vishwa123',
          JoiningDate: '2021-06-20',
          ManagerID: 'E1002',
        },
        {
          EmployeeID: 'E1004',
          Name: 'Lokeshvaran',
          Department: 'Marketing',
          Role: 'Employee',
          Email: 'lokeshvaran@company.com',
          Phone: '+91-9876543213',
          DOB: '1993-03-18',
          Address: '23 TTK Road, Alwarpet, Chennai 600018',
          Designation: 'Marketing Specialist',
          Username: 'lokeshvaran',
          Password: 'lokesh123',
          JoiningDate: '2022-09-05',
          ManagerID: 'E1002',
        },
        {
          EmployeeID: 'E1005',
          Name: 'Vishwa',
          Department: 'Finance',
          Role: 'Employee',
          Email: 'vishwa@company.com',
          Phone: '+91-9876543214',
          DOB: '1982-11-30',
          Address: '56 Nelson Manickam Road, Aminjikarai, Chennai 600029',
          Designation: 'Finance Specialist',
          Username: 'vishwa',
          Password: 'vishwa123',
          JoiningDate: '2019-01-15',
          ManagerID: 'E1002',
        },
        {
          EmployeeID: 'E1006',
          Name: 'Dhanush',
          Department: 'HR',
          Role: 'Employee',
          Email: 'dhanush@company.com',
          Phone: '+91-9876543215',
          DOB: '1991-07-12',
          Address: '89 GST Road, Tambaram, Chennai 600045',
          Designation: 'HR Executive',
          Username: 'dhanush',
          Password: 'dhanush123',
          JoiningDate: '2021-11-08',
          ManagerID: 'E1002',
        },
        {
          EmployeeID: 'E1007',
          Name: 'Abinaya',
          Department: 'Operations',
          Role: 'Employee',
          Email: 'abinaya@company.com',
          Phone: '+91-9876543216',
          DOB: '1994-02-28',
          Address: '34 Velachery Main Road, Velachery, Chennai 600042',
          Designation: 'Operations Executive',
          Username: 'abinaya',
          Password: 'abinaya123',
          JoiningDate: '2022-04-15',
          ManagerID: 'E1002',
        },
        {
          EmployeeID: 'E1008',
          Name: 'Rahul',
          Department: 'IT',
          Role: 'Employee',
          Email: 'rahul@company.com',
          Phone: '+91-9876543217',
          DOB: '1992-09-10',
          Address: '67 ECR Main Road, Sholinganallur, Chennai 600119',
          Designation: 'Software Engineer',
          Username: 'rahul',
          Password: 'rahul123',
          JoiningDate: '2021-08-22',
          ManagerID: 'E1002',
        },
        {
          EmployeeID: 'E1009',
          Name: 'Pranav',
          Department: 'Marketing',
          Role: 'Employee',
          Email: 'pranav@company.com',
          Phone: '+91-9876543218',
          DOB: '1993-06-05',
          Address: '91 Poonamallee High Road, Kilpauk, Chennai 600010',
          Designation: 'Marketing Executive',
          Username: 'pranav',
          Password: 'pranav123',
          JoiningDate: '2022-07-01',
          ManagerID: 'E1002',
        },
        {
          EmployeeID: 'E1010',
          Name: 'Nithya',
          Department: 'Finance',
          Role: 'Employee',
          Email: 'nithya@company.com',
          Phone: '+91-9876543219',
          DOB: '1990-11-18',
          Address: '25 Adyar Bridge Road, Adyar, Chennai 600020',
          Designation: 'Finance Analyst',
          Username: 'nithya',
          Password: 'nithya123',
          JoiningDate: '2021-03-12',
          ManagerID: 'E1002',
        },
        {
          EmployeeID: 'E1011',
          Name: 'Sangavi',
          Department: 'HR',
          Role: 'Employee',
          Email: 'sangavi@company.com',
          Phone: '+91-9876543220',
          DOB: '1995-01-25',
          Address: '42 Rajiv Gandhi Salai, Navalur, Chennai 600130',
          Designation: 'HR Associate',
          Username: 'sangavi',
          Password: 'sangavi123',
          JoiningDate: '2022-10-30',
          ManagerID: 'E1002',
        },
        {
          EmployeeID: 'E1012',
          Name: 'Aswinya',
          Department: 'Operations',
          Role: 'Employee',
          Email: 'aswinya@company.com',
          Phone: '+91-9876543221',
          DOB: '1993-04-14',
          Address: '18 Mount Road, Guindy, Chennai 600032',
          Designation: 'Operations Coordinator',
          Username: 'aswinya',
          Password: 'aswinya123',
          JoiningDate: '2021-12-06',
          ManagerID: 'E1002',
        },
        {
          EmployeeID: 'E1013',
          Name: 'Dharun',
          Department: 'IT',
          Role: 'Employee',
          Email: 'dharun@company.com',
          Phone: '+91-9876543222',
          DOB: '1994-08-30',
          Address: '73 Dr. Radhakrishnan Salai, Mylapore, Chennai 600004',
          Designation: 'System Administrator',
          Username: 'dharun',
          Password: 'dharun123',
          JoiningDate: '2022-02-18',
          ManagerID: 'E1002',
        },
        {
          EmployeeID: 'E1014',
          Name: 'Punith',
          Department: 'Sales',
          Role: 'Employee',
          Email: 'punith@company.com',
          Phone: '+91-9876543223',
          DOB: '1991-12-03',
          Address: '36 Arcot Road, Vadapalani, Chennai 600026',
          Designation: 'Sales Executive',
          Username: 'punith',
          Password: 'punith123',
          JoiningDate: '2021-09-14',
          ManagerID: 'E1002',
        },
        {
          EmployeeID: 'E1015',
          Name: 'Madesh',
          Department: 'Marketing',
          Role: 'Employee',
          Email: 'madesh@company.com',
          Phone: '+91-9876543224',
          DOB: '1992-03-22',
          Address: '51 Medavakkam Main Road, Keelkattalai, Chennai 600117',
          Designation: 'Digital Marketing Executive',
          Username: 'madesh',
          Password: 'madesh123',
          JoiningDate: '2021-05-26',
          ManagerID: 'E1002',
        },
      ];
      // No longer needed - data comes from backend
    }
  }
}
