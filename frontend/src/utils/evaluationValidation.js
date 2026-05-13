/**
 * Shared validation rules for idea evaluation
 */

export const EVAL_STATUSES = ['submitted', 'under review', 'accepted', 'rejected'];

export const REVIEW_STAGES = [
  'initial screening',
  'technical review',
  'business impact assessment',
  'final decision',
];

export const STAGE_LABELS = {
  'initial screening': 'Initial Screening',
  'technical review': 'Technical Review',
  'business impact assessment': 'Business Impact Assessment',
  'final decision': 'Final Decision',
};

export const STAGE_COLORS = {
  'initial screening': 'bg-blue-100 text-blue-800',
  'technical review': 'bg-indigo-100 text-indigo-800',
  'business impact assessment': 'bg-purple-100 text-purple-800',
  'final decision': 'bg-amber-100 text-amber-800',
};

export const STATUS_LABELS = {
  draft: 'Draft',
  submitted: 'Submitted',
  'under review': 'Under Review',
  accepted: 'Accepted',
  rejected: 'Rejected',
};

export const STATUS_COLORS = {
  draft: 'bg-slate-100 text-slate-700',
  submitted: 'bg-gray-100 text-gray-800',
  'under review': 'bg-yellow-100 text-yellow-800',
  accepted: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
};

export const SCORE_DIMENSIONS = [
  {
    key: 'innovation',
    label: 'Innovation',
    description: 'How original and novel the idea is.',
  },
  {
    key: 'feasibility',
    label: 'Feasibility',
    description: 'How realistic the implementation appears.',
  },
  {
    key: 'businessImpact',
    label: 'Business Impact',
    description: 'How strongly it could improve business outcomes.',
  },
  {
    key: 'technicalValue',
    label: 'Technical Value',
    description: 'How much technical improvement or leverage it creates.',
  },
  {
    key: 'scalability',
    label: 'Scalability',
    description: 'How well the idea can scale across teams or clients.',
  },
  {
    key: 'userValue',
    label: 'User Value',
    description: 'How much value it delivers to the end user.',
  },
];

export const createEmptyScores = () =>
  SCORE_DIMENSIONS.reduce((accumulator, dimension) => {
    accumulator[dimension.key] = 3;
    return accumulator;
  }, {});

export const calculateScoreSummary = (scores = {}) => {
  const values = SCORE_DIMENSIONS.map(({ key }) => Number(scores[key]) || 0);
  const totalScore = values.reduce((sum, value) => sum + value, 0);
  const maxPossibleScore = SCORE_DIMENSIONS.length * 5;
  const ratedCount = values.filter((value) => value > 0).length;
  const averageScore = ratedCount > 0 ? totalScore / SCORE_DIMENSIONS.length : 0;
  const percentageScore = maxPossibleScore > 0 ? Math.round((totalScore / maxPossibleScore) * 100) : 0;

  return {
    totalScore,
    averageScore,
    maxPossibleScore,
    percentageScore,
  };
};

export const getScoreBand = (percentageScore = 0) => {
  if (percentageScore >= 85) {
    return {
      label: 'Excellent',
      recommendation: 'Strong candidate for implementation',
      badgeClass: 'bg-emerald-100 text-emerald-800',
      progressClass: 'bg-emerald-500',
    };
  }

  if (percentageScore >= 70) {
    return {
      label: 'Good',
      recommendation: 'Needs further review',
      badgeClass: 'bg-lime-100 text-lime-800',
      progressClass: 'bg-lime-500',
    };
  }

  if (percentageScore >= 50) {
    return {
      label: 'Average',
      recommendation: 'Needs further review',
      badgeClass: 'bg-amber-100 text-amber-800',
      progressClass: 'bg-amber-500',
    };
  }

  return {
    label: 'Weak',
    recommendation: 'Low priority',
    badgeClass: 'bg-rose-100 text-rose-800',
    progressClass: 'bg-rose-500',
  };
};

/**
 * Get the next review stage
 * @param {string} currentStage - Current review stage
 * @returns {string|null} Next stage or null if at final stage
 */
export const getNextStage = (currentStage) => {
  const currentIndex = REVIEW_STAGES.indexOf(currentStage);
  if (currentIndex < 0 || currentIndex >= REVIEW_STAGES.length - 1) {
    return null;
  }
  return REVIEW_STAGES[currentIndex + 1];
};

/**
 * Validate evaluation form inputs
 * @param {string} status - New status value
 * @param {string} feedback - Feedback text (optional)
 * @returns {object} { isValid: boolean, errors: object }
 */
export const validateEvaluation = (status, feedback, scores) => {
  const errors = {};

  if (!status || !status.trim()) {
    errors.status = 'Status is required';
  } else if (!EVAL_STATUSES.includes(status)) {
    errors.status = `Status must be one of: ${EVAL_STATUSES.join(', ')}`;
  }

  if (feedback && feedback.length > 1000) {
    errors.feedback = 'Feedback must be 1000 characters or fewer';
  }

  if (scores) {
    SCORE_DIMENSIONS.forEach(({ key, label }) => {
      const value = Number(scores[key]);

      if (!Number.isInteger(value) || value < 1 || value > 5) {
        errors[key] = `${label} score must be between 1 and 5`;
      }
    });
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

export default {
  EVAL_STATUSES,
  REVIEW_STAGES,
  STAGE_LABELS,
  STAGE_COLORS,
  STATUS_LABELS,
  STATUS_COLORS,
  SCORE_DIMENSIONS,
  createEmptyScores,
  calculateScoreSummary,
  getScoreBand,
  getNextStage,
  validateEvaluation,
};
