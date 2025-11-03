package com.leave.quantech.controller;

import com.leave.quantech.dto.LeaveBalanceDTO;
import com.leave.quantech.service.LeaveBalanceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/leave-balances")
@CrossOrigin(origins = "*")
public class LeaveBalanceController {

    @Autowired
    private LeaveBalanceService leaveBalanceService;

    @GetMapping("/{id}")
    public ResponseEntity<LeaveBalanceDTO> getLeaveBalanceById(@PathVariable Long id) {
        try {
            LeaveBalanceDTO leaveBalance = leaveBalanceService.getLeaveBalanceById(id);
            return ResponseEntity.ok(leaveBalance);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/employee/{employeeId}")
    public ResponseEntity<List<LeaveBalanceDTO>> getLeaveBalancesByEmployeeId(@PathVariable Long employeeId) {
        List<LeaveBalanceDTO> leaveBalances = leaveBalanceService.getLeaveBalancesByEmployeeId(employeeId);
        return ResponseEntity.ok(leaveBalances);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<List<LeaveBalanceDTO>> getAllLeaveBalances() {
        List<LeaveBalanceDTO> leaveBalances = leaveBalanceService.getAllLeaveBalances();
        return ResponseEntity.ok(leaveBalances);
    }
}

