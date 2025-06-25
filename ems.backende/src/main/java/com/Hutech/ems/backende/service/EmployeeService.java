package com.Hutech.ems.backende.service;

import java.util.List;

import com.Hutech.ems.backende.dto.EmployeeDto;

public interface EmployeeService {

	EmployeeDto createEmployee(EmployeeDto employeeDto) ;
	
	EmployeeDto getEmployeeById(Long employeeId);
	
	List<EmployeeDto> getAllEmployees();
	
	EmployeeDto updateEmployee(long employeeId,EmployeeDto updateEmployee);

	
	void deletEmployee(Long employeeId);
}
