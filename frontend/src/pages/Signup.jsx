import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import TextField from '../components/TextField.jsx';
import { useNotify } from '../context/NotifyContext.jsx';
import * as authApi from '../api/authApi.js';
import { validateSignup } from '../utils/validation.js';
import { getErrorMessage, getFieldErrors } from '../utils/errors.js';

export default function Signup() {
  const navigate = useNavigate();
  const notify = useNotify();
  const [values, setValues] = useState({ username: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleChange = (e) => setValues({ ...values, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    const found = validateSignup(values);
    setErrors(found);
    if (Object.keys(found).length) return;

    setBusy(true);
    try {
      await authApi.signup({ username: values.username.trim(), email: values.email.trim(), password: values.password });
      notify('Account created. Please log in.');
      navigate('/login');
    } catch (error) {
      setErrors(getFieldErrors(error));
      setFormError(getErrorMessage(error));
      setBusy(false);
    }
  };

  return (
    <div className="card shadow-sm auth-card">
      <div className="card-body p-4">
        <h1 className="h3 mb-3">Sign up</h1>
        {formError && (
          <div className="alert alert-danger" role="alert">
            {formError}
          </div>
        )}
        <form onSubmit={handleSubmit} noValidate>
          <TextField label="Username" name="username" value={values.username} onChange={handleChange} error={errors.username} autoComplete="username" autoFocus />
          <TextField label="Email" name="email" type="email" value={values.email} onChange={handleChange} error={errors.email} autoComplete="email" />
          <TextField label="Password" name="password" type="password" value={values.password} onChange={handleChange} error={errors.password} autoComplete="new-password" />
          <TextField label="Confirm password" name="confirm" type="password" value={values.confirm} onChange={handleChange} error={errors.confirm} autoComplete="new-password" />
          <button type="submit" className="btn btn-primary w-100" disabled={busy}>
            {busy ? 'Creating account...' : 'Sign up'}
          </button>
        </form>
        <p className="mt-3 mb-0 text-center">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
}
