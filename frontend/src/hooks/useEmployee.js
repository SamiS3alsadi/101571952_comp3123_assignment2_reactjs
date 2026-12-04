import { useEffect, useState } from 'react';
import * as employeeApi from '../api/employeeApi.js';
import { getErrorMessage } from '../utils/errors.js';

// Loads one employee by ID. Used by the View and Edit pages.
// If the ID belongs to another user the backend answers 404 and "error" is set.
export default function useEmployee(id) {
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    employeeApi
      .getEmployee(id)
      .then((data) => !cancelled && setEmployee(data))
      .catch((err) => !cancelled && setError(getErrorMessage(err)))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [id]);

  return { employee, loading, error };
}
