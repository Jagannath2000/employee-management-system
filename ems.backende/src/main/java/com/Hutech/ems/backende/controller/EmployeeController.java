package com.Hutech.ems.backende.controller;

import java.util.List;

//import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
//import org.springframework.web.bind.annotation.GetMapping;
//import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.Hutech.ems.backende.dto.EmployeeDto;
import com.Hutech.ems.backende.service.EmployeeService;

import lombok.AllArgsConstructor;

@CrossOrigin(origins = "http://localhost:3000")
@RestController
@RequestMapping("/api")
@AllArgsConstructor
public class EmployeeController {
	
	
	private EmployeeService employeeService;
	
	//add employee 
	@PostMapping("/employee")
	public ResponseEntity<EmployeeDto> employee(@RequestBody EmployeeDto employeeDto){
		EmployeeDto savedEmployee = employeeService.createEmployee(employeeDto);
		
		return new ResponseEntity<>(savedEmployee,HttpStatus.CREATED);
	}
	
	// get one employee
	@GetMapping("/employee/{id}")
	public ResponseEntity<EmployeeDto> employee(@PathVariable("id") Long empId){
		EmployeeDto employeeDto=employeeService.getEmployeeById(empId);
		
		return ResponseEntity.ok(employeeDto);
		
	}
	
	//get all employees
	
	@GetMapping("/employee")
	public ResponseEntity<List<EmployeeDto>> employees(){
		List<EmployeeDto> employees = employeeService.getAllEmployees();
		
		return ResponseEntity.ok(employees);
	}
	
	//  update employee
	
	@PutMapping("/employee/{id}")
	public ResponseEntity<EmployeeDto> employee(@PathVariable("id") Long  employeeId,@RequestBody EmployeeDto updateEmployee){
		 
		EmployeeDto employeeDto = employeeService.updateEmployee(employeeId, updateEmployee);
		
		return ResponseEntity.ok(employeeDto);
	}
	
	
	//delete  emp
	@DeleteMapping("/employee/{id}")
	public ResponseEntity<String> employeeD(@PathVariable("id") Long employeeId){
		employeeService .deletEmployee(employeeId);
		
		return ResponseEntity.ok("Employee delete successfully: ");
	}


}
