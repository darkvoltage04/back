package com.leave.quantech.service;

import com.leave.quantech.dto.EmployeeDTO;
import com.leave.quantech.entity.Employee;
import com.leave.quantech.entity.LeaveBalance;
import com.leave.quantech.entity.LeaveRequest;
import com.leave.quantech.repository.EmployeeRepository;
import com.leave.quantech.repository.LeaveBalanceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class EmployeeService {

    @Autowired
    private EmployeeRepository employeeRepository;

    @Autowired
    private LeaveBalanceRepository leaveBalanceRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Transactional
    public EmployeeDTO createEmployee(EmployeeDTO employeeDTO) {
        if (employeeRepository.existsByEmail(employeeDTO.getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        Employee employee = new Employee();
        employee.setFirstName(employeeDTO.getFirstName());
        employee.setLastName(employeeDTO.getLastName());
        employee.setEmail(employeeDTO.getEmail());
        employee.setPassword(passwordEncoder.encode(employeeDTO.getPassword()));
        employee.setEmployeeCode(employeeDTO.getEmployeeCode());
        employee.setDepartment(employeeDTO.getDepartment());
        employee.setDesignation(employeeDTO.getDesignation());
        employee.setJoiningDate(employeeDTO.getJoiningDate());
        employee.setPhoneNumber(employeeDTO.getPhoneNumber());
        employee.setRole(employeeDTO.getRole() != null ? employeeDTO.getRole() : Employee.Role.EMPLOYEE);
        employee.setActive(true);

        Employee savedEmployee = employeeRepository.save(employee);

        // Initialize leave balances
        initializeLeaveBalances(savedEmployee);

        return convertToDTO(savedEmployee);
    }

    private void initializeLeaveBalances(Employee employee) {
        int currentYear = LocalDate.now().getYear();

        // Initialize leave balances for different leave types
        createLeaveBalance(employee, LeaveRequest.LeaveType.SICK_LEAVE, 10, currentYear);
        createLeaveBalance(employee, LeaveRequest.LeaveType.CASUAL_LEAVE, 12, currentYear);
        createLeaveBalance(employee, LeaveRequest.LeaveType.VACATION, 15, currentYear);
        createLeaveBalance(employee, LeaveRequest.LeaveType.COMPENSATORY_LEAVE, 5, currentYear);
    }

    private void createLeaveBalance(Employee employee, LeaveRequest.LeaveType leaveType, int totalBalance, int year) {
        LeaveBalance leaveBalance = new LeaveBalance();
        leaveBalance.setEmployee(employee);
        leaveBalance.setLeaveType(leaveType);
        leaveBalance.setTotalBalance(totalBalance);
        leaveBalance.setUsedBalance(0);
        leaveBalance.setRemainingBalance(totalBalance);
        leaveBalance.setYear(year);
        leaveBalanceRepository.save(leaveBalance);
    }

    public EmployeeDTO getEmployeeById(Long id) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Employee not found"));
        return convertToDTO(employee);
    }

    public Employee getEmployeeEntityById(Long id) {
        return employeeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Employee not found"));
    }

    public Employee getEmployeeByEmail(String email) {
        return employeeRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Employee not found"));
    }

    public List<EmployeeDTO> getAllEmployees() {
        return employeeRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<EmployeeDTO> getActiveEmployees() {
        return employeeRepository.findByActiveTrue().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public EmployeeDTO updateEmployee(Long id, EmployeeDTO employeeDTO) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Employee not found"));

        employee.setFirstName(employeeDTO.getFirstName());
        employee.setLastName(employeeDTO.getLastName());
        employee.setDepartment(employeeDTO.getDepartment());
        employee.setDesignation(employeeDTO.getDesignation());
        employee.setPhoneNumber(employeeDTO.getPhoneNumber());

        if (employeeDTO.getPassword() != null && !employeeDTO.getPassword().isEmpty()) {
            employee.setPassword(passwordEncoder.encode(employeeDTO.getPassword()));
        }

        Employee updatedEmployee = employeeRepository.save(employee);
        return convertToDTO(updatedEmployee);
    }

    @Transactional
    public void deleteEmployee(Long id) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Employee not found"));
        employee.setActive(false);
        employeeRepository.save(employee);
    }

    private EmployeeDTO convertToDTO(Employee employee) {
        EmployeeDTO dto = new EmployeeDTO();
        dto.setId(employee.getId());
        dto.setFirstName(employee.getFirstName());
        dto.setLastName(employee.getLastName());
        dto.setEmail(employee.getEmail());
        dto.setEmployeeCode(employee.getEmployeeCode());
        dto.setDepartment(employee.getDepartment());
        dto.setDesignation(employee.getDesignation());
        dto.setJoiningDate(employee.getJoiningDate());
        dto.setPhoneNumber(employee.getPhoneNumber());
        dto.setRole(employee.getRole());
        dto.setActive(employee.getActive());
        return dto;
    }
}

