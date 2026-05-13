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
  });
});

module.exports = { getDashboardSummary };
