import { useNavigate } from 'react-router-dom';
import EmployeeForm from '../components/EmployeeForm.jsx';
import { useNotify } from '../context/NotifyContext.jsx';
import * as employeeApi from '../api/employeeApi.js';

export default function EmployeeAdd() {
  const navigate = useNavigate();
  const notify = useNotify();

  const handleSave = async (values, picture) => {
    await employeeApi.createEmployee(values, picture);
    notify('Employee added');
    navigate('/employees');
  };

  return (
    <div className="card shadow-sm form-card">
      <div className="card-body p-4">
        <h1 className="h3 mb-3">Add Employee</h1>
        <EmployeeForm submitLabel="Save employee" onSave={handleSave} />
      </div>
    </div>
  );
}
