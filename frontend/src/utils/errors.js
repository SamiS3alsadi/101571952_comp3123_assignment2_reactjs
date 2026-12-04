// Turns any Axios error into one friendly sentence. Raw error objects are never shown to the user.
export function getErrorMessage(error) {
  if (!error.response) return 'Cannot reach the server. Check your connection and try again.';

  const { status, data } = error.response;
  const details = Array.isArray(data?.details) ? data.details.map((d) => d.message).join('. ') : '';

  switch (status) {
    case 400:
      return details || data?.message || 'Some of the information is not valid.';
    case 401:
      return data?.message === 'Invalid credentials'
        ? 'Wrong username/email or password.'
        : 'Your session has expired. Please log in again.';
    case 403:
    case 404:
      return 'Employee not found, or you do not have access to it.';
    case 409:
      return 'That username or email is already registered.';
    case 413:
      return 'The file is too large.';
    case 429:
      return 'Too many requests. Please wait a few minutes and try again.';
    default:
      return 'Something went wrong on the server. Please try again later.';
  }
}

// Field-level errors from the backend: { email: 'email must be valid', ... }
export function getFieldErrors(error) {
  const details = error.response?.data?.details;
  if (!Array.isArray(details)) return {};
  return Object.fromEntries(details.filter((d) => d.field).map((d) => [d.field, d.message]));
}
