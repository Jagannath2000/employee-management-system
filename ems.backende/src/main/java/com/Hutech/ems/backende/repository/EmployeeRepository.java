package com.Hutech.ems.backende.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.Hutech.ems.backende.entity.Employee;

public interface EmployeeRepository extends JpaRepository<Employee, Long> {

}
