import client from './client';

export const registerRequest = async (payload) => {
  const { data } = await client.post('/auth/register', payload);
  return data;
};

export const loginRequest = async (payload) => {
  const { data } = await client.post('/auth/login', payload);
  return data;
};

export const getMeRequest = async () => {
  const { data } = await client.get('/auth/me');
  return data;
};
