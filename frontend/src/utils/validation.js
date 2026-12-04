// Client-side checks are for usability only. The backend validates everything again.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const MAX_PICTURE_SIZE = 2 * 1024 * 1024; // 2 MB, same as the backend
export const PICTURE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export function validateLogin({ identifier, password }) {
  const errors = {};
  if (!identifier.trim()) errors.identifier = 'Username or email is required';
  else if (identifier.includes('@') && !EMAIL.test(identifier.trim())) errors.identifier = 'Enter a valid email address';
  if (!password) errors.password = 'Password is required';
  return errors;
}

// Same rules as backend/validators/userValidator.js
export function validateSignup({ username, email, password, confirm }) {
  const errors = {};
  if (!username.trim()) errors.username = 'Username is required';
  else if (!/^[a-zA-Z0-9_]{3,30}$/.test(username.trim())) errors.username = 'Use 3-30 letters, numbers or underscores';
  if (!email.trim()) errors.email = 'Email is required';
  else if (!EMAIL.test(email.trim())) errors.email = 'Enter a valid email address';
  if (!password) errors.password = 'Password is required';
  else if (password.length < 8 || password.length > 72) errors.password = 'Password must be 8-72 characters';
  else if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) errors.password = 'Password needs a letter and a number';
  if (confirm !== password) errors.confirm = 'Passwords do not match';
  return errors;
}

// Same rules as backend/validators/employeeValidator.js
export function validateEmployee(values) {
  const errors = {};
  if (!values.first_name.trim()) errors.first_name = 'First name is required';
  else if (values.first_name.trim().length > 50) errors.first_name = 'Maximum 50 characters';
  if (!values.last_name.trim()) errors.last_name = 'Last name is required';
  else if (values.last_name.trim().length > 50) errors.last_name = 'Maximum 50 characters';
  if (!values.email.trim()) errors.email = 'Email is required';
  else if (!EMAIL.test(values.email.trim())) errors.email = 'Enter a valid email address';
  if (!values.position.trim()) errors.position = 'Position is required';
  else if (values.position.trim().length > 100) errors.position = 'Maximum 100 characters';
  if (!values.department.trim()) errors.department = 'Department is required';
  else if (values.department.trim().length > 100) errors.department = 'Maximum 100 characters';
  if (values.salary === '') errors.salary = 'Salary is required';
  else if (!(Number(values.salary) > 0)) errors.salary = 'Salary must be a positive number';
  if (!values.date_of_joining) errors.date_of_joining = 'Date of joining is required';
  return errors;
}

// Returns an error message, or '' when the file is fine.
export function validatePicture(file) {
  if (!file) return '';
  if (!PICTURE_TYPES.includes(file.type)) return 'Only JPEG, PNG or WebP images are allowed';
  if (file.size > MAX_PICTURE_SIZE) return 'Image is too large. Maximum size is 2 MB';
  return '';
}
