export interface Attendance {
  id?: number;  // Backend attendance ID
  employeeId: string;  // Backend uses camelCase
  date: string;  // Date of attendance
  clockInTime: string;  // Backend uses camelCase
  clockOutTime?: string;  // Backend uses camelCase
  status?: string;  // PRESENT, ABSENT, etc.
  workHours?: number;
  
  // Keep old property names for backwards compatibility
  EmployeeID?: string;
  ClockInTime?: string;
  ClockOutTime?: string;
  WorkHours?: number;
}
