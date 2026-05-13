const { Idea, STATUSES } = require('../models/Idea');
const asyncHandler = require('../utils/asyncHandler');

// PATCH /api/ideas/:ideaId/evaluation  – admin only
const evaluateIdea = asyncHandler(async (req, res) => {
  const { status, feedback } = req.body;
  const normalizedStatus =
    typeof status === 'string' ? status.trim() : status;

  if (!normalizedStatus) {
    const error = new Error('status is required');
    error.statusCode = 400;
    throw error;
  }
  if (!STATUSES.includes(normalizedStatus)) {
    const error = new Error(`status must be one of: ${STATUSES.join(', ')}`);
    error.statusCode = 400;
    throw error;
  }

  const idea = await Idea.findById(req.params.ideaId);

  if (!idea) {
    const error = new Error('Idea not found');
    error.statusCode = 404;
    throw error;
  }

  if (idea.status === 'draft') {
    const error = new Error('Draft ideas cannot be evaluated');
    error.statusCode = 400;
    throw error;
  }

  idea.status = normalizedStatus;
  if (feedback !== undefined) {
    const normalizedFeedback =
      typeof feedback === 'string' ? feedback.trim() : feedback;
    idea.feedback = normalizedFeedback === '' ? null : normalizedFeedback;
  }
  idea.reviewedById = req.user._id;
  idea.reviewedAt = new Date();

  await idea.save();

  const doc = idea.toObject();

  res.status(200).json({
    id: doc._id,
    title: doc.title,
    category: doc.category,
    status: doc.status,
    creator: doc.creatorNameSnapshot,
    createdAt: doc.createdAt,
    description: doc.description,
    attachment: {
      originalName: doc.attachment.originalName,
      relativePath: doc.attachment.relativePath,
      mimeType: doc.attachment.mimeType,
    },
    feedback: doc.feedback ?? null,
    reviewedById: doc.reviewedById,
    reviewedAt: doc.reviewedAt,
  });
});

module.exports = { evaluateIdea };
