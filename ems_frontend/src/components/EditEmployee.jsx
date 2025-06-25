import React, { useEffect, useState } from 'react';
import { getEmployeeById, updateEmployee } from '../services/EmployeeService';
import { useParams, useNavigate } from 'react-router-dom';

const EditEmployee = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [employee, setEmployee] = useState({
    firstName: '',
    lastName: '',
    email: ''
  });

  useEffect(() => {
    getEmployeeById(id)
      .then(res => setEmployee(res.data))
      .catch(err => alert('Failed to load employee: ' + err.message));
  }, [id]);

  const handleChange = (e) => {
    setEmployee({ ...employee, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    updateEmployee(id, employee)
      .then(() => navigate('/employees'))
      .catch(err => alert('Failed to update employee: ' + err.message));
  };

  return (
    <div className="container mt-4">
      <h2>Edit Employee</h2>
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label>First Name</label>
          <input
            name="firstName"
            type="text"
            className="form-control"
            value={employee.firstName}
            onChange={handleChange}
            required
          />
        </div>
        <div className="mb-3">
          <label>Last Name</label>
          <input
            name="lastName"
            type="text"
            className="form-control"
            value={employee.lastName}
            onChange={handleChange}
            required
          />
        </div>
        <div className="mb-3">
          <label>Email</label>
          <input
            name="email"
            type="email"
            className="form-control"
            value={employee.email}
            onChange={handleChange}
            required
          />
        </div>
        <button className="btn btn-primary" type="submit">Update</button>
        <button
          type="button"
          className="btn btn-secondary ms-2"
          onClick={() => navigate('/employees')}
        >
          Cancel
        </button>
      </form>
    </div>
  );
};

export default EditEmployee;
