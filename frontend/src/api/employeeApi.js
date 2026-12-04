import client from './client.js';

// Builds multipart/form-data so text fields and the picture file travel in one request.
function toFormData(values, pictureFile) {
  const form = new FormData();
  Object.entries(values).forEach(([key, value]) => form.append(key, value));
  if (pictureFile) form.append('profile_picture', pictureFile);
  return form;
}

export const getEmployees = () => client.get('/emp/employees').then((res) => res.data.employees);

// Search runs on the server. Only the filled-in filters are sent.
export const searchEmployees = ({ department, position }) => {
  const params = {};
  if (department) params.department = department;
  if (position) params.position = position;
  return client.get('/emp/employees/search', { params }).then((res) => res.data.employees);
};

export const getEmployee = (id) => client.get(`/emp/employees/${id}`).then((res) => res.data.employee);

export const createEmployee = (values, pictureFile) =>
  client.post('/emp/employees', toFormData(values, pictureFile)).then((res) => res.data.employee);

export const updateEmployee = (id, values, pictureFile) =>
  client.put(`/emp/employees/${id}`, toFormData(values, pictureFile)).then((res) => res.data.employee);

export const deleteEmployee = (id) => client.delete('/emp/employees', { params: { eid: id } });
