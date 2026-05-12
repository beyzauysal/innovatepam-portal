import client from './client';

export const createIdeaRequest = async (payload) => {
  const formData = new FormData();
  formData.append('title', payload.title);
  formData.append('description', payload.description);
  formData.append('category', payload.category);
  formData.append('attachment', payload.attachment);

  const { data } = await client.post('/ideas', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
};

export const listIdeasRequest = async () => {
  const { data } = await client.get('/ideas');
  return data;
};

export const getIdeaRequest = async (ideaId) => {
  const { data } = await client.get(`/ideas/${ideaId}`);
  return data;
};
