package com.leave.quantech.dto;

import com.leave.quantech.entity.LeaveRequest;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class LeaveBalanceDTO {

    private Long id;
    private Long employeeId;
    private String employeeName;
    private LeaveRequest.LeaveType leaveType;
    private Integer totalBalance;
    private Integer usedBalance;
    private Integer remainingBalance;
    private Integer year;
}

