package com.Hutech.ems.backende.service.impl;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.Hutech.ems.backende.dto.EmployeeDto;
import com.Hutech.ems.backende.entity.Employee;
import com.Hutech.ems.backende.exception.ResourceNotFoundException;
import com.Hutech.ems.backende.mapper.EmployeeMapper;
import com.Hutech.ems.backende.repository.EmployeeRepository;
import com.Hutech.ems.backende.service.EmployeeService;


import lombok.AllArgsConstructor;

@Service
@AllArgsConstructor
public class EmployeeServiceImpl implements EmployeeService {

	private EmployeeRepository  employeeRepository ; 
	@Override
	public EmployeeDto createEmployee(EmployeeDto employeeDto) {
		Employee employee = EmployeeMapper.mapToEmployee(employeeDto);
		Employee savedEmployee = employeeRepository.save(employee);	
		
		return EmployeeMapper.mapToEmployeeDto(savedEmployee);
	}


	@Override
	public EmployeeDto getEmployeeById(Long employeeId) {
		Employee emp = employeeRepository.findById(employeeId).orElseThrow(()->
		new ResourceNotFoundException("Employee is not exists with given id: "+employeeId));
		return EmployeeMapper.mapToEmployeeDto(emp);
	}


	@Override
	public List<EmployeeDto> getAllEmployees() {
		
	List<Employee>	employees= employeeRepository.findAll();

		return employees.stream().map((Employee)->EmployeeMapper.mapToEmployeeDto(Employee))
				.collect(Collectors.toList());
	}


	@Override
	public EmployeeDto updateEmployee(long employeeId, EmployeeDto updateEmployee) {
		Employee employee = employeeRepository.findById(employeeId).orElseThrow(()->
		new ResourceNotFoundException("Employee is nnot exists with given id :"+employeeId));
		
		employee.setFirstName(updateEmployee.getFirstName());
		employee.setLastName(updateEmployee.getLastName());
		employee.setEmail(updateEmployee.getEmail());
		
	    Employee update=	employeeRepository.save(employee);
		
		return EmployeeMapper.mapToEmployeeDto(update);
	}


	@Override
	public void deletEmployee(Long employeeId) {
		
		Employee employee = employeeRepository.findById(employeeId).orElseThrow(()->
		new ResourceNotFoundException("Employee is nnot exists with given id :"+employeeId));
		
		
		employeeRepository.deleteById(employeeId);
	}

}
