import { Link, useParams } from 'react-router-dom';
import Avatar from '../components/Avatar.jsx';
import useEmployee from '../hooks/useEmployee.js';
import { formatDate, formatSalary } from '../utils/format.js';

export default function EmployeeView() {
  const { id } = useParams();
  const { employee, loading, error } = useEmployee(id);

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

  const rows = [
    ['Email', employee.email],
    ['Position', employee.position],
    ['Department', employee.department],
    ['Salary', formatSalary(employee.salary)],
    ['Date of joining', formatDate(employee.date_of_joining)],
    ['Record created', formatDate(employee.created_at)],
    ['Last updated', formatDate(employee.updated_at)],
  ];

  return (
    <div className="card shadow-sm form-card">
      <div className="card-body p-4">
        <div className="d-flex align-items-center gap-3 mb-4">
          <Avatar employee={employee} size={96} />
          <div>
            <h1 className="h3 mb-1">
              {employee.first_name} {employee.last_name}
            </h1>
            <p className="text-muted mb-0">
              {employee.position} - {employee.department}
            </p>
          </div>
        </div>

        <dl className="row mb-4">
          {rows.map(([label, value]) => (
            <div className="col-sm-6 mb-2" key={label}>
              <dt className="text-muted small">{label}</dt>
              <dd className="mb-0">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="d-flex gap-2">
          <Link to={`/employees/${employee._id}/edit`} className="btn btn-primary">
            Update
          </Link>
          <Link to="/employees" className="btn btn-outline-secondary">
            Back
          </Link>
        </div>
      </div>
    </div>
  );
}
