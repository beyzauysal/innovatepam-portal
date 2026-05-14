const { Idea, STATUSES } = require('../models/Idea');
const asyncHandler = require('../utils/asyncHandler');


// PATCH /api/ideas/:ideaId/evaluation  – admin only (advanced scoring)
const evaluateIdea = asyncHandler(async (req, res) => {
  const {
    status,
    feedback,
    scores // { innovation, feasibility, businessImpact, technicalValue, scalability, userValue }
  } = req.body;

  const normalizedStatus = typeof status === 'string' ? status.trim() : status;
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
    const error = new Error('Draft ideas cannot be evaluated or scored');
    error.statusCode = 400;
    throw error;
  }
  
  // Allow scoring for submitted/under review OR for re-scoring (if already has scores from this user)
  const hasExistingScore = (idea.scores || []).some(s => String(s.scoredBy) === String(req.user._id));
  const canScoreNow = ['submitted', 'under review'].includes(idea.status) || (hasExistingScore && scores);
  if (!canScoreNow && scores) {
    const error = new Error('Scoring is only available for submitted/under review ideas or to update existing scores');
    error.statusCode = 400;
    throw error;
  }

  // Validate scores if present
  let scoreObj = null;
  if (scores) {
    const dims = ['innovation', 'feasibility', 'businessImpact', 'technicalValue', 'scalability', 'userValue'];
    for (const dim of dims) {
      if (
        typeof scores[dim] !== 'number' ||
        !Number.isInteger(scores[dim]) ||
        scores[dim] < 1 ||
        scores[dim] > 5
      ) {
        const error = new Error(`Score for '${dim}' must be an integer between 1 and 5.`);
        error.statusCode = 400;
        throw error;
      }
    }
    // Calculate totals
    const totalScore = dims.reduce((sum, dim) => sum + scores[dim], 0);
    const maxPossibleScore = 30;
    const averageScore = totalScore / dims.length;
    const percentageScore = Math.round((totalScore / maxPossibleScore) * 100);
    scoreObj = {
      scoredBy: req.user._id,
      scoredByName: req.user.name,
      innovation: scores.innovation,
      feasibility: scores.feasibility,
      businessImpact: scores.businessImpact,
      technicalValue: scores.technicalValue,
      scalability: scores.scalability,
      userValue: scores.userValue,
      totalScore,
      averageScore,
      maxPossibleScore,
      percentageScore,
      scoredAt: new Date(),
    };

    // Remove previous score by this evaluator if exists (future multi-evaluator support)
    idea.scores = (idea.scores || []).filter(s => String(s.scoredBy) !== String(req.user._id));
    idea.scores.push(scoreObj);

    // Update aggregate fields (single evaluator for now)
    idea.totalScore = totalScore;
    idea.averageScore = averageScore;
    idea.maxPossibleScore = maxPossibleScore;
    idea.percentageScore = percentageScore;
    idea.scoreDistribution = [scores.innovation, scores.feasibility, scores.businessImpact, scores.technicalValue, scores.scalability, scores.userValue];
  }

  idea.status = normalizedStatus;
  if (feedback !== undefined) {
    const normalizedFeedback = typeof feedback === 'string' ? feedback.trim() : feedback;
    idea.feedback = normalizedFeedback === '' ? null : normalizedFeedback;
  }
  idea.reviewedById = req.user._id;
  idea.reviewedAt = new Date();

  await idea.save();

  const doc = idea.toObject();

  // Blind review: hide creator info for admin/jury during review stages
  const isBlindReview = Boolean(doc.currentReviewStage) && doc.status === 'under review';
  const creatorField = isBlindReview ? 'Anonymous Submitter' : doc.creatorNameSnapshot;

  res.status(200).json({
    id: doc._id,
    title: doc.title,
    category: doc.category,
    status: doc.status,
    creator: creatorField,
    createdAt: doc.createdAt,
    description: doc.description,
    attachment: doc.attachment
      ? {
          originalName: doc.attachment.originalName,
          relativePath: doc.attachment.relativePath,
          mimeType: doc.attachment.mimeType,
        }
      : null,
    feedback: doc.feedback ?? null,
    reviewedById: doc.reviewedById,
    reviewedAt: doc.reviewedAt,
    // Scoring fields
    scores: doc.scores || [],
    totalScore: doc.totalScore,
    averageScore: doc.averageScore,
    maxPossibleScore: doc.maxPossibleScore,
    percentageScore: doc.percentageScore,
    scoreDistribution: doc.scoreDistribution || [],
    isBlindReview,
  });
});

module.exports = { evaluateIdea };
