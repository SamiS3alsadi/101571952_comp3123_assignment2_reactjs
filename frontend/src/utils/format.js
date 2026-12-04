import { API_URL } from '../api/client.js';

export const formatSalary = (value) =>
  new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' }).format(value);

// Dates are stored as UTC midnight, so we format in UTC to avoid showing the previous day.
export const formatDate = (value) =>
  new Date(value).toLocaleDateString('en-CA', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

// "2024-05-01T00:00:00.000Z" -> "2024-05-01" (the format <input type="date"> needs)
export const toDateInput = (value) => (value ? new Date(value).toISOString().slice(0, 10) : '');

// The backend stores "/uploads/<file>". The browser needs the full address.
export const pictureUrl = (path) => (path ? `${API_URL}${path}` : '');
