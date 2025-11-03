package com.leave.quantech.service;

import com.leave.quantech.dto.ShiftDTO;
import com.leave.quantech.entity.Employee;
import com.leave.quantech.entity.Shift;
import com.leave.quantech.repository.ShiftRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ShiftService {

    @Autowired
    private ShiftRepository shiftRepository;

    @Autowired
    private EmployeeService employeeService;

    @Transactional
    public ShiftDTO createShift(ShiftDTO shiftDTO) {
        Employee employee = employeeService.getEmployeeEntityById(shiftDTO.getEmployeeId());

        // Check if shift already exists for this employee on this date
        if (shiftRepository.findByEmployeeIdAndShiftDate(shiftDTO.getEmployeeId(), shiftDTO.getShiftDate()).isPresent()) {
            throw new RuntimeException("Shift already exists for this employee on this date");
        }

        Shift shift = new Shift();
        shift.setEmployee(employee);
        shift.setShiftDate(shiftDTO.getShiftDate());
        shift.setStartTime(shiftDTO.getStartTime());
        shift.setEndTime(shiftDTO.getEndTime());
        shift.setShiftType(shiftDTO.getShiftType());
        shift.setDescription(shiftDTO.getDescription());
        shift.setStatus(Shift.ShiftStatus.SCHEDULED);

        Shift savedShift = shiftRepository.save(shift);
        return convertToDTO(savedShift);
    }

    public ShiftDTO getShiftById(Long id) {
        Shift shift = shiftRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Shift not found"));
        return convertToDTO(shift);
    }

    public List<ShiftDTO> getShiftsByEmployeeId(Long employeeId) {
        return shiftRepository.findByEmployeeId(employeeId).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<ShiftDTO> getShiftsByEmployeeAndDateRange(Long employeeId, LocalDate startDate, LocalDate endDate) {
        return shiftRepository.findByEmployeeIdAndShiftDateBetween(employeeId, startDate, endDate).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<ShiftDTO> getShiftsByDate(LocalDate date) {
        return shiftRepository.findByShiftDate(date).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<ShiftDTO> getAllShifts() {
        return shiftRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public ShiftDTO updateShift(Long id, ShiftDTO shiftDTO) {
        Shift shift = shiftRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Shift not found"));

        shift.setShiftDate(shiftDTO.getShiftDate());
        shift.setStartTime(shiftDTO.getStartTime());
        shift.setEndTime(shiftDTO.getEndTime());
        shift.setShiftType(shiftDTO.getShiftType());
        shift.setDescription(shiftDTO.getDescription());
        shift.setStatus(shiftDTO.getStatus());

        Shift updatedShift = shiftRepository.save(shift);
        return convertToDTO(updatedShift);
    }

    @Transactional
    public void deleteShift(Long id) {
        shiftRepository.deleteById(id);
    }

    @Transactional
    public ShiftDTO requestShiftSwap(Long shiftId) {
        Shift shift = shiftRepository.findById(shiftId)
                .orElseThrow(() -> new RuntimeException("Shift not found"));

        shift.setStatus(Shift.ShiftStatus.SWAP_REQUESTED);
        Shift updatedShift = shiftRepository.save(shift);
        return convertToDTO(updatedShift);
    }

    private ShiftDTO convertToDTO(Shift shift) {
        ShiftDTO dto = new ShiftDTO();
        dto.setId(shift.getId());
        dto.setEmployeeId(shift.getEmployee().getId());
        dto.setEmployeeName(shift.getEmployee().getFirstName() + " " + shift.getEmployee().getLastName());
        dto.setShiftDate(shift.getShiftDate());
        dto.setStartTime(shift.getStartTime());
        dto.setEndTime(shift.getEndTime());
        dto.setShiftType(shift.getShiftType());
        dto.setDescription(shift.getDescription());
        dto.setStatus(shift.getStatus());
        return dto;
    }
}

