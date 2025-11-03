package com.leave.quantech.repository;

import com.leave.quantech.entity.Shift;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface ShiftRepository extends JpaRepository<Shift, Long> {

    List<Shift> findByEmployeeId(Long employeeId);

    List<Shift> findByShiftDate(LocalDate shiftDate);

    List<Shift> findByEmployeeIdAndShiftDateBetween(Long employeeId, LocalDate startDate, LocalDate endDate);

    Optional<Shift> findByEmployeeIdAndShiftDate(Long employeeId, LocalDate shiftDate);

    List<Shift> findByShiftDateBetween(LocalDate startDate, LocalDate endDate);

    @Query("SELECT s FROM Shift s WHERE s.employee.id = :employeeId AND s.status = :status")
    List<Shift> findByEmployeeIdAndStatus(@Param("employeeId") Long employeeId,
                                          @Param("status") Shift.ShiftStatus status);
}
package com.leave.quantech.repository;

import com.leave.quantech.entity.Employee;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EmployeeRepository extends JpaRepository<Employee, Long> {

    Optional<Employee> findByEmail(String email);

    Optional<Employee> findByEmployeeCode(String employeeCode);

    List<Employee> findByDepartment(String department);

    List<Employee> findByRole(Employee.Role role);

    List<Employee> findByActiveTrue();

    boolean existsByEmail(String email);

    boolean existsByEmployeeCode(String employeeCode);
}

