package com.leave.quantech.service;

import com.leave.quantech.dto.AuthResponse;
import com.leave.quantech.dto.LoginRequest;
import com.leave.quantech.entity.Employee;
import com.leave.quantech.repository.EmployeeRepository;
import com.leave.quantech.security.JwtTokenProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private EmployeeRepository employeeRepository;

    @Autowired
    private JwtTokenProvider tokenProvider;

    public AuthResponse authenticateUser(LoginRequest loginRequest) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        loginRequest.getEmail(),
                        loginRequest.getPassword()
                )
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);

        String jwt = tokenProvider.generateToken(authentication);

        Employee employee = employeeRepository.findByEmail(loginRequest.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        return new AuthResponse(
                jwt,
                employee.getId(),
                employee.getEmail(),
                employee.getFirstName(),
                employee.getLastName(),
                employee.getRole().name()
        );
    }
}
package com.leave.quantech.service;

import com.leave.quantech.dto.LeaveBalanceDTO;
import com.leave.quantech.entity.LeaveBalance;
import com.leave.quantech.repository.LeaveBalanceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class LeaveBalanceService {

    @Autowired
    private LeaveBalanceRepository leaveBalanceRepository;

    public List<LeaveBalanceDTO> getLeaveBalancesByEmployeeId(Long employeeId) {
        int currentYear = LocalDate.now().getYear();
        return leaveBalanceRepository.findByEmployeeIdAndYear(employeeId, currentYear).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<LeaveBalanceDTO> getAllLeaveBalances() {
        return leaveBalanceRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public LeaveBalanceDTO getLeaveBalanceById(Long id) {
        LeaveBalance leaveBalance = leaveBalanceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Leave balance not found"));
        return convertToDTO(leaveBalance);
    }

    private LeaveBalanceDTO convertToDTO(LeaveBalance leaveBalance) {
        LeaveBalanceDTO dto = new LeaveBalanceDTO();
        dto.setId(leaveBalance.getId());
        dto.setEmployeeId(leaveBalance.getEmployee().getId());
        dto.setEmployeeName(leaveBalance.getEmployee().getFirstName() + " " + leaveBalance.getEmployee().getLastName());
        dto.setLeaveType(leaveBalance.getLeaveType());
        dto.setTotalBalance(leaveBalance.getTotalBalance());
        dto.setUsedBalance(leaveBalance.getUsedBalance());
        dto.setRemainingBalance(leaveBalance.getRemainingBalance());
        dto.setYear(leaveBalance.getYear());
        return dto;
    }
}

