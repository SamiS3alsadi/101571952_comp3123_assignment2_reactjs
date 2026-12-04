import { Link, useNavigate, useParams } from 'react-router-dom';
import EmployeeForm from '../components/EmployeeForm.jsx';
import useEmployee from '../hooks/useEmployee.js';
import { useNotify } from '../context/NotifyContext.jsx';
import * as employeeApi from '../api/employeeApi.js';

export default function EmployeeEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const notify = useNotify();
  const { employee, loading, error } = useEmployee(id);

  const handleSave = async (values, picture) => {
    await employeeApi.updateEmployee(id, values, picture);
    notify('Employee updated');
    navigate(`/employees/${id}`);
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status" />
        <p className="mt-2 mb-0">Loading employee...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="form-card">
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
        <Link to="/employees" className="btn btn-outline-secondary">
          Back to employees
        </Link>
      </div>
    );
  }

  return (
    <div className="card shadow-sm form-card">
      <div className="card-body p-4">
        <h1 className="h3 mb-3">Update Employee</h1>
        {/* The form starts pre-filled with the current values. */}
        <EmployeeForm employee={employee} submitLabel="Save changes" onSave={handleSave} />
      </div>
    </div>
  );
}
