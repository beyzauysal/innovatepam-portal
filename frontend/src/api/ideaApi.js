import client from './client';

export const createIdeaRequest = async (payload) => {
  const formData = new FormData();
  formData.append('title', payload.title);
  formData.append('description', payload.description);
  formData.append('category', payload.category);
  if (payload.saveAsDraft) {
    formData.append('saveAsDraft', 'true');
  }

  // Support both Phase 2 (single attachment) and Phase 3 (multiple attachments)
  // Always prioritize Phase 3 when attachments[] is provided.
  if (payload.attachments && payload.attachments.length > 0) {
    const uniqueFiles = [];
    const seen = new Set();

    payload.attachments.forEach((file) => {
      const key = `${file.name}:${file.size}:${file.lastModified}`;
      if (!seen.has(key)) {
        seen.add(key);
        uniqueFiles.push(file);
      }
    });

    uniqueFiles.forEach((file) => {
      formData.append('attachments', file, file.name);
    });
  } else if (payload.attachment) {
    // Phase 2: backward compatibility with single file
    formData.append('attachment', payload.attachment, payload.attachment.name);
  }

  const { data } = await client.post('/ideas', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
};

export const updateDraftIdeaRequest = async (ideaId, payload) => {
  const formData = new FormData();

  if (payload.title !== undefined) formData.append('title', payload.title);
  if (payload.description !== undefined) formData.append('description', payload.description);
  if (payload.category !== undefined) formData.append('category', payload.category);
  if (payload.submitDraft) formData.append('submitDraft', 'true');
  if (payload.keepExistingAttachmentPaths !== undefined) {
    formData.append('keepExistingAttachmentPaths', JSON.stringify(payload.keepExistingAttachmentPaths));
  }

  if (payload.attachments && payload.attachments.length > 0) {
    const uniqueFiles = [];
    const seen = new Set();

    payload.attachments.forEach((file) => {
      const key = `${file.name}:${file.size}:${file.lastModified}`;
      if (!seen.has(key)) {
        seen.add(key);
        uniqueFiles.push(file);
      }
    });

    uniqueFiles.forEach((file) => {
      formData.append('attachments', file, file.name);
    });
  } else if (payload.attachment) {
    formData.append('attachment', payload.attachment, payload.attachment.name);
  }

  const { data } = await client.patch(`/ideas/${ideaId}/draft`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

  return data;
};

export const listIdeasRequest = async (filters = {}) => {
  // Build query string from filters (search, category, status)
  const params = new URLSearchParams();
  if (filters.search) params.append('search', filters.search);
  if (filters.category) params.append('category', filters.category);
  if (filters.status) params.append('status', filters.status);
  const query = params.toString() ? `?${params.toString()}` : '';
  const { data } = await client.get(`/ideas${query}`);
  return data;
};

export const getIdeaRequest = async (ideaId) => {
  const { data } = await client.get(`/ideas/${ideaId}`);
  return data;
};

export const moveToNextStageRequest = async (ideaId, comment) => {
  const { data } = await client.patch(`/ideas/${ideaId}/review`, {
    comment: comment || null,
  });
  return data;
};
