const { Idea, CATEGORIES, STATUSES } = require('../models/Idea');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/admin/dashboard - admin only
const getDashboardSummary = asyncHandler(async (req, res) => {
  // Aggregate counts by status
  const statusCounts = await Idea.aggregate([
    { $match: { status: { $ne: 'draft' } } },
    { $group: { _id: '$status', count: { $sum: 1 } } }
  ]);
  const statusMap = Object.fromEntries(statusCounts.map(s => [s._id, s.count]));
  const total = statusCounts.reduce((sum, s) => sum + s.count, 0);

  // Aggregate counts by category
  const categoryCounts = await Idea.aggregate([
    { $match: { status: { $ne: 'draft' } } },
    { $group: { _id: '$category', count: { $sum: 1 } } }
  ]);
  const categoryMap = Object.fromEntries(categoryCounts.map(c => [c._id, c.count]));

  // Acceptance rate: accepted / total (if total > 0)
  const accepted = statusMap['accepted'] || 0;
  const acceptanceRate = total > 0 ? Math.round((accepted / total) * 100) : 0;

  // Score analytics
  const scoredIdeas = await Idea.find({ status: { $ne: 'draft' }, averageScore: { $ne: null } }).lean();
  const highestRated = scoredIdeas
    .slice()
    .sort((a, b) => b.averageScore - a.averageScore)
    .slice(0, 5)
    .map((idea, idx) => {
      // Blind review: hide creator info for admin/jury during review stages
      const isBlindReview =
        Boolean(idea.currentReviewStage) &&
        idea.status === 'under review';

      return {
        id: idea._id,
        title: idea.title,
        averageScore: idea.averageScore,
        percentageScore: idea.percentageScore,
        ranking: idx + 1,
        category: idea.category,
        creator: isBlindReview ? 'Anonymous Submitter' : idea.creatorNameSnapshot,
        isBlindReview,
      };
    });
  const avgPlatformScore =
    scoredIdeas.length > 0
      ? Math.round(
          (scoredIdeas.reduce((sum, i) => sum + (i.averageScore || 0), 0) /
            scoredIdeas.length) * 100
        ) / 100
      : null;
  const scoreDistribution = [0, 0, 0, 0, 0, 0]; // 0: 0-20%, 1: 21-40%, ...
  scoredIdeas.forEach((i) => {
    const pct = i.percentageScore || 0;
    if (pct <= 20) scoreDistribution[0]++;
    else if (pct <= 40) scoreDistribution[1]++;
    else if (pct <= 60) scoreDistribution[2]++;
    else if (pct <= 80) scoreDistribution[3]++;
    else if (pct < 100) scoreDistribution[4]++;
    else scoreDistribution[5]++;
  });
  // Top categories by average score
  const categoryScores = {};
  scoredIdeas.forEach((i) => {
    if (!categoryScores[i.category]) categoryScores[i.category] = [];
    categoryScores[i.category].push(i.averageScore || 0);
  });
  const bestCategory = Object.entries(categoryScores)
    .map(([cat, scores]) => ({
      category: cat,
      avg: scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0,
    }))
    .sort((a, b) => b.avg - a.avg)[0]?.category || null;

  res.json({
    total,
    status: {
      submitted: statusMap['submitted'] || 0,
      'under review': statusMap['under review'] || 0,
      accepted: statusMap['accepted'] || 0,
      rejected: statusMap['rejected'] || 0,
    },
    category: CATEGORIES.reduce((acc, cat) => {
      acc[cat] = categoryMap[cat] || 0;
      return acc;
    }, {}),
    acceptanceRate,
    // Phase 7 additions
    highestRated,
    avgPlatformScore,
    scoreDistribution,
    bestCategory,
  });
});

module.exports = { getDashboardSummary };
