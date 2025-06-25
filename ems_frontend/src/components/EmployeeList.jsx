import React, { useEffect, useState } from 'react';
import { getEmployees, deleteEmployee } from '../services/EmployeeService';
import { useNavigate } from 'react-router-dom';

const EmployeeList = () => {
  const [employees, setEmployees] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = () => {
    getEmployees()
      .then(res => setEmployees(res.data))
      .catch(err => console.error("Error fetching employees", err));
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this employee?")) {
      deleteEmployee(id)
        .then(() => fetchEmployees())
        .catch(err => console.error("Error deleting employee", err));
    }
  };

  return (
    <div className="container mt-4">
      <h2>Employee List</h2>
      <button className="btn btn-primary mb-3" onClick={() => navigate('/add-employee')}>
        Add Employee
      </button>
      <table className="table table-bordered">
        <thead className="table-light">
          <tr>
            <th>ID</th>
            <th>First Name</th>
            <th>Last Name</th>
            <th>Email</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {employees.length > 0 ? employees.map(emp => (
            <tr key={emp.id}>
              <td>{emp.id}</td>
              <td>{emp.firstName}</td>
              <td>{emp.lastName}</td>
              <td>{emp.email}</td>
              <td>
                <button className="btn btn-info me-2" onClick={() => navigate(`/edit-employee/${emp.id}`)}>
                  Edit
                </button>
                <button className="btn btn-danger" onClick={() => handleDelete(emp.id)}>
                  Delete
                </button>
              </td>
            </tr>
          )) : (
            <tr><td colSpan="5" className="text-center">No employees found.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default EmployeeList;
