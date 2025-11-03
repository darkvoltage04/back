package com.leave.quantech.dto;

import com.leave.quantech.entity.Attendance;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AttendanceDTO {

    private Long id;

    @NotNull(message = "Employee ID is required")
    private Long employeeId;

    private String employeeName;

    @NotNull(message = "Date is required")
    private LocalDate date;

    private LocalTime clockInTime;

    private LocalTime clockOutTime;

    private Double workHours;

    private Attendance.AttendanceStatus status;

    private String remarks;
}

