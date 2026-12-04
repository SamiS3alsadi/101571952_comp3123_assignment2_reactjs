import client from './client.js';

export const signup = (data) => client.post('/user/signup', data).then((res) => res.data);

// "identifier" can be a username or an email. The backend accepts either one.
export const login = (identifier, password) => {
  const body = identifier.includes('@') ? { email: identifier, password } : { username: identifier, password };
  return client.post('/user/login', body).then((res) => res.data);
};
