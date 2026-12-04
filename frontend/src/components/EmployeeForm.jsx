import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import TextField from './TextField.jsx';
import Avatar from './Avatar.jsx';
import { validateEmployee, validatePicture } from '../utils/validation.js';
import { getErrorMessage, getFieldErrors } from '../utils/errors.js';
import { toDateInput } from '../utils/format.js';

const EMPTY = { first_name: '', last_name: '', email: '', position: '', department: '', salary: '', date_of_joining: '' };

// Shared by the Add and Edit pages. "onSave(values, pictureFile)" does the API call.
export default function EmployeeForm({ employee, submitLabel, onSave }) {
  const [values, setValues] = useState(
    employee ? { ...EMPTY, ...employee, salary: String(employee.salary), date_of_joining: toDateInput(employee.date_of_joining) } : EMPTY
  );
  const [picture, setPicture] = useState(null);
  const [preview, setPreview] = useState('');
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  // Free the temporary preview URL when it changes or the page closes.
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  const handleChange = (e) => setValues({ ...values, [e.target.name]: e.target.value });

  const handlePicture = (e) => {
    const file = e.target.files[0] || null;
    const problem = validatePicture(file);
    setErrors({ ...errors, profile_picture: problem });
    if (problem) {
      e.target.value = '';
      setPicture(null);
      setPreview('');
      return;
    }
    setPicture(file);
    setPreview(file ? URL.createObjectURL(file) : '');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    const found = validateEmployee(values);
    setErrors(found);
    if (Object.keys(found).length) return;

    // Only the editable fields are sent. The owner is decided by the backend from the JWT.
    const data = Object.fromEntries(Object.keys(EMPTY).map((key) => [key, String(values[key]).trim()]));

    setSaving(true);
    try {
      await onSave(data, picture);
    } catch (error) {
      setErrors(getFieldErrors(error));
      setFormError(getErrorMessage(error));
      setSaving(false);
    }
  };

  const field = (name, label, props = {}) => (
    <TextField label={label} name={name} value={values[name]} onChange={handleChange} error={errors[name]} {...props} />
  );

  return (
    <form onSubmit={handleSubmit} noValidate>
      {formError && (
        <div className="alert alert-danger" role="alert">
          {formError}
        </div>
      )}

      <div className="row">
        <div className="col-md-6">{field('first_name', 'First name', { maxLength: 50 })}</div>
        <div className="col-md-6">{field('last_name', 'Last name', { maxLength: 50 })}</div>
      </div>
      {field('email', 'Email', { type: 'email' })}
      <div className="row">
        <div className="col-md-6">{field('position', 'Position', { maxLength: 100 })}</div>
        <div className="col-md-6">{field('department', 'Department', { maxLength: 100 })}</div>
      </div>
      <div className="row">
        <div className="col-md-6">{field('salary', 'Salary (CAD)', { type: 'number', min: '0', step: '0.01' })}</div>
        <div className="col-md-6">{field('date_of_joining', 'Date of joining', { type: 'date' })}</div>
      </div>

      <div className="mb-4">
        <label htmlFor="profile_picture" className="form-label">
          Profile picture {employee?.profile_picture ? '(choose a file to replace it)' : '(optional)'}
        </label>
        <div className="d-flex align-items-center gap-3">
          <Avatar employee={values.first_name ? { ...employee, ...values } : employee} src={preview} size={72} />
          <div className="flex-grow-1">
            <input
              id="profile_picture"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className={`form-control ${errors.profile_picture ? 'is-invalid' : ''}`}
              onChange={handlePicture}
              aria-describedby="picture-help"
            />
            {errors.profile_picture && <div className="invalid-feedback">{errors.profile_picture}</div>}
            <div id="picture-help" className="form-text">
              JPEG, PNG or WebP, up to 2 MB.
            </div>
          </div>
        </div>
      </div>

      <div className="d-flex gap-2">
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving...' : submitLabel}
        </button>
        <Link to="/employees" className="btn btn-outline-secondary">
          Cancel
        </Link>
      </div>
    </form>
  );
}
