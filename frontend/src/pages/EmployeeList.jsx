import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Avatar from '../components/Avatar.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { useNotify } from '../context/NotifyContext.jsx';
import * as employeeApi from '../api/employeeApi.js';
import { getErrorMessage } from '../utils/errors.js';

const NO_FILTERS = { department: '', position: '' };

export default function EmployeeList() {
  const notify = useNotify();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [inputs, setInputs] = useState(NO_FILTERS); // what is typed in the search boxes
  const [filters, setFilters] = useState(NO_FILTERS); // what was last sent to the server
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const searching = Boolean(filters.department || filters.position);

  // Loads the table from the backend. With filters it calls the search API, otherwise the list API.
  // The browser never filters the list itself.
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    const request = searching ? employeeApi.searchEmployees(filters) : employeeApi.getEmployees();
    request
      .then((data) => !cancelled && setEmployees(data))
      .catch((err) => !cancelled && setError(getErrorMessage(err)))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [filters, searching]);

  // Debounce: wait 400 ms after the user stops typing before calling the search API.
  useEffect(() => {
    const timer = setTimeout(() => {
      const next = { department: inputs.department.trim(), position: inputs.position.trim() };
      setFilters((current) => (current.department === next.department && current.position === next.position ? current : next));
    }, 400);
    return () => clearTimeout(timer);
  }, [inputs]);

  const handleInput = (e) => setInputs({ ...inputs, [e.target.name]: e.target.value });

  const clearSearch = () => {
    setInputs(NO_FILTERS);
    setFilters(NO_FILTERS);
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await employeeApi.deleteEmployee(toDelete._id);
      setEmployees((list) => list.filter((emp) => emp._id !== toDelete._id));
      notify(`${toDelete.first_name} ${toDelete.last_name} was deleted`);
    } catch (err) {
      notify(getErrorMessage(err), 'danger');
    } finally {
      setDeleting(false);
      setToDelete(null);
    }
  };

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h1 className="h3 mb-0">Employees</h1>
        <Link to="/employees/add" className="btn btn-primary">
          + Add Employee
        </Link>
      </div>

      <form className="card card-body shadow-sm mb-3" onSubmit={(e) => e.preventDefault()} role="search">
        <div className="row g-2 align-items-end">
          <div className="col-md-5">
            <label htmlFor="department" className="form-label mb-1">
              Search by department
            </label>
            <input id="department" name="department" className="form-control" placeholder="e.g. Engineering" value={inputs.department} onChange={handleInput} maxLength={100} />
          </div>
          <div className="col-md-5">
            <label htmlFor="position" className="form-label mb-1">
              Search by position
            </label>
            <input id="position" name="position" className="form-control" placeholder="e.g. Developer" value={inputs.position} onChange={handleInput} maxLength={100} />
          </div>
          <div className="col-md-2 d-grid">
            <button type="button" className="btn btn-outline-secondary" onClick={clearSearch} disabled={!inputs.department && !inputs.position}>
              Clear
            </button>
          </div>
        </div>
      </form>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status" />
          <p className="mt-2 mb-0">Loading employees...</p>
        </div>
      ) : !error && employees.length === 0 ? (
        <div className="card card-body text-center py-5 shadow-sm">
          {searching ? (
            <p className="mb-0">No employees match your search.</p>
          ) : (
            <>
              <p className="mb-2">No employees yet.</p>
              <div>
                <Link to="/employees/add" className="btn btn-primary">
                  Add your first employee
                </Link>
              </div>
            </>
          )}
        </div>
      ) : (
        !error && (
          <div className="card shadow-sm">
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead className="table-light">
                  <tr>
                    <th scope="col">Photo</th>
                    <th scope="col">Name</th>
                    <th scope="col">Position</th>
                    <th scope="col">Department</th>
                    <th scope="col" className="text-end">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map((emp) => (
                    <tr key={emp._id}>
                      <td>
                        <Avatar employee={emp} />
                      </td>
                      <td>
                        {emp.first_name} {emp.last_name}
                      </td>
                      <td>{emp.position}</td>
                      <td>{emp.department}</td>
                      <td className="text-end actions">
                        <Link to={`/employees/${emp._id}`} className="btn btn-sm btn-outline-primary me-1">
                          View
                        </Link>
                        <Link to={`/employees/${emp._id}/edit`} className="btn btn-sm btn-outline-secondary me-1">
                          Update
                        </Link>
                        <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => setToDelete(emp)}>
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="card-footer text-muted small">
              {employees.length} employee{employees.length === 1 ? '' : 's'}
              {searching ? ' found' : ''}
            </div>
          </div>
        )
      )}

      {toDelete && (
        <ConfirmDialog
          title="Delete employee?"
          message={`This will permanently delete ${toDelete.first_name} ${toDelete.last_name}.`}
          busy={deleting}
          onConfirm={confirmDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </>
  );
}
