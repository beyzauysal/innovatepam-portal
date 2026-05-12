import client from './client';

/**
 * Submit an idea evaluation (admin only)
 * @param {string} ideaId - Idea ID to evaluate
 * @param {object} payload - { status, feedback? }
 * @returns {Promise<object>} Updated idea object
 */
export const evaluateIdeaRequest = async (ideaId, payload) => {
  const response = await client.patch(`/ideas/${ideaId}/evaluation`, payload);
  return response.data;
};

export default {
  evaluateIdeaRequest,
};
