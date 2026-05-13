import client from './client';

export const getDashboardSummary = async () => {
  const { data } = await client.get('/admin/dashboard');
  return data;
};
