package com.leave.quantech.controller;

import com.leave.quantech.dto.ApiResponse;
import com.leave.quantech.dto.ShiftDTO;
import com.leave.quantech.service.ShiftService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/shifts")
@CrossOrigin(origins = "*")
public class ShiftController {

    @Autowired
    private ShiftService shiftService;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<ApiResponse> createShift(@Valid @RequestBody ShiftDTO shiftDTO) {
        try {
            ShiftDTO createdShift = shiftService.createShift(shiftDTO);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(new ApiResponse(true, "Shift created successfully", createdShift));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, e.getMessage()));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<ShiftDTO> getShiftById(@PathVariable Long id) {
        try {
            ShiftDTO shift = shiftService.getShiftById(id);
            return ResponseEntity.ok(shift);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/employee/{employeeId}")
    public ResponseEntity<List<ShiftDTO>> getShiftsByEmployeeId(@PathVariable Long employeeId) {
        List<ShiftDTO> shifts = shiftService.getShiftsByEmployeeId(employeeId);
        return ResponseEntity.ok(shifts);
    }

    @GetMapping("/employee/{employeeId}/range")
    public ResponseEntity<List<ShiftDTO>> getShiftsByEmployeeAndDateRange(
            @PathVariable Long employeeId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        List<ShiftDTO> shifts = shiftService.getShiftsByEmployeeAndDateRange(employeeId, startDate, endDate);
        return ResponseEntity.ok(shifts);
    }

    @GetMapping("/date/{date}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<List<ShiftDTO>> getShiftsByDate(
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        List<ShiftDTO> shifts = shiftService.getShiftsByDate(date);
        return ResponseEntity.ok(shifts);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<List<ShiftDTO>> getAllShifts() {
        List<ShiftDTO> shifts = shiftService.getAllShifts();
        return ResponseEntity.ok(shifts);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<ApiResponse> updateShift(@PathVariable Long id,
                                                   @Valid @RequestBody ShiftDTO shiftDTO) {
        try {
            ShiftDTO updatedShift = shiftService.updateShift(id, shiftDTO);
            return ResponseEntity.ok(new ApiResponse(true, "Shift updated successfully", updatedShift));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<ApiResponse> deleteShift(@PathVariable Long id) {
        try {
            shiftService.deleteShift(id);
            return ResponseEntity.ok(new ApiResponse(true, "Shift deleted successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, e.getMessage()));
        }
    }

    @PutMapping("/{id}/request-swap")
    public ResponseEntity<ApiResponse> requestShiftSwap(@PathVariable Long id) {
        try {
            ShiftDTO shift = shiftService.requestShiftSwap(id);
            return ResponseEntity.ok(new ApiResponse(true, "Shift swap request submitted successfully", shift));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, e.getMessage()));
        }
    }
}
package com.leave.quantech.controller;

import com.leave.quantech.dto.ApiResponse;
import com.leave.quantech.dto.LeaveRequestDTO;
import com.leave.quantech.service.LeaveRequestService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/leave-requests")
@CrossOrigin(origins = "*")
public class LeaveRequestController {

    @Autowired
    private LeaveRequestService leaveRequestService;

    @PostMapping
    public ResponseEntity<ApiResponse> createLeaveRequest(@Valid @RequestBody LeaveRequestDTO leaveRequestDTO) {
        try {
            LeaveRequestDTO createdLeaveRequest = leaveRequestService.createLeaveRequest(leaveRequestDTO);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(new ApiResponse(true, "Leave request created successfully", createdLeaveRequest));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, e.getMessage()));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<LeaveRequestDTO> getLeaveRequestById(@PathVariable Long id) {
        try {
            LeaveRequestDTO leaveRequest = leaveRequestService.getLeaveRequestById(id);
            return ResponseEntity.ok(leaveRequest);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/employee/{employeeId}")
    public ResponseEntity<List<LeaveRequestDTO>> getLeaveRequestsByEmployeeId(@PathVariable Long employeeId) {
        List<LeaveRequestDTO> leaveRequests = leaveRequestService.getLeaveRequestsByEmployeeId(employeeId);
        return ResponseEntity.ok(leaveRequests);
    }

    @GetMapping("/pending")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<List<LeaveRequestDTO>> getPendingLeaveRequests() {
        List<LeaveRequestDTO> leaveRequests = leaveRequestService.getPendingLeaveRequests();
        return ResponseEntity.ok(leaveRequests);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<List<LeaveRequestDTO>> getAllLeaveRequests() {
        List<LeaveRequestDTO> leaveRequests = leaveRequestService.getAllLeaveRequests();
        return ResponseEntity.ok(leaveRequests);
    }

    @PutMapping("/{id}/approve")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<ApiResponse> approveLeaveRequest(
            @PathVariable Long id,
            @RequestBody Map<String, Object> payload) {
        try {
            Long managerId = Long.valueOf(payload.get("managerId").toString());
            String comments = payload.get("comments") != null ? payload.get("comments").toString() : "";

            LeaveRequestDTO approvedLeaveRequest = leaveRequestService.approveLeaveRequest(id, managerId, comments);
            return ResponseEntity.ok(new ApiResponse(true, "Leave request approved successfully", approvedLeaveRequest));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, e.getMessage()));
        }
    }

    @PutMapping("/{id}/reject")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<ApiResponse> rejectLeaveRequest(
            @PathVariable Long id,
            @RequestBody Map<String, Object> payload) {
        try {
            Long managerId = Long.valueOf(payload.get("managerId").toString());
            String comments = payload.get("comments") != null ? payload.get("comments").toString() : "";

            LeaveRequestDTO rejectedLeaveRequest = leaveRequestService.rejectLeaveRequest(id, managerId, comments);
            return ResponseEntity.ok(new ApiResponse(true, "Leave request rejected successfully", rejectedLeaveRequest));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, e.getMessage()));
        }
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<ApiResponse> cancelLeaveRequest(@PathVariable Long id) {
        try {
            LeaveRequestDTO cancelledLeaveRequest = leaveRequestService.cancelLeaveRequest(id);
            return ResponseEntity.ok(new ApiResponse(true, "Leave request cancelled successfully", cancelledLeaveRequest));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, e.getMessage()));
        }
    }
}

