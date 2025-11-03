package com.leave.quantech.service;

import com.leave.quantech.dto.LeaveRequestDTO;
import com.leave.quantech.entity.Employee;
import com.leave.quantech.entity.LeaveBalance;
import com.leave.quantech.entity.LeaveRequest;
import com.leave.quantech.repository.LeaveBalanceRepository;
import com.leave.quantech.repository.LeaveRequestRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class LeaveRequestService {

    @Autowired
    private LeaveRequestRepository leaveRequestRepository;

    @Autowired
    private LeaveBalanceRepository leaveBalanceRepository;

    @Autowired
    private EmployeeService employeeService;

    @Transactional
    public LeaveRequestDTO createLeaveRequest(LeaveRequestDTO leaveRequestDTO) {
        Employee employee = employeeService.getEmployeeEntityById(leaveRequestDTO.getEmployeeId());

        // Calculate number of days
        long days = ChronoUnit.DAYS.between(leaveRequestDTO.getStartDate(), leaveRequestDTO.getEndDate()) + 1;

        // Check for overlapping leaves
        List<LeaveRequest> overlappingLeaves = leaveRequestRepository.findOverlappingLeaves(
                leaveRequestDTO.getEmployeeId(),
                leaveRequestDTO.getStartDate(),
                leaveRequestDTO.getEndDate()
        );

        if (!overlappingLeaves.isEmpty()) {
            throw new RuntimeException("Leave request overlaps with existing leave");
        }

        // Check leave balance
        int currentYear = LocalDate.now().getYear();
        LeaveBalance leaveBalance = leaveBalanceRepository
                .findByEmployeeIdAndLeaveTypeAndYear(
                        leaveRequestDTO.getEmployeeId(),
                        leaveRequestDTO.getLeaveType(),
                        currentYear
                )
                .orElseThrow(() -> new RuntimeException("Leave balance not found"));

        if (leaveBalance.getRemainingBalance() < days) {
            throw new RuntimeException("Insufficient leave balance");
        }

        LeaveRequest leaveRequest = new LeaveRequest();
        leaveRequest.setEmployee(employee);
        leaveRequest.setLeaveType(leaveRequestDTO.getLeaveType());
        leaveRequest.setStartDate(leaveRequestDTO.getStartDate());
        leaveRequest.setEndDate(leaveRequestDTO.getEndDate());
        leaveRequest.setNumberOfDays((int) days);
        leaveRequest.setReason(leaveRequestDTO.getReason());
        leaveRequest.setStatus(LeaveRequest.LeaveStatus.PENDING);
        leaveRequest.setRequestDate(LocalDateTime.now());

        LeaveRequest savedLeaveRequest = leaveRequestRepository.save(leaveRequest);
        return convertToDTO(savedLeaveRequest);
    }

    @Transactional
    public LeaveRequestDTO approveLeaveRequest(Long leaveRequestId, Long managerId, String comments) {
        LeaveRequest leaveRequest = leaveRequestRepository.findById(leaveRequestId)
                .orElseThrow(() -> new RuntimeException("Leave request not found"));

        if (leaveRequest.getStatus() != LeaveRequest.LeaveStatus.PENDING) {
            throw new RuntimeException("Leave request is not in pending status");
        }

        Employee manager = employeeService.getEmployeeEntityById(managerId);

        leaveRequest.setStatus(LeaveRequest.LeaveStatus.APPROVED);
        leaveRequest.setApprovedBy(manager);
        leaveRequest.setResponseDate(LocalDateTime.now());
        leaveRequest.setManagerComments(comments);

        // Update leave balance
        updateLeaveBalance(leaveRequest, true);

        LeaveRequest updatedLeaveRequest = leaveRequestRepository.save(leaveRequest);
        return convertToDTO(updatedLeaveRequest);
    }

    @Transactional
    public LeaveRequestDTO rejectLeaveRequest(Long leaveRequestId, Long managerId, String comments) {
        LeaveRequest leaveRequest = leaveRequestRepository.findById(leaveRequestId)
                .orElseThrow(() -> new RuntimeException("Leave request not found"));

        if (leaveRequest.getStatus() != LeaveRequest.LeaveStatus.PENDING) {
            throw new RuntimeException("Leave request is not in pending status");
        }

        Employee manager = employeeService.getEmployeeEntityById(managerId);

        leaveRequest.setStatus(LeaveRequest.LeaveStatus.REJECTED);
        leaveRequest.setApprovedBy(manager);
        leaveRequest.setResponseDate(LocalDateTime.now());
        leaveRequest.setManagerComments(comments);

        LeaveRequest updatedLeaveRequest = leaveRequestRepository.save(leaveRequest);
        return convertToDTO(updatedLeaveRequest);
    }

    @Transactional
    public LeaveRequestDTO cancelLeaveRequest(Long leaveRequestId) {
        LeaveRequest leaveRequest = leaveRequestRepository.findById(leaveRequestId)
                .orElseThrow(() -> new RuntimeException("Leave request not found"));

        if (leaveRequest.getStatus() == LeaveRequest.LeaveStatus.APPROVED) {
            // Restore leave balance
            updateLeaveBalance(leaveRequest, false);
        }

        leaveRequest.setStatus(LeaveRequest.LeaveStatus.CANCELLED);
        LeaveRequest updatedLeaveRequest = leaveRequestRepository.save(leaveRequest);
        return convertToDTO(updatedLeaveRequest);
    }

    private void updateLeaveBalance(LeaveRequest leaveRequest, boolean deduct) {
        int currentYear = LocalDate.now().getYear();
        LeaveBalance leaveBalance = leaveBalanceRepository
                .findByEmployeeIdAndLeaveTypeAndYear(
                        leaveRequest.getEmployee().getId(),
                        leaveRequest.getLeaveType(),
                        currentYear
                )
                .orElseThrow(() -> new RuntimeException("Leave balance not found"));

        int days = leaveRequest.getNumberOfDays();
        if (deduct) {
            leaveBalance.setUsedBalance(leaveBalance.getUsedBalance() + days);
            leaveBalance.setRemainingBalance(leaveBalance.getRemainingBalance() - days);
        } else {
            leaveBalance.setUsedBalance(leaveBalance.getUsedBalance() - days);
            leaveBalance.setRemainingBalance(leaveBalance.getRemainingBalance() + days);
        }

        leaveBalanceRepository.save(leaveBalance);
    }

    public LeaveRequestDTO getLeaveRequestById(Long id) {
        LeaveRequest leaveRequest = leaveRequestRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Leave request not found"));
        return convertToDTO(leaveRequest);
    }

    public List<LeaveRequestDTO> getLeaveRequestsByEmployeeId(Long employeeId) {
        return leaveRequestRepository.findByEmployeeId(employeeId).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<LeaveRequestDTO> getPendingLeaveRequests() {
        return leaveRequestRepository.findByStatus(LeaveRequest.LeaveStatus.PENDING).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<LeaveRequestDTO> getAllLeaveRequests() {
        return leaveRequestRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    private LeaveRequestDTO convertToDTO(LeaveRequest leaveRequest) {
        LeaveRequestDTO dto = new LeaveRequestDTO();
        dto.setId(leaveRequest.getId());
        dto.setEmployeeId(leaveRequest.getEmployee().getId());
        dto.setEmployeeName(leaveRequest.getEmployee().getFirstName() + " " + leaveRequest.getEmployee().getLastName());
        dto.setLeaveType(leaveRequest.getLeaveType());
        dto.setStartDate(leaveRequest.getStartDate());
        dto.setEndDate(leaveRequest.getEndDate());
        dto.setNumberOfDays(leaveRequest.getNumberOfDays());
        dto.setReason(leaveRequest.getReason());
        dto.setStatus(leaveRequest.getStatus());
        dto.setRequestDate(leaveRequest.getRequestDate());
        dto.setResponseDate(leaveRequest.getResponseDate());
        dto.setManagerComments(leaveRequest.getManagerComments());

        if (leaveRequest.getApprovedBy() != null) {
            dto.setApprovedById(leaveRequest.getApprovedBy().getId());
            dto.setApprovedByName(leaveRequest.getApprovedBy().getFirstName() + " " + leaveRequest.getApprovedBy().getLastName());
        }

        return dto;
    }
}
package com.leave.quantech.service;

import com.leave.quantech.dto.AttendanceDTO;
import com.leave.quantech.entity.Attendance;
import com.leave.quantech.entity.Employee;
import com.leave.quantech.repository.AttendanceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AttendanceService {

    @Autowired
    private AttendanceRepository attendanceRepository;

    @Autowired
    private EmployeeService employeeService;

    @Transactional
    public AttendanceDTO clockIn(Long employeeId) {
        LocalDate today = LocalDate.now();

        // Check if already clocked in today
        if (attendanceRepository.findByEmployeeIdAndDate(employeeId, today).isPresent()) {
            throw new RuntimeException("Already clocked in today");
        }

        Employee employee = employeeService.getEmployeeEntityById(employeeId);

        Attendance attendance = new Attendance();
        attendance.setEmployee(employee);
        attendance.setDate(today);
        attendance.setClockInTime(LocalTime.now());
        attendance.setStatus(Attendance.AttendanceStatus.PRESENT);

        Attendance savedAttendance = attendanceRepository.save(attendance);
        return convertToDTO(savedAttendance);
    }

    @Transactional
    public AttendanceDTO clockOut(Long employeeId) {
        LocalDate today = LocalDate.now();

        Attendance attendance = attendanceRepository.findByEmployeeIdAndDate(employeeId, today)
                .orElseThrow(() -> new RuntimeException("No clock-in record found for today"));

        if (attendance.getClockOutTime() != null) {
            throw new RuntimeException("Already clocked out today");
        }

        LocalTime clockOutTime = LocalTime.now();
        attendance.setClockOutTime(clockOutTime);

        // Calculate work hours
        if (attendance.getClockInTime() != null) {
            Duration duration = Duration.between(attendance.getClockInTime(), clockOutTime);
            double workHours = duration.toMinutes() / 60.0;
            attendance.setWorkHours(workHours);
        }

        Attendance updatedAttendance = attendanceRepository.save(attendance);
        return convertToDTO(updatedAttendance);
    }

    @Transactional
    public AttendanceDTO markAttendance(AttendanceDTO attendanceDTO) {
        Employee employee = employeeService.getEmployeeEntityById(attendanceDTO.getEmployeeId());

        Attendance attendance = new Attendance();
        attendance.setEmployee(employee);
        attendance.setDate(attendanceDTO.getDate());
        attendance.setClockInTime(attendanceDTO.getClockInTime());
        attendance.setClockOutTime(attendanceDTO.getClockOutTime());
        attendance.setWorkHours(attendanceDTO.getWorkHours());
        attendance.setStatus(attendanceDTO.getStatus());
        attendance.setRemarks(attendanceDTO.getRemarks());

        Attendance savedAttendance = attendanceRepository.save(attendance);
        return convertToDTO(savedAttendance);
    }

    public AttendanceDTO getAttendanceById(Long id) {
        Attendance attendance = attendanceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Attendance record not found"));
        return convertToDTO(attendance);
    }

    public List<AttendanceDTO> getAttendanceByEmployeeId(Long employeeId) {
        return attendanceRepository.findByEmployeeId(employeeId).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<AttendanceDTO> getAttendanceByEmployeeAndDateRange(Long employeeId, LocalDate startDate, LocalDate endDate) {
        return attendanceRepository.findByEmployeeIdAndDateBetween(employeeId, startDate, endDate).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public AttendanceDTO getTodayAttendance(Long employeeId) {
        return attendanceRepository.findByEmployeeIdAndDate(employeeId, LocalDate.now())
                .map(this::convertToDTO)
                .orElse(null);
    }

    public List<AttendanceDTO> getAllAttendanceByDate(LocalDate date) {
        return attendanceRepository.findByDate(date).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public AttendanceDTO updateAttendance(Long id, AttendanceDTO attendanceDTO) {
        Attendance attendance = attendanceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Attendance record not found"));

        attendance.setClockInTime(attendanceDTO.getClockInTime());
        attendance.setClockOutTime(attendanceDTO.getClockOutTime());
        attendance.setWorkHours(attendanceDTO.getWorkHours());
        attendance.setStatus(attendanceDTO.getStatus());
        attendance.setRemarks(attendanceDTO.getRemarks());

        Attendance updatedAttendance = attendanceRepository.save(attendance);
        return convertToDTO(updatedAttendance);
    }

    @Transactional
    public void deleteAttendance(Long id) {
        attendanceRepository.deleteById(id);
    }

    private AttendanceDTO convertToDTO(Attendance attendance) {
        AttendanceDTO dto = new AttendanceDTO();
        dto.setId(attendance.getId());
        dto.setEmployeeId(attendance.getEmployee().getId());
        dto.setEmployeeName(attendance.getEmployee().getFirstName() + " " + attendance.getEmployee().getLastName());
        dto.setDate(attendance.getDate());
        dto.setClockInTime(attendance.getClockInTime());
        dto.setClockOutTime(attendance.getClockOutTime());
        dto.setWorkHours(attendance.getWorkHours());
        dto.setStatus(attendance.getStatus());
        dto.setRemarks(attendance.getRemarks());
        return dto;
    }
}

