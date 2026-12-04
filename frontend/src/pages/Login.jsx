import { useState } from 'react';
import { Link } from 'react-router-dom';
import TextField from '../components/TextField.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useNotify } from '../context/NotifyContext.jsx';
import * as authApi from '../api/authApi.js';
import { validateLogin } from '../utils/validation.js';
import { getErrorMessage } from '../utils/errors.js';

export default function Login() {
  const { login, expired } = useAuth();
  const notify = useNotify();
  // Controlled component: React state holds every input value.
  const [values, setValues] = useState({ identifier: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleChange = (e) => setValues({ ...values, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    const found = validateLogin(values);
    setErrors(found);
    if (Object.keys(found).length) return;

    setBusy(true);
    try {
      const data = await authApi.login(values.identifier.trim(), values.password);
      // Saving the session makes PublicOnlyRoute redirect to /employees.
      login(data.token, data.user);
      notify(`Welcome, ${data.user.username}`);
    } catch (error) {
      setFormError(getErrorMessage(error));
      setBusy(false);
    }
  };

  return (
    <div className="card shadow-sm auth-card">
      <div className="card-body p-4">
        <h1 className="h3 mb-3">Login</h1>
        {expired && !formError && (
          <div className="alert alert-warning" role="alert">
            Your session has expired. Please log in again.
          </div>
        )}
        {formError && (
          <div className="alert alert-danger" role="alert">
            {formError}
          </div>
        )}
        <form onSubmit={handleSubmit} noValidate>
          <TextField label="Username or email" name="identifier" value={values.identifier} onChange={handleChange} error={errors.identifier} autoComplete="username" autoFocus />
          <TextField label="Password" name="password" type="password" value={values.password} onChange={handleChange} error={errors.password} autoComplete="current-password" />
          <button type="submit" className="btn btn-primary w-100" disabled={busy}>
            {busy ? 'Logging in...' : 'Login'}
          </button>
        </form>
        <p className="mt-3 mb-0 text-center">
          No account yet? <Link to="/signup">Sign up</Link>
        </p>
      </div>
    </div>
  );
}
