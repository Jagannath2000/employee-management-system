package com.Hutech.ems.backende.mapper;

import com.Hutech.ems.backende.dto.EmployeeDto;
import com.Hutech.ems.backende.entity.Employee;

;

public class EmployeeMapper {

	public static EmployeeDto mapToEmployeeDto(Employee employee) {
		System.out.print("Empdto  works");
		return new EmployeeDto(
				employee.getId(),
				employee.getFirstName(),
				employee.getLastName(),
				employee.getEmail()
				
				);
	}
	
	
	public static Employee mapToEmployee(EmployeeDto employeeDto) {
		System.out.print("emp works");
		return new Employee(
				employeeDto.getId(),
				employeeDto.getFirstName(),
				employeeDto.getLastName(),
				employeeDto.getEmail()
				
				);
	}
}
